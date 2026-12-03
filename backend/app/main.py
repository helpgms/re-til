from fastapi import FastAPI
from app.routers import upload
from fastapi.middleware.cors import CORSMiddleware
from app.routers.til import router as til_router
from app.routers.quiz import router as quiz_router


app = FastAPI(
    title="Re:TIL API",
    description="AI 기반 TIL 자동화 및 복습 서비스",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router)
app.include_router(til_router)
app.include_router(quiz_router)



@app.get("/")
def root():
    return {"message": "Welcome to Re:TIL!"}


@app.get("/health")
def health_check():
    return {"status": "ok"}

