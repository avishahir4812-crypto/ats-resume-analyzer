SKILLS = [
    "python",
    "django",
    "html",
    "css",
    "javascript",
    "sql",
    "mysql",
    "postgresql",
    "git",
    "github",
    "fastapi",
    "rest api"
]


def extract_skills(text):
    text = text.lower()

    found_skills = []

    for skill in SKILLS:
        if skill in text:
            found_skills.append(skill)

    return found_skills