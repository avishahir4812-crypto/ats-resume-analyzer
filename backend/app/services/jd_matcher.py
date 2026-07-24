def match_jd(resume_skills, jd_skills):

    matched = []

    for skill in jd_skills:
        if skill.lower() in resume_skills:
            matched.append(skill)

    if len(jd_skills) == 0:
        return {
            "match_percentage": 0,
            "matched_skills": []
        }

    percentage = int(
        (len(matched) / len(jd_skills)) * 100
    )

    return {
        "match_percentage": percentage,
        "matched_skills": matched
    }