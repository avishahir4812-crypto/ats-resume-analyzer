from fastapi import FastAPI
from app.database.database import init_db
from app.routers.auth import router as auth_router
from app.routers.health import router as health_router
from app.routers.upload import router as upload_router
from fastapi.middleware.cors import CORSMiddleware
from app.routers.download import router as download_router


app = FastAPI(
    title="ATS Resume Analyzer",
    version="1.0.0"
)

@app.on_event("startup")
def startup_event():
    init_db()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "Welcome to ATS Resume Analyzer"
    }

app.include_router(health_router)
app.include_router(upload_router)
app.include_router(auth_router)
app.include_router(download_router)