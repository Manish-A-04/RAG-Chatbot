# Advanced RAG Chatbot

A full-stack AI chatbot with Retrieval-Augmented Generation, built with React, FastAPI, ChromaDB, PostgreSQL, and Ollama (Phi-3).

## Features

- 🤖 **Conversational AI** — Phi-3 via Ollama with streaming responses
- 📄 **Document RAG** — Upload PDFs, DOCX, or images (OCR via Tesseract) and ask questions
- 🌐 **Web Search** — DuckDuckGo integration for real-time information
- 🕷️ **Web Crawling** — Crawl URLs and index their content
- 💬 **Chat Management** — Create, switch, and delete conversations
- 🗑️ **Message Deletion** — Delete individual messages from any conversation
- 👤 **User Accounts** — Register, login, profile management
- ⚙️ **Token Limits** — Configurable max token output per user
- 🎨 **Premium Dark UI** — Glassmorphism, animations, markdown + syntax highlighting

## Prerequisites

Make sure you have the following installed:

| Requirement | Install |
|---|---|
| **Python 3.10+** | [python.org](https://python.org) |
| **Node.js 18+** | [nodejs.org](https://nodejs.org) |
| **PostgreSQL** | [postgresql.org](https://postgresql.org) |
| **Ollama** | [ollama.com](https://ollama.com) |
| **Tesseract OCR** | [UB-Mannheim/tesseract](https://github.com/UB-Mannheim/tesseract/wiki) |

## Setup

### 1. Database

Create a PostgreSQL database:

```sql
CREATE DATABASE rag_chatbot;
```

### 2. LLM

```bash
ollama pull phi3
ollama serve
```

### 3. Backend

```bash
cd backend
pip install -r requirements.txt

# Edit .env if needed (database URL, secret key, etc.)

uvicorn app.main:app --reload --port 8000
```

The server will auto-create all database tables on first startup.

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

## Configuration (.env)

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/rag_chatbot` | PostgreSQL connection string |
| `SECRET_KEY` | `change-this-...` | JWT signing key |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama API URL |
| `OLLAMA_MODEL` | `phi3` | LLM model name |
| `CHROMA_PERSIST_DIR` | `./chroma_data` | ChromaDB storage path |
| `MAX_TOKENS` | `2048` | Default max response tokens |
| `CONTEXT_MESSAGE_COUNT` | `3` | Number of recent messages sent as context |

## Tech Stack

- **Frontend**: React 18 + Tailwind CSS (Vite)
- **Backend**: FastAPI + SQLAlchemy
- **LLM**: Phi-3 via Ollama
- **Vector DB**: ChromaDB
- **Database**: PostgreSQL
- **OCR**: Tesseract
- **Web Search**: DuckDuckGo
