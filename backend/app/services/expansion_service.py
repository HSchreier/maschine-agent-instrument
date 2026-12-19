from sqlalchemy import or_
from sqlalchemy.orm import Session
from app.models.expansion import Expansion, ExpansionStatus
from app.schemas.expansion import ExpansionResponse, LibraryPresetsResponse


class ExpansionService:
    @staticmethod
    def get_all_genres(db: Session) -> list[str]:
        """Get unique genres across all expansions"""
        expansions = db.query(Expansion).all()
        genres: set[str] = set()
        for exp in expansions:
            genres.update(exp.genres or [])
        return sorted(list(genres))

    @staticmethod
    def get_all_moods(db: Session) -> list[str]:
        """Get unique moods across all expansions"""
        expansions = db.query(Expansion).all()
        moods: set[str] = set()
        for exp in expansions:
            moods.update(exp.moods or [])
        return sorted(list(moods))

    @staticmethod
    def search_expansions(
        db: Session,
        search: str | None = None,
        genre: str | None = None,
        mood: str | None = None,
        limit: int = 20,
        offset: int = 0,
    ) -> LibraryPresetsResponse:
        """Search and filter expansions with pagination"""
        query = db.query(Expansion)

        # Text search across name and description
        if search:
            search_term = f"%{search.lower()}%"
            query = query.filter(
                or_(
                    Expansion.name.ilike(search_term),
                    Expansion.description.ilike(search_term),
                )
            )

        # Fetch all matching expansions (after text search)
        all_expansions = query.all()

        # Genre filter (applied in-memory for JSON arrays)
        if genre:
            all_expansions = [
                exp for exp in all_expansions
                if exp.genres and genre in exp.genres
            ]

        # Mood filter (applied in-memory for JSON arrays)
        if mood:
            all_expansions = [
                exp for exp in all_expansions
                if exp.moods and mood in exp.moods
            ]

        # Get total count
        total = len(all_expansions)

        # Apply pagination
        expansions = all_expansions[offset : offset + limit]

        # Convert to response models
        results = [
            ExpansionResponse.model_validate(exp, from_attributes=True)
            for exp in expansions
        ]

        # Get facets for filtering
        facets = {
            "genres": ExpansionService.get_all_genres(db),
            "moods": ExpansionService.get_all_moods(db),
        }

        return LibraryPresetsResponse(
            total=total,
            results=results,
            facets=facets,
        )

    @staticmethod
    def get_expansion(db: Session, expansion_id: str) -> Expansion | None:
        """Get a single expansion by ID"""
        return db.query(Expansion).filter(Expansion.id == expansion_id).first()

    @staticmethod
    def get_expansion_by_status(
        db: Session,
        status: ExpansionStatus,
    ) -> list[Expansion]:
        """Get all expansions with a specific status"""
        return db.query(Expansion).filter(Expansion.status == status).all()  # type: ignore
