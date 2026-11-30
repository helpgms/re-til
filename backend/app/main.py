from fastapi import FastAPI
from app.routers import upload

app = FastAPI(
    title="Re:TIL API",
    description="AI 기반 TIL 자동화 및 복습 서비스",
    version="0.1.0"
)

app.include_router(upload.router)


@app.get("/")
def root():
    return {"message": "Welcome to Re:TIL!"}


@app.get("/health")
def health_check():
    return {"status": "ok"}