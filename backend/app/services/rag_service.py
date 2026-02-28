import chromadb
from chromadb.config import Settings as ChromaSettings
from typing import List, Optional
import os
from app.config import settings

# Completely disable ChromaDB telemetry to prevent annoying log spam
os.environ["ANONYMIZED_TELEMETRY"] = "False"
os.environ["CHROMA_TELEMETRY"] = "False"

# Singleton client to prevent memory leaks with repeated File I/O
_client = None

def _get_client():
    global _client
    if _client is None:
        _client = chromadb.PersistentClient(
            path=settings.CHROMA_PERSIST_DIR,
            settings=ChromaSettings(anonymized_telemetry=False),
        )
    return _client


def _get_collection(user_id: str):
    client = _get_client()
    return client.get_or_create_collection(
        name=f"user_{user_id}",
        metadata={"hnsw:space": "cosine"},
    )


def add_documents(
    user_id: str,
    chunks: List[str],
    metadatas: Optional[List[dict]] = None,
    doc_id_prefix: str = "doc",
) -> int:
    """Add text chunks to a user's ChromaDB collection. Returns chunk count."""
    if not chunks:
        return 0

    collection = _get_collection(user_id)
    ids = [f"{doc_id_prefix}_{i}" for i in range(len(chunks))]

    if metadatas is None:
        metadatas = [{"source": doc_id_prefix} for _ in chunks]

    collection.add(
        documents=chunks,
        metadatas=metadatas,
        ids=ids,
    )
    return len(chunks)


def query_documents(
    user_id: str,
    query_text: str,
    n_results: int = 5,
) -> List[dict]:
    """Query a user's ChromaDB collection. Returns list of {content, metadata, distance}."""
    collection = _get_collection(user_id)

    if collection.count() == 0:
        return []

    results = collection.query(
        query_texts=[query_text],
        n_results=min(n_results, collection.count()),
    )

    documents = []
    if results and results["documents"]:
        for i, doc in enumerate(results["documents"][0]):
            documents.append({
                "content": doc,
                "metadata": results["metadatas"][0][i] if results["metadatas"] else {},
                "distance": results["distances"][0][i] if results["distances"] else 0,
            })

    return documents


def has_documents(user_id: str) -> bool:
    """Check if the user has any documents in their collection."""
    try:
        return _get_collection(user_id).count() > 0
    except Exception:
        return False


def delete_collection(user_id: str):
    """Delete a user's entire collection."""
    client = _get_client()
    try:
        client.delete_collection(f"user_{user_id}")
    except Exception:
        pass
