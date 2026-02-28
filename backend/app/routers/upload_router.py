import os
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Document
from app.schemas import CrawlRequest, DocumentResponse
from app.auth import get_current_user
from app.services import rag_service, ingest_service

router = APIRouter(prefix="/api", tags=["Upload"])

ALLOWED_EXTENSIONS = {
    "pdf": "pdf",
    "docx": "docx",
    "doc": "docx",
    "png": "image",
    "jpg": "image",
    "jpeg": "image",
    "gif": "image",
    "bmp": "image",
    "tiff": "image",
    "webp": "image",
}


@router.post("/upload", response_model=DocumentResponse, status_code=201)
async def upload_file(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Validate file extension
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: .{ext}. Supported: {', '.join(ALLOWED_EXTENSIONS.keys())}",
        )

    doc_type = ALLOWED_EXTENSIONS[ext]
    file_bytes = await file.read()

    # Extract text based on type
    try:
        if doc_type == "pdf":
            text = ingest_service.extract_pdf_text(file_bytes)
        elif doc_type == "docx":
            text = ingest_service.extract_docx_text(file_bytes)
        elif doc_type == "image":
            text = ingest_service.extract_image_text(file_bytes)
        else:
            raise HTTPException(status_code=400, detail="Unsupported file type")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process file: {str(e)}")

    if not text.strip():
        raise HTTPException(status_code=400, detail="No text could be extracted from the file")

    # Chunk and store in ChromaDB
    chunks, metadatas = ingest_service.ingest_text(text, source_name=file.filename)
    doc_id_prefix = f"doc_{file.filename.replace('.', '_')}"
    chunk_count = rag_service.add_documents(user.id, chunks, metadatas, doc_id_prefix)

    # Save document record
    doc = Document(
        user_id=user.id,
        filename=file.filename,
        doc_type=doc_type,
        chroma_collection=f"user_{user.id}",
        chunk_count=chunk_count,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    return doc


@router.post("/crawl", response_model=DocumentResponse, status_code=201)
async def crawl_url(
    body: CrawlRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        title, text = await ingest_service.crawl_webpage(body.url)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to crawl URL: {str(e)}")

    if not text.strip():
        raise HTTPException(status_code=400, detail="No text could be extracted from the URL")

    chunks, metadatas = ingest_service.ingest_text(text, source_name=body.url)
    doc_id_prefix = f"web_{title[:30].replace(' ', '_')}"
    chunk_count = rag_service.add_documents(user.id, chunks, metadatas, doc_id_prefix)

    doc = Document(
        user_id=user.id,
        filename=title[:100],
        doc_type="web",
        chroma_collection=f"user_{user.id}",
        chunk_count=chunk_count,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    return doc


@router.get("/documents", response_model=list[DocumentResponse])
def list_documents(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    docs = (
        db.query(Document)
        .filter(Document.user_id == user.id)
        .order_by(Document.created_at.desc())
        .all()
    )
    return docs
