from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.api import patterns, expansions
from app.database import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(
    title="Maschine Agent Instrument",
    description="AI-powered drum pattern generator for Native Instruments Maschine",
    version="1.0.0-alpha",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(patterns.router, prefix="/api/v1", tags=["patterns"])
app.include_router(expansions.router, prefix="/api/v1", tags=["expansions"])


@app.get("/health")
async def health():
    return {"status": "healthy", "version": "1.0.0-alpha"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
