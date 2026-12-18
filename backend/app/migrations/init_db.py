"""Initialize database schema and seed expansions data."""

from app.db import engine, Base
from app.models.expansion import Expansion, UserExpansionPreference
from app.data.expansions import EXPANSIONS
from sqlalchemy.orm import Session


def init_database():
    """Create all tables and seed expansions data."""
    Base.metadata.create_all(bind=engine)

    db = Session(engine)
    try:
        existing_count = db.query(Expansion).count()
        if existing_count == 0:
            for expansion_data in EXPANSIONS:
                expansion = Expansion(**expansion_data)
                db.add(expansion)
            db.commit()
            print(f"✅ Initialized database with {len(EXPANSIONS)} expansions")
        else:
            print(f"ℹ️  Database already has {existing_count} expansions, skipping seed")
    except Exception as e:
        db.rollback()
        print(f"❌ Error initializing database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    init_database()
