def calculate_ats_score(
    skills,
    education,
    experience,
    projects,
    jd_match
):
    # -----------------------------
    # Skills (30 Marks)
    # -----------------------------
    skill_count = len(skills)

    if skill_count >= 18:
        skills_score = 28
    elif skill_count >= 15:
        skills_score = 26
    elif skill_count >= 12:
        skills_score = 23
    elif skill_count >= 9:
        skills_score = 20
    elif skill_count >= 6:
        skills_score = 16
    elif skill_count >= 3:
        skills_score = 11
    else:
        skills_score = 6

    # -----------------------------
    # Education (10 Marks)
    # -----------------------------
    education_count = len(education)

    if education_count >= 2:
        education_score = 9
    elif education_count == 1:
        education_score = 7
    else:
        education_score = 3

    # -----------------------------
    # Experience (25 Marks)
    # -----------------------------
    experience_count = len(experience)

    if experience_count >= 3:
        experience_score = 22
    elif experience_count == 2:
        experience_score = 18
    elif experience_count == 1:
        experience_score = 12
    else:
        experience_score = 5

    # -----------------------------
    # Projects (20 Marks)
    # -----------------------------
    project_count = len(projects)

    if project_count >= 4:
        project_score = 18
    elif project_count >= 3:
        project_score = 16
    elif project_count == 2:
        project_score = 13
    elif project_count == 1:
        project_score = 9
    else:
        project_score = 4

    # -----------------------------
    # JD Match (15 Marks)
    # -----------------------------
    jd_percentage = jd_match.get("match_percentage", 0)

    jd_score = round((jd_percentage / 100) * 15)

    if jd_score > 14:
        jd_score = 14

    # -----------------------------
    # Final Score
    # -----------------------------
    overall_score = (
        skills_score
        + education_score
        + experience_score
        + project_score
        + jd_score
    )

    if overall_score > 95:
        overall_score = 95

    return {
        "overall_score": overall_score,
        "breakdown": {
            "skills": skills_score,
            "education": education_score,
            "experience": experience_score,
            "projects": project_score,
            "jd_match": jd_score
        }
    }