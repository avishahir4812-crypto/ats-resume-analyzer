def detect_projects(text):

    project_keywords = [
        "project",
        "website",
        "application",
        "system",
        "e-commerce",
        "django",
        "portfolio"
    ]

    text = text.lower()

    found = []

    for keyword in project_keywords:
        if keyword in text:
            found.append(keyword)

    return found