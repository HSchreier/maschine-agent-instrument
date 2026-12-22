import os
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Use XDG data home or fallback to home directory for database
db_dir = Path(os.getenv("XDG_DATA_HOME", Path.home() / ".local/share")) / "maschine_agent_instrument"
db_dir.mkdir(parents=True, exist_ok=True)
db_path = db_dir / "maschine_app.db"

DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{db_path}")

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {},
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
