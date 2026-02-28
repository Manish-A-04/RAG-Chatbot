from typing import List
import logging
from duckduckgo_search import DDGS

logger = logging.getLogger(__name__)

def search_web(query: str, max_results: int = 5) -> List[dict]:
    """
    Search the web using DuckDuckGo.
    Returns list of {"title", "url", "snippet"}.
    """
    results = []
    try:
        try:
            ddgs = DDGS()
            search_results = ddgs.text(query, max_results=max_results, backend="html")
        except Exception:
            ddgs = DDGS()
            search_results = ddgs.text(query, max_results=max_results, backend="lite")
        
        if search_results:
            for r in search_results:
                results.append({
                    "title": r.get("title", "Unknown Title"),
                    "url": r.get("href", ""),
                    "snippet": r.get("body", "No description available."),
                })
    except Exception as e:
        logger.error(f"DDGS Web search failed: {e}")
        
    return results
