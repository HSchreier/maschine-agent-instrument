from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.maschine.patterns import router as patterns_router
from app.api.v1.hardware import router as hardware_router
from app.api.v1.library import router as library_router
from app.api.v1.guide import router as guide_router
from app.api.v1.claude import router as claude_router
from app.migrations.init_db import init_database

app = FastAPI(title="Maschine Agent Instrument API", version="0.1.0")

init_database()

# Tauri's webview origin is tauri://localhost (prod) / http://localhost:<devPort> (dev).
app.add_middleware(
    CORSMiddleware,
    allow_origins=["tauri://localhost", "http://localhost:1420", "http://127.0.0.1:1420"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(patterns_router)
app.include_router(hardware_router)
app.include_router(library_router)
app.include_router(guide_router)
app.include_router(claude_router)


@app.get("/api/v1/status")
def status() -> dict[str, str]:
    return {"status": "ok"}
