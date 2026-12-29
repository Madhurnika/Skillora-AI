from datetime import datetime, timedelta, timezone
import json
from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import LearningRoadmap, Skill
from app.schemas.roadmap import RoadmapCreate
from app.services.skill_gap_service import analyze_user_skill_gaps

SKILL_CURRICULUM: dict[str, dict] = {
    "Python": {
        "topics": [
            "Variables, data types, and control flow",
            "Functions, modules, and virtual environments",
            "List comprehensions, dictionaries, and error handling",
            "File I/O and Pythonic standard library patterns",
        ],
        "resources": [
            {"title": "Official Python Tutorial", "type": "Documentation", "url": "https://docs.python.org/3/tutorial/"},
            {"title": "Real Python Guides", "type": "Articles", "url": "https://realpython.com/"},
        ],
        "duration_by_gap": {1: "1 week", 2: "2 weeks", 3: "3 weeks"},
    },
    "Java": {
        "topics": [
            "Classes, objects, inheritance, and interfaces",
            "Collections framework and generics",
            "Exception handling and streams API",
            "Unit testing and build tooling",
        ],
        "resources": [
            {"title": "Dev.java Official Tutorials", "type": "Documentation", "url": "https://dev.java/learn/"},
            {"title": "Oracle Java Documentation", "type": "Reference", "url": "https://docs.oracle.com/en/java/"},
        ],
        "duration_by_gap": {1: "1 week", 2: "2 weeks", 3: "4 weeks"},
    },
    "C": {
        "topics": [
            "Data types, operators, and loops",
            "Pointers, arrays, and memory allocation",
            "Structs, header files, and modular compilation",
            "Standard I/O and debugging with gdb",
        ],
        "resources": [
            {"title": "Beej's Guide to C Programming", "type": "Book", "url": "https://beej.us/guide/bgc/"},
            {"title": "cppreference C Documentation", "type": "Reference", "url": "https://en.cppreference.com/w/c"},
        ],
        "duration_by_gap": {1: "1 week", 2: "2 weeks", 3: "3 weeks"},
    },
    "JavaScript": {
        "topics": [
            "Block scoping (let/const), closures, and functions",
            "Array methods, objects, and JSON handling",
            "Asynchronous JS: Promises, async/await, and Fetch",
            "DOM manipulation and ES6+ modules",
        ],
        "resources": [
            {"title": "MDN JavaScript Guide", "type": "Documentation", "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide"},
            {"title": "JavaScript.info", "type": "Interactive Guide", "url": "https://javascript.info/"},
        ],
        "duration_by_gap": {1: "1 week", 2: "2 weeks", 3: "3 weeks"},
    },
    "HTML": {
        "topics": [
            "Semantic HTML5 structure and landmarks",
            "Forms, validation attributes, and input types",
            "Media elements, alt attributes, and accessibility (a11y)",
            "SEO meta tags and clean document outline",
        ],
        "resources": [
            {"title": "MDN HTML Learning Area", "type": "Documentation", "url": "https://developer.mozilla.org/en-US/docs/Learn/HTML"},
            {"title": "web.dev Learn HTML", "type": "Course", "url": "https://web.dev/learn/html"},
        ],
        "duration_by_gap": {1: "4 days", 2: "1 week", 3: "2 weeks"},
    },
    "CSS": {
        "topics": [
            "Selectors, specificity, and the box model",
            "Flexbox and CSS Grid responsive layouts",
            "Custom properties, transitions, and media queries",
            "Accessible typography and spacing systems",
        ],
        "resources": [
            {"title": "MDN CSS Layout Guide", "type": "Documentation", "url": "https://developer.mozilla.org/en-US/docs/Learn/CSS"},
            {"title": "web.dev Learn CSS", "type": "Course", "url": "https://web.dev/learn/css"},
        ],
        "duration_by_gap": {1: "5 days", 2: "1.5 weeks", 3: "2.5 weeks"},
    },
    "React": {
        "topics": [
            "JSX, functional components, and props",
            "State management with useState and useEffect",
            "List rendering, keys, and controlled forms",
            "Client-side routing and API data fetching",
        ],
        "resources": [
            {"title": "React Official Docs", "type": "Documentation", "url": "https://react.dev/learn"},
            {"title": "React Router Documentation", "type": "Reference", "url": "https://reactrouter.com/"},
        ],
        "duration_by_gap": {1: "1 week", 2: "2 weeks", 3: "3 weeks"},
    },
    "FastAPI": {
        "topics": [
            "Path/query parameters and Pydantic request models",
            "Dependency injection with Depends() and auth flows",
            "SQLAlchemy integration and error handling",
            "Testing FastAPI apps and OpenAPI documentation",
        ],
        "resources": [
            {"title": "FastAPI Official User Guide", "type": "Documentation", "url": "https://fastapi.tiangolo.com/tutorial/"},
            {"title": "Pydantic Documentation", "type": "Reference", "url": "https://docs.pydantic.dev/"},
        ],
        "duration_by_gap": {1: "1 week", 2: "2 weeks", 3: "3 weeks"},
    },
    "SQL": {
        "topics": [
            "SELECT, WHERE, ORDER BY, and DISTINCT",
            "Aggregate functions, GROUP BY, and HAVING",
            "INNER, LEFT, and multi-table JOIN queries",
            "Subqueries, CTEs, and query optimization",
        ],
        "resources": [
            {"title": "SQLBolt Interactive Lessons", "type": "Interactive", "url": "https://sqlbolt.com/"},
            {"title": "PostgreSQL SQL Tutorial", "type": "Documentation", "url": "https://www.postgresql.org/docs/current/tutorial-sql.html"},
        ],
        "duration_by_gap": {1: "5 days", 2: "1.5 weeks", 3: "2.5 weeks"},
    },
    "PostgreSQL": {
        "topics": [
            "Schema design, constraints, and data types",
            "Indexing strategies and EXPLAIN ANALYZE",
            "Transactions, isolation levels, and ACID guarantees",
            "Backup, restore, and role permissions",
        ],
        "resources": [
            {"title": "PostgreSQL Official Docs", "type": "Documentation", "url": "https://www.postgresql.org/docs/"},
            {"title": "Postgres Exercises", "type": "Practice", "url": "https://pgexercises.com/"},
        ],
        "duration_by_gap": {1: "1 week", 2: "2 weeks", 3: "3 weeks"},
    },
    "MySQL": {
        "topics": [
            "Primary keys, foreign keys, and normalization",
            "CRUD statements and transaction control",
            "Joins, views, and stored procedures",
            "Index optimization and query profiling",
        ],
        "resources": [
            {"title": "MySQL Reference Manual", "type": "Documentation", "url": "https://dev.mysql.com/doc/"},
            {"title": "MySQL Tutorial", "type": "Guide", "url": "https://www.mysqltutorial.org/"},
        ],
        "duration_by_gap": {1: "5 days", 2: "1.5 weeks", 3: "2.5 weeks"},
    },
    "Git": {
        "topics": [
            "Repository initialization, staging, and commits",
            "Branching, merging, and resolving conflicts",
            "Rebasing, stashing, and inspecting commit history",
            "Undoing changes safely with revert and restore",
        ],
        "resources": [
            {"title": "Pro Git Book", "type": "Book", "url": "https://git-scm.com/book/en/v2"},
            {"title": "Learn Git Branching", "type": "Interactive", "url": "https://learngitbranching.js.org/"},
        ],
        "duration_by_gap": {1: "3 days", 2: "1 week", 3: "1.5 weeks"},
    },
    "GitHub": {
        "topics": [
            "Remote repositories, cloning, and SSH setup",
            "Pull requests, code reviews, and branch protection",
            "Forking workflows and issue tracking",
            "Documentation with README.md and GitHub Actions basics",
        ],
        "resources": [
            {"title": "GitHub Docs: Get Started", "type": "Documentation", "url": "https://docs.github.com/en/get-started"},
            {"title": "GitHub Skills", "type": "Interactive", "url": "https://skills.github.com/"},
        ],
        "duration_by_gap": {1: "3 days", 2: "5 days", 3: "1 week"},
    },
    "Docker": {
        "topics": [
            "Images vs. containers and Docker CLI essentials",
            "Writing optimized multi-stage Dockerfiles",
            "Volumes, networking, and environment variables",
            "Multi-container orchestration with Docker Compose",
        ],
        "resources": [
            {"title": "Docker Official Get Started", "type": "Documentation", "url": "https://docs.docker.com/get-started/"},
            {"title": "Play with Docker", "type": "Lab", "url": "https://labs.play-with-docker.com/"},
        ],
        "duration_by_gap": {1: "1 week", 2: "2 weeks", 3: "3 weeks"},
    },
    "Data Structures": {
        "topics": [
            "Arrays, linked lists, stacks, and queues",
            "Hash tables and collision resolution",
            "Trees, binary search trees, and heaps",
            "Graphs and adjacency representations",
        ],
        "resources": [
            {"title": "VisuAlgo Visualizations", "type": "Interactive", "url": "https://visualgo.net/"},
            {"title": "Open Data Structures", "type": "Book", "url": "https://opendatastructures.org/"},
        ],
        "duration_by_gap": {1: "1.5 weeks", 2: "3 weeks", 3: "4 weeks"},
    },
    "Algorithms": {
        "topics": [
            "Time & space complexity analysis (Big-O)",
            "Searching and sorting (binary search, merge/quick sort)",
            "Recursion, divide-and-conquer, and dynamic programming",
            "Graph traversal (BFS, DFS) and shortest paths",
        ],
        "resources": [
            {"title": "Khan Academy Algorithms", "type": "Course", "url": "https://www.khanacademy.org/computing/computer-science/algorithms"},
            {"title": "CP-Algorithms", "type": "Reference", "url": "https://cp-algorithms.com/"},
        ],
        "duration_by_gap": {1: "1.5 weeks", 2: "3 weeks", 3: "4 weeks"},
    },
    "OOP": {
        "topics": [
            "Classes, objects, constructors, and encapsulation",
            "Inheritance, composition, and method overriding",
            "Polymorphism, abstraction, and interfaces",
            "SOLID principles and common design patterns",
        ],
        "resources": [
            {"title": "Refactoring Guru: Design Patterns", "type": "Guide", "url": "https://refactoring.guru/design-patterns"},
            {"title": "Python OOP Tutorial", "type": "Guide", "url": "https://realpython.com/python3-object-oriented-programming/"},
        ],
        "duration_by_gap": {1: "1 week", 2: "2 weeks", 3: "3 weeks"},
    },
}


def _parse_json_list(raw: Optional[str]) -> list:
    if not raw:
        return []
    try:
        parsed = json.loads(raw)
        return parsed if isinstance(parsed, list) else []
    except (ValueError, TypeError):
        return []


def serialize_roadmap_item(item: LearningRoadmap) -> dict:
    return {
        "id": item.id,
        "user_id": item.user_id,
        "skill_id": item.skill_id,
        "skill_name": item.skill_name,
        "title": item.title,
        "description": item.description,
        "priority": item.priority or "Medium",
        "estimated_duration": item.estimated_duration or "2 weeks",
        "topics": _parse_json_list(item.topics),
        "resources": _parse_json_list(item.resources),
        "status": item.status or "Not Started",
        "target_date": item.target_date,
        "created_at": item.created_at,
    }


def list_user_roadmaps(db: Session, user_id: int) -> dict:
    items = (
        db.query(LearningRoadmap)
        .filter(LearningRoadmap.user_id == user_id)
        .order_by(LearningRoadmap.created_at.desc(), LearningRoadmap.id.desc())
        .all()
    )

    serialized = [serialize_roadmap_item(item) for item in items]
    total = len(serialized)
    completed = sum(1 for item in serialized if item["status"] == "Completed")
    in_progress = sum(1 for item in serialized if item["status"] == "In Progress")
    not_started = sum(1 for item in serialized if item["status"] == "Not Started")
    completion_pct = round((completed / total) * 100, 1) if total else 0.0

    return {
        "items": serialized,
        "summary": {
            "total": total,
            "completed": completed,
            "in_progress": in_progress,
            "not_started": not_started,
            "completion_percentage": completion_pct,
        },
    }


def _duration_days(duration_str: str) -> int:
    lower = duration_str.lower()
    if "day" in lower:
        num = float(lower.split()[0])
        return max(1, int(round(num)))
    if "week" in lower:
        num = float(lower.split()[0])
        return max(7, int(round(num * 7)))
    return 14


def generate_roadmap_for_user(
    db: Session,
    user_id: int,
    required_level: str = "Advanced",
) -> dict:
    """Generate personalized roadmap entries in PostgreSQL from user's real skill gaps."""
    analysis = analyze_user_skill_gaps(db, user_id, required_level=required_level)
    weaknesses = analysis["weaknesses"]

    if not weaknesses:
        if analysis["summary"]["total_skills_assessed"] == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Please complete at least one skill assessment before generating a roadmap.",
            )
        # All assessed skills met the target; recommend unassessed skills if available
        existing_items = list_user_roadmaps(db, user_id)
        return {
            **existing_items,
            "generated_count": 0,
            "message": "All assessed skills already meet your target proficiency level!",
        }

    existing_records = (
        db.query(LearningRoadmap)
        .filter(LearningRoadmap.user_id == user_id)
        .all()
    )
    existing_by_skill = {
        rec.skill_id: rec for rec in existing_records if rec.skill_id is not None
    }

    generated_count = 0
    now = datetime.now(timezone.utc)

    for gap_item in weaknesses:
        skill_id = gap_item["skill_id"]
        skill_name = gap_item["skill_name"]
        gap_score = gap_item["gap_score"]
        priority = gap_item["priority"]

        curriculum = SKILL_CURRICULUM.get(skill_name)
        if curriculum:
            topics = curriculum["topics"]
            resources = curriculum["resources"]
            duration = curriculum["duration_by_gap"].get(gap_score, "2 weeks")
        else:
            topics = [
                f"{skill_name} core fundamentals",
                f"Intermediate {skill_name} exercises",
                f"Applied {skill_name} mini-project",
            ]
            resources = [
                {
                    "title": f"{skill_name} Learning Guide",
                    "type": "Documentation",
                    "url": "https://developer.mozilla.org/",
                }
            ]
            duration = "2 weeks" if gap_score <= 2 else "3 weeks"

        target_date = now + timedelta(days=_duration_days(duration))
        title = f"Master {skill_name}: {gap_item['current_level']} to {required_level}"
        description = (
            f"Latest score: {gap_item['latest_score']}% ({gap_item['status']}). "
            f"{gap_item['recommendation']}"
        )

        if skill_id in existing_by_skill:
            existing = existing_by_skill[skill_id]
            # Update details if not yet completed so roadmap stays fresh with latest assessment
            if existing.status != "Completed":
                existing.title = title
                existing.description = description
                existing.priority = priority
                existing.estimated_duration = duration
                existing.topics = json.dumps(topics)
                existing.resources = json.dumps(resources)
                existing.target_date = target_date
        else:
            new_item = LearningRoadmap(
                user_id=user_id,
                skill_id=skill_id,
                skill_name=skill_name,
                title=title,
                description=description,
                priority=priority,
                estimated_duration=duration,
                topics=json.dumps(topics),
                resources=json.dumps(resources),
                status="Not Started",
                target_date=target_date,
            )
            db.add(new_item)
            generated_count += 1

    db.commit()

    updated = list_user_roadmaps(db, user_id)
    return {
        **updated,
        "generated_count": generated_count,
        "message": (
            f"Generated {generated_count} new learning roadmap item(s) based on your skill gaps."
            if generated_count > 0
            else "Updated your existing roadmap items with your latest skill gap results."
        ),
    }


def create_custom_roadmap_item(
    db: Session,
    user_id: int,
    payload: RoadmapCreate,
) -> dict:
    skill_name = payload.skill_name
    if payload.skill_id and not skill_name:
        skill = db.query(Skill).filter(Skill.id == payload.skill_id).first()
        if skill:
            skill_name = skill.name

    item = LearningRoadmap(
        user_id=user_id,
        skill_id=payload.skill_id,
        skill_name=skill_name,
        title=payload.title.strip(),
        description=payload.description,
        priority=payload.priority,
        estimated_duration=payload.estimated_duration,
        topics=json.dumps(payload.topics),
        resources=json.dumps([r.model_dump() for r in payload.resources]),
        status="Not Started",
        target_date=datetime.now(timezone.utc)
        + timedelta(days=_duration_days(payload.estimated_duration or "2 weeks")),
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return serialize_roadmap_item(item)


def update_roadmap_status(
    db: Session,
    user_id: int,
    roadmap_id: int,
    new_status: str,
) -> dict:
    item = (
        db.query(LearningRoadmap)
        .filter(LearningRoadmap.id == roadmap_id)
        .first()
    )
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Roadmap item not found",
        )
    if item.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to modify this roadmap item",
        )

    item.status = new_status
    db.commit()
    db.refresh(item)
    return serialize_roadmap_item(item)


def delete_roadmap_item(db: Session, user_id: int, roadmap_id: int) -> None:
    item = (
        db.query(LearningRoadmap)
        .filter(LearningRoadmap.id == roadmap_id)
        .first()
    )
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Roadmap item not found",
        )
    if item.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this roadmap item",
        )

    db.delete(item)
    db.commit()
