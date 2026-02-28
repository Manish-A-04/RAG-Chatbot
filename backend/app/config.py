import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

load_dotenv()


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://postgres:475767@localhost:5432/rag_chatbot"
    SECRET_KEY: str = "9cf4e68a9402bdb59d43466eff19f1f361654534d3e027c22818e9b778adad9e"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "phi3.5:3.8b"
    CHROMA_PERSIST_DIR: str = "./chroma_data"
    MAX_TOKENS: int = 2048
    CONTEXT_MESSAGE_COUNT: int = 3  # last N messages as context

    class Config:
        env_file = ".env"


settings = Settings()
