from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import auth_router, chat_router, upload_router, user_router

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="RAG Chatbot API",
    description="Advanced RAG Chatbot with web search, document ingestion, and conversational AI",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router.router)
app.include_router(chat_router.router)
app.include_router(upload_router.router)
app.include_router(user_router.router)


@app.get("/api/health")
def health_check():
    return {"status": "healthy", "version": "1.0.0"}
