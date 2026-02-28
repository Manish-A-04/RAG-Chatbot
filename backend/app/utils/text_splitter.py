from typing import List


def split_text(text: str, chunk_size: int = 500, chunk_overlap: int = 50) -> List[str]:
    """Recursively split text into overlapping chunks."""
    if not text or not text.strip():
        return []

    separators = ["\n\n", "\n", ". ", " ", ""]
    chunks = []

    def _split(text: str, sep_idx: int = 0):
        if len(text) <= chunk_size:
            if text.strip():
                chunks.append(text.strip())
            return

        separator = separators[sep_idx] if sep_idx < len(separators) else ""
        if not separator:
            # Force split
            for i in range(0, len(text), chunk_size - chunk_overlap):
                chunk = text[i:i + chunk_size]
                if chunk.strip():
                    chunks.append(chunk.strip())
            return

        parts = text.split(separator)
        current_chunk = ""

        for part in parts:
            candidate = current_chunk + separator + part if current_chunk else part
            if len(candidate) <= chunk_size:
                current_chunk = candidate
            else:
                if current_chunk.strip():
                    chunks.append(current_chunk.strip())
                if len(part) > chunk_size:
                    _split(part, sep_idx + 1)
                    current_chunk = ""
                else:
                    current_chunk = part

        if current_chunk.strip():
            chunks.append(current_chunk.strip())

    _split(text)
    return chunks
