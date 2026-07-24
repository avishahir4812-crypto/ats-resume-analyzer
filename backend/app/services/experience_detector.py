def detect_experience(text):

    experience_keywords = [
        "intern",
        "internship",
        "developer",
        "work experience",
        "software engineer",
        "python developer",
        "frontend developer",
        "backend developer",
        "full stack developer",
        "freelance"
    ]

    text = text.lower()

    found = []

    for keyword in experience_keywords:
        if keyword in text:
            found.append(keyword)

    return found