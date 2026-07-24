def detect_education(text):
    education_keywords = [
        "bca",
        "b.tech",
        "bachelor",
        "mca",
        "degree",
        "university",
        "college"
    ]

    text = text.lower()

    found = []

    for keyword in education_keywords:
        if keyword in text:
            found.append(keyword)

    return found