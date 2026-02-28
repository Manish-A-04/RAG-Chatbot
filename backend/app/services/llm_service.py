import httpx
import json
import logging
from typing import AsyncGenerator, Optional
from app.config import settings

logger = logging.getLogger(__name__)

# Singleton HTTP client to avoid memory/socket leaks
_http_client = None

def get_http_client():
    global _http_client
    if _http_client is None:
        _http_client = httpx.AsyncClient(timeout=120.0)
    return _http_client


async def stream_chat_response(
    messages: list[dict],
    max_tokens: Optional[int] = None,
) -> AsyncGenerator[str, None]:
    """
    Stream a chat completion from Ollama.
    """
    num_predict = min(max_tokens or settings.MAX_TOKENS, 4096)

    # Phi-3 specific stop tokens and parameters to prevent endless generation
    payload = {
        "model": settings.OLLAMA_MODEL,
        "messages": messages,
        "stream": True,
        "options": {
            "num_predict": num_predict,
            "temperature": 0.3,
            "top_p": 0.9,
            "repeat_penalty": 1.1,
            "stop": ["<|end|>", "<|user|>", "<|assistant|>", "<|system|>"]
        },
    }

    client = get_http_client()
    async with client.stream(
        "POST",
        f"{settings.OLLAMA_BASE_URL}/api/chat",
        json=payload,
    ) as response:
        async for line in response.aiter_lines():
            if not line:
                continue
            try:
                data = json.loads(line)
                if "message" in data and "content" in data["message"]:
                    yield data["message"]["content"]
                if data.get("done", False):
                    break
            except json.JSONDecodeError:
                continue


async def generate_title(user_message: str) -> str:
    """Generate a short conversation title from the first user message."""
    payload = {
        "model": settings.OLLAMA_MODEL,
        "messages": [
            {
                "role": "system",
                "content": "Generate a very short title (max 6 words) for a conversation that starts with the following message. Reply ONLY with the title. Do not wrap in quotes. Do not add punctuation."
            },
            {"role": "user", "content": user_message[:500]}
        ],
        "stream": False,
        "options": {
            "num_predict": 10,
            "temperature": 0.3,
            "stop": ["\n", "<|end|>"]
        },
    }

    try:
        client = get_http_client()
        resp = await client.post(
            f"{settings.OLLAMA_BASE_URL}/api/chat",
            json=payload,
        )
        data = resp.json()
        title = data.get("message", {}).get("content", "New Chat").strip().strip('"\'')
        return title[:60] if title else "New Chat"
    except Exception as e:
        logger.error(f"Title generation failed: {e}")
        return "New Chat"
