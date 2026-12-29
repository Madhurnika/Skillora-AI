import json
from sqlalchemy.orm import Session

from app.models import Assessment, Skill

# Topic-based adaptive question bank with Easy, Medium, Hard levels and explanations.
QUESTION_BANK: list[dict] = [
    # Python
    {
        "id": "py-e1", "topic": "Python", "difficulty": "Easy",
        "question": "Which built-in data structure in Python is immutable and ordered?",
        "options": ["list", "dict", "tuple", "set"],
        "correct_index": 2,
        "explanation": "A tuple is ordered and immutable, whereas lists, dicts, and sets are mutable."
    },
    {
        "id": "py-m1", "topic": "Python", "difficulty": "Medium",
        "question": "What is the time complexity of looking up a key in a Python dictionary on average?",
        "options": ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
        "correct_index": 0,
        "explanation": "Python dictionaries use hash tables, providing O(1) average-case lookup time."
    },
    {
        "id": "py-h1", "topic": "Python", "difficulty": "Hard",
        "question": "Which statement accurately describes Python's Global Interpreter Lock (GIL) in CPython?",
        "options": [
            "It prevents multiple threads from executing Python bytecode simultaneously in one process.",
            "It disables multiprocessing across CPU cores.",
            "It is only active during async/await I/O.",
            "It prevents C extensions from releasing locks."
        ],
        "correct_index": 0,
        "explanation": "In CPython, the GIL ensures only one thread executes Python bytecode at a time; multiprocessing or C extensions can bypass it."
    },
    # JavaScript / TypeScript / React
    {
        "id": "js-e1", "topic": "JavaScript", "difficulty": "Easy",
        "question": "Which keyword declares a block-scoped variable that cannot be reassigned?",
        "options": ["var", "let", "const", "static"],
        "correct_index": 2,
        "explanation": "const creates a block-scoped binding that cannot be reassigned."
    },
    {
        "id": "js-m1", "topic": "JavaScript", "difficulty": "Medium",
        "question": "In the JavaScript event loop, which queue has higher priority after the call stack empties?",
        "options": ["Macrotask queue (setTimeout)", "Microtask queue (Promise.then)", "Render queue", "DOM event queue"],
        "correct_index": 1,
        "explanation": "Microtasks (like Promise callbacks) are drained completely before the next macrotask runs."
    },
    {
        "id": "react-h1", "topic": "React", "difficulty": "Hard",
        "question": "When should you prefer useCallback over a regular inline function in React?",
        "options": [
            "Always, for every function in every component",
            "When passing callbacks to memoized child components or effect dependency arrays",
            "Only inside class components",
            "To replace useState for form inputs"
        ],
        "correct_index": 1,
        "explanation": "useCallback preserves referential equality across renders, which matters for React.memo children or effect dependencies."
    },
    # SQL
    {
        "id": "sql-e1", "topic": "SQL", "difficulty": "Easy",
        "question": "Which SQL clause is used to filter rows before grouping?",
        "options": ["HAVING", "WHERE", "GROUP BY", "ORDER BY"],
        "correct_index": 1,
        "explanation": "WHERE filters individual rows before aggregation; HAVING filters groups after GROUP BY."
    },
    {
        "id": "sql-m1", "topic": "SQL", "difficulty": "Medium",
        "question": "What does a LEFT JOIN return when there is no matching row in the right table?",
        "options": [
            "The left row is excluded",
            "The left row is included with NULLs for right table columns",
            "An error is raised",
            "Only right table rows are returned"
        ],
        "correct_index": 1,
        "explanation": "LEFT JOIN preserves all rows from the left table and fills unmatched right columns with NULL."
    },
    {
        "id": "sql-h1", "topic": "SQL", "difficulty": "Hard",
        "question": "Why can a composite B-tree index on (a, b) fail to optimize a query filtering only on b?",
        "options": [
            "B-tree indexes follow the leftmost prefix rule",
            "B-tree indexes only support integer columns",
            "Composite indexes cannot be used in WHERE clauses",
            "PostgreSQL disables composite indexes automatically"
        ],
        "correct_index": 0,
        "explanation": "A B-tree index on (a, b) is sorted first by a, then by b, so queries without a generally cannot use the index efficiently."
    },
    # Data Structures & Algorithms
    {
        "id": "dsa-e1", "topic": "Data Structures & Algorithms", "difficulty": "Easy",
        "question": "Which data structure follows Last-In, First-Out (LIFO) order?",
        "options": ["Queue", "Stack", "Linked List", "Heap"],
        "correct_index": 1,
        "explanation": "A Stack pops the most recently pushed element first (LIFO)."
    },
    {
        "id": "dsa-m1", "topic": "Data Structures & Algorithms", "difficulty": "Medium",
        "question": "What is the worst-case time complexity of binary search on a sorted array of size n?",
        "options": ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
        "correct_index": 1,
        "explanation": "Binary search halves the search space each step, yielding O(log n) worst-case complexity."
    },
    {
        "id": "dsa-h1", "topic": "Data Structures & Algorithms", "difficulty": "Hard",
        "question": "Which algorithm finds shortest paths from a single source in a graph with negative edge weights (no negative cycles)?",
        "options": ["Dijkstra's", "Bellman-Ford", "Prim's", "Kruskal's"],
        "correct_index": 1,
        "explanation": "Bellman-Ford handles negative edge weights by relaxing all edges V-1 times, unlike Dijkstra's."
    },
    # Java / System Design / General
    {
        "id": "java-m1", "topic": "Java", "difficulty": "Medium",
        "question": "In Java, what is the purpose of the 'final' keyword on a class?",
        "options": [
            "It makes the class abstract",
            "It prevents the class from being subclassed",
            "It forces all methods to be static",
            "It enables garbage collection immediately"
        ],
        "correct_index": 1,
        "explanation": "Declaring a class as final prevents other classes from extending it."
    },
    {
        "id": "sd-h1", "topic": "System Design", "difficulty": "Hard",
        "question": "Which caching strategy writes data to both the cache and the database simultaneously?",
        "options": ["Cache-aside", "Write-through", "Write-behind", "Read-through"],
        "correct_index": 1,
        "explanation": "Write-through updates the cache and the backing store synchronously on every write."
    },
]


def get_adaptive_questions(topic: str | None = None, difficulty: str = "Medium") -> list[dict]:
    diff = difficulty.capitalize()
    if diff not in {"Easy", "Medium", "Hard"}:
        diff = "Medium"

    filtered = [
        q for q in QUESTION_BANK
        if (not topic or q["topic"].lower() == topic.lower())
        and q["difficulty"] == diff
    ]
    if not filtered and topic:
        filtered = [q for q in QUESTION_BANK if q["topic"].lower() == topic.lower()]
    if not filtered:
        filtered = [q for q in QUESTION_BANK if q["difficulty"] == diff]
    return filtered


def evaluate_adaptive_submission(
    db: Session,
    user_id: int,
    skill_name: str,
    difficulty: str,
    answers: list[dict],
) -> dict:
    """
    answers: [{"question_id": str, "selected_index": int}]
    Computes score, explanations, strength/weakness, and next recommended difficulty.
    Persists to Assessment table.
    """
    q_map = {q["id"]: q for q in QUESTION_BANK}
    correct = 0
    total = len(answers)
    breakdown = []
    weak_topics = set()
    strong_topics = set()

    for ans in answers:
        q = q_map.get(ans.get("question_id"))
        if not q:
            continue
        is_correct = ans.get("selected_index") == q["correct_index"]
        if is_correct:
            correct += 1
            strong_topics.add(q["topic"])
        else:
            weak_topics.add(q["topic"])
        breakdown.append(
            {
                "question_id": q["id"],
                "question": q["question"],
                "topic": q["topic"],
                "difficulty": q["difficulty"],
                "is_correct": is_correct,
                "correct_index": q["correct_index"],
                "explanation": q["explanation"],
            }
        )

    evaluated_total = len(breakdown) or 1
    percentage = round((correct / evaluated_total) * 100, 1)

    # Adaptive difficulty progression
    diff = difficulty.capitalize()
    if percentage >= 80:
        next_difficulty = "Hard" if diff != "Hard" else "Hard"
    elif percentage >= 50:
        next_difficulty = diff
    else:
        next_difficulty = "Easy" if diff != "Easy" else "Easy"

    skill = db.query(Skill).filter(Skill.name.ilike(skill_name)).first()
    if not skill:
        skill = Skill(name=skill_name, category="Technical", description=f"Competency in {skill_name}")
        db.add(skill)
        db.commit()
        db.refresh(skill)

    details = {
        "strong_topics": sorted(strong_topics),
        "weak_topics": sorted(weak_topics),
        "next_recommended_difficulty": next_difficulty,
    }

    assessment = Assessment(
        user_id=user_id,
        skill_id=skill.id,
        score=float(correct),
        max_score=float(evaluated_total),
        difficulty=diff,
        details_json=json.dumps(details),
    )
    db.add(assessment)
    db.commit()
    db.refresh(assessment)

    return {
        "assessment_id": assessment.id,
        "skill": skill.name,
        "difficulty": diff,
        "score": correct,
        "max_score": evaluated_total,
        "percentage": percentage,
        "next_recommended_difficulty": next_difficulty,
        "strong_topics": sorted(strong_topics),
        "weak_topics": sorted(weak_topics),
        "breakdown": breakdown,
    }
