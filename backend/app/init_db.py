from sqlalchemy import text

from app import models  # noqa: F401
from app.database import Base, engine


def ensure_schema():
    """Create missing tables and safely add new nullable columns to existing PostgreSQL tables."""
    Base.metadata.create_all(bind=engine)

    alter_statements = [
        "ALTER TABLE learning_roadmaps ADD COLUMN IF NOT EXISTS skill_id INTEGER REFERENCES skills(id)",
        "ALTER TABLE learning_roadmaps ADD COLUMN IF NOT EXISTS skill_name VARCHAR(100)",
        "ALTER TABLE learning_roadmaps ADD COLUMN IF NOT EXISTS priority VARCHAR(30) DEFAULT 'Medium'",
        "ALTER TABLE learning_roadmaps ADD COLUMN IF NOT EXISTS estimated_duration VARCHAR(50)",
        "ALTER TABLE learning_roadmaps ADD COLUMN IF NOT EXISTS topics TEXT",
        "ALTER TABLE learning_roadmaps ADD COLUMN IF NOT EXISTS resources TEXT",
        "ALTER TABLE users ADD COLUMN IF NOT EXISTS selected_role VARCHAR(100)",
        "ALTER TABLE assessments ADD COLUMN IF NOT EXISTS difficulty VARCHAR(20) DEFAULT 'Medium'",
        "ALTER TABLE assessments ADD COLUMN IF NOT EXISTS details_json TEXT",
    ]
    with engine.begin() as conn:
        for stmt in alter_statements:
            conn.execute(text(stmt))


def create_tables():
    ensure_schema()
    print("Database tables created and verified successfully!")


if __name__ == "__main__":
    create_tables()
