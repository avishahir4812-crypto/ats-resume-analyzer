import re

KNOWN_SKILLS = [
    "python",
    "java",
    "javascript",
    "react",
    "node",
    "nodejs",
    "express",
    "fastapi",
    "django",
    "flask",
    "sql",
    "mysql",
    "postgresql",
    "mongodb",
    "git",
    "github",
    "docker",
    "aws",
    "azure",
    "html",
    "css",
    "bootstrap",
    "tailwind",
    "c",
    "c++",
    "machine learning",
    "ai",
    "nlp",
]

def extract_jd_skills(job_description: str):

    job_description = job_description.lower()

    found = []

    for skill in KNOWN_SKILLS:

        if re.search(r"\b" + re.escape(skill) + r"\b", job_description):

            found.append(skill)

    return list(set(found))