from app.database import SessionLocal
from app.models import Skill

skills_data = [
    # Programming
    {"name": "Python", "category": "Programming", "description": "Python programming fundamentals"},
    {"name": "Java", "category": "Programming", "description": "Java programming and OOP"},
    {"name": "C", "category": "Programming", "description": "C programming fundamentals"},
    {"name": "JavaScript", "category": "Programming", "description": "JavaScript for web development"},

    # Web Development
    {"name": "HTML", "category": "Web Development", "description": "Web page structure"},
    {"name": "CSS", "category": "Web Development", "description": "Web page styling"},
    {"name": "React", "category": "Web Development", "description": "Frontend UI development"},
    {"name": "FastAPI", "category": "Web Development", "description": "Python backend API development"},

    # Database
    {"name": "SQL", "category": "Database", "description": "SQL queries and database management"},
    {"name": "PostgreSQL", "category": "Database", "description": "PostgreSQL database management"},
    {"name": "MySQL", "category": "Database", "description": "MySQL database management"},

    # Tools
    {"name": "Git", "category": "Tools", "description": "Version control using Git"},
    {"name": "GitHub", "category": "Tools", "description": "Repository management and collaboration"},
    {"name": "Docker", "category": "Tools", "description": "Containerization fundamentals"},

    # Core CS
    {"name": "Data Structures", "category": "Core CS", "description": "Fundamental data structures"},
    {"name": "Algorithms", "category": "Core CS", "description": "Algorithm design and problem solving"},
    {"name": "OOP", "category": "Core CS", "description": "Object-oriented programming concepts"},
]

def seed_skills():
    db = SessionLocal()

    try:
        for skill_data in skills_data:
            existing_skill = db.query(Skill).filter(
                Skill.name == skill_data["name"]
            ).first()

            if existing_skill is None:
                skill = Skill(**skill_data)
                db.add(skill)

        db.commit()
        print("Skills seeded successfully!")

    except Exception as error:
        db.rollback()
        print("Error:", error)

    finally:
        db.close()


if __name__ == "__main__":
    seed_skills()