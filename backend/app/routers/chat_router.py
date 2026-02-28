import json
import logging
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Conversation, Message
from app.schemas import (
    ConversationCreate, ConversationResponse, ConversationDetailResponse,
    MessageResponse, ChatRequest,
)
from app.auth import get_current_user
from app.config import settings
from app.services import llm_service, rag_service, web_search_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/conversations", tags=["Chat"])


# ── List conversations ─────────────────────────────────
@router.get("", response_model=list[ConversationResponse])
def list_conversations(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    convos = (
        db.query(Conversation)
        .filter(Conversation.user_id == user.id)
        .order_by(Conversation.updated_at.desc())
        .all()
    )
    return convos


# ── Create conversation ────────────────────────────────
@router.post("", response_model=ConversationResponse, status_code=201)
def create_conversation(
    body: ConversationCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    convo = Conversation(user_id=user.id, title=body.title)
    db.add(convo)
    db.commit()
    db.refresh(convo)
    return convo


# ── Get conversation with messages ─────────────────────
@router.get("/{conversation_id}", response_model=ConversationDetailResponse)
def get_conversation(
    conversation_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    convo = (
        db.query(Conversation)
        .filter(Conversation.id == conversation_id, Conversation.user_id == user.id)
        .first()
    )
    if not convo:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return convo


# ── Delete conversation ────────────────────────────────
@router.delete("/{conversation_id}", status_code=204)
def delete_conversation(
    conversation_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    convo = (
        db.query(Conversation)
        .filter(Conversation.id == conversation_id, Conversation.user_id == user.id)
        .first()
    )
    if not convo:
        raise HTTPException(status_code=404, detail="Conversation not found")
    db.delete(convo)
    db.commit()


# ── Delete a specific message ─────────────────────────
@router.delete("/{conversation_id}/messages/{message_id}", status_code=204)
def delete_message(
    conversation_id: str,
    message_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    convo = (
        db.query(Conversation)
        .filter(Conversation.id == conversation_id, Conversation.user_id == user.id)
        .first()
    )
    if not convo:
        raise HTTPException(status_code=404, detail="Conversation not found")

    msg = (
        db.query(Message)
        .filter(Message.id == message_id, Message.conversation_id == conversation_id)
        .first()
    )
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")

    db.delete(msg)
    db.commit()


# ── Helpers ────────────────────────────────────────────

async def _bg_generate_title(conversation_id: str, first_message: str):
    """Background task to generate and save a conversation title."""
    try:
        from app.database import SessionLocal
        db = SessionLocal()
        convo = db.query(Conversation).filter(Conversation.id == conversation_id).first()
        if convo:
            title = await llm_service.generate_title(first_message)
            convo.title = title
            db.commit()
        db.close()
    except Exception as e:
        logger.error(f"Background title generation failed: {e}")


# ── Chat (send message + get AI response via SSE) ─────
@router.post("/{conversation_id}/chat")
async def chat(
    conversation_id: str,
    body: ChatRequest,
    background_tasks: BackgroundTasks,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    convo = (
        db.query(Conversation)
        .filter(Conversation.id == conversation_id, Conversation.user_id == user.id)
        .first()
    )
    if not convo:
        raise HTTPException(status_code=404, detail="Conversation not found")

    # 1. Save user message
    user_msg = Message(
        conversation_id=conversation_id,
        role="user",
        content=body.message,
    )
    db.add(user_msg)
    db.commit()
    db.refresh(user_msg)

    # 2. Trigger async title generation if first message
    msg_count = db.query(Message).filter(Message.conversation_id == conversation_id).count()
    if msg_count == 1:
        background_tasks.add_task(_bg_generate_title, conversation_id, body.message)

    # 3. Gather context
    sources = []
    context_parts = []

    # Web search if requested
    if body.web_search:
        search_results = web_search_service.search_web(body.message)
        for r in search_results:
            context_parts.append(f"[Web: {r['title']}] {r['snippet']}")
            sources.append({"type": "web", "title": r["title"], "url": r["url"]})

    # RAG retrieval — Query if the user has any documents uploaded
    if rag_service.has_documents(user.id):
        # We query the DB, but rely on vector distance to filter out irrelevant matches
        # This handles indirect questions better than keyword heuristics
        rag_results = rag_service.query_documents(user.id, body.message, n_results=4)
        for r in rag_results:
            # strictly enforce distance threshold (lower is closer/better)
            if r.get("distance", 1.0) < 1.0:
                context_parts.append(f"[Document: {r['metadata'].get('source', 'unknown')}] {r['content']}")
                sources.append({
                    "type": "document",
                    "source": r["metadata"].get("source", "unknown"),
                    "distance": r["distance"],
                })

    # 4. Build messages for LLM
    system_prompt = "You are an intelligent AI assistant."
    
    if context_parts:
        context_str = "\n\n".join(context_parts)
        system_prompt = f"""You are an intelligent AI assistant. You have been provided with external knowledge to help answer the user.

<CONTEXT>
{context_str}
</CONTEXT>

CRITICAL INSTRUCTIONS:
1. You MUST use the information in the <CONTEXT> block above to answer the user's question.
2. If the answer is not contained in the context, say "I cannot answer this based on the provided context."
3. Cite your sources using the labels provided (e.g., [Document: filename] or [Web: title])."""

    # Get only last N messages for context window
    context_count = settings.CONTEXT_MESSAGE_COUNT
    recent_messages = (
        db.query(Message)
        .filter(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.desc())
        .limit(context_count)
        .all()
    )
    recent_messages.reverse()

    llm_messages = [{"role": "system", "content": system_prompt}]
    for m in recent_messages:
        llm_messages.append({"role": m.role, "content": m.content})

    # 5. Determine max tokens
    max_tokens = body.max_tokens or user.max_tokens or settings.MAX_TOKENS

    # 6. Stream response
    async def event_stream():
        full_response = ""
        try:
            # IMMEDIATELY yield the user message so the frontend shows it without delay
            yield f"data: {json.dumps({'type': 'user_message', 'message': MessageResponse.model_validate(user_msg).model_dump(mode='json')})}\n\n"

            # Yield sources if any
            if sources:
                yield f"data: {json.dumps({'type': 'sources', 'sources': sources})}\n\n"

            # Stream AI tokens
            async for token in llm_service.stream_chat_response(llm_messages, max_tokens):
                full_response += token
                yield f"data: {json.dumps({'type': 'token', 'content': token})}\n\n"

            # Clean up potential stop tokens that leaked through
            full_response = full_response.replace("<|end|>", "").strip()

            # Save assistant message
            assistant_msg = Message(
                conversation_id=conversation_id,
                role="assistant",
                content=full_response,
                sources=sources if sources else None,
            )
            db.add(assistant_msg)
            convo.updated_at = datetime.utcnow()
            db.commit()
            db.refresh(assistant_msg)

            yield f"data: {json.dumps({'type': 'done', 'message': MessageResponse.model_validate(assistant_msg).model_dump(mode='json')})}\n\n"

        except Exception as e:
            logger.error(f"Chat stream error: {e}")
            yield f"data: {json.dumps({'type': 'error', 'content': str(e)})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")
