def generate_suggestions(
    skills,
    ats_score,
    missing_skills,
    education,
    experience,
    projects,
    jd_match
):

    suggestions = []

    # ATS Score
    if ats_score < 60:
        suggestions.append(
            "Improve your resume formatting to increase ATS compatibility."
        )

    elif ats_score < 80:
        suggestions.append(
            "Your resume is good, but adding stronger keywords can improve the ATS score."
        )

    else:
        suggestions.append(
            "Excellent ATS score. Keep your resume updated."
        )

    # Missing Skills
    if len(missing_skills) > 0:

        suggestions.append(
            "Add these missing skills: " +
            ", ".join(missing_skills)
        )

    # Education
    if len(education) == 0:

        suggestions.append(
            "Education details are missing."
        )

    # Experience
    if len(experience) == 0:

        suggestions.append(
            "Add internship or work experience."
        )

    # Projects
    if len(projects) < 2:

        suggestions.append(
            "Include more real-world technical projects."
        )

    # Skills
    if len(skills) < 10:

        suggestions.append(
            "Add more technical skills relevant to your domain."
        )

    # JD Match
    if jd_match["match_percentage"] < 70:

        suggestions.append(
            "Customize your resume according to the Job Description."
        )

    return suggestions