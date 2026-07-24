import json
import tempfile
from datetime import datetime

from fastapi import APIRouter, UploadFile, File, Form, Depends
from sqlalchemy.orm import Session

from app.services.skill_extractor import extract_skills
from app.services.ats_score import calculate_ats_score
from app.services.education_detector import detect_education
from app.services.experience_detector import detect_experience
from app.services.suggestion_engine import generate_suggestions
from app.services.jd_matcher import match_jd
from app.services.contact_detector import detect_contact
from app.services.project_detector import detect_projects
from app.services.missing_skills import get_missing_skills
from app.services.jd_extractor import extract_jd_skills
from app.auth.auth_handler import get_current_user
from app.database.database import get_db
from app.models.analysis_result import AnalysisResult
from app.models.resume_report import ResumeReport
from app.models.user import User

import fitz

router = APIRouter()


@router.post("/upload-resume")
async def upload_resume(
    file: UploadFile = File(...),
    job_description: str = Form(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    # Save uploaded PDF
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as temp_file:
        temp_file.write(await file.read())
        temp_path = temp_file.name

    # Extract text from PDF
    doc = fitz.open(temp_path)

    text = ""

    for page in doc:
        text += page.get_text()

    doc.close()

    # -----------------------------
    # Resume Analysis
    # -----------------------------
    skills = extract_skills(text)
    education = detect_education(text)
    experience = detect_experience(text)
    contact = detect_contact(text)
    projects = detect_projects(text)

    # -----------------------------
    # Job Description Analysis
    # -----------------------------
    jd_skills = extract_jd_skills(job_description)

    jd_result = match_jd(
        skills,
        jd_skills
    )

    # -----------------------------
    # ATS Score
    # -----------------------------
    ats_result = calculate_ats_score(
        skills,
        education,
        experience,
        projects,
        jd_result
    )

    ats_score = ats_result["overall_score"]

    # -----------------------------
    # Missing Skills
    # -----------------------------
    missing_skills = get_missing_skills(
        skills,
        jd_skills
    )

    # -----------------------------
    # AI Suggestions
    # -----------------------------
    suggestions = generate_suggestions(
        skills,
        ats_score,
        missing_skills,
        education,
        experience,
        projects,
        jd_result
    )

    # -----------------------------
    # Persist Analysis
    # -----------------------------
    report = ResumeReport(
        user_id=current_user.id,
        filename=file.filename,
        ats_score=ats_score,
        jd_match=jd_result["match_percentage"],
        uploaded_at=datetime.utcnow(),
    )
    db.add(report)
    db.flush()

    analysis_result = AnalysisResult(
        report_id=report.id,
        skills=json.dumps(skills),
        education=json.dumps(education),
        experience=json.dumps(experience),
        projects=json.dumps(projects),
        missing_skills=json.dumps(missing_skills),
        suggestions=json.dumps(suggestions),
    )
    db.add(analysis_result)
    db.commit()
    db.refresh(report)

    # -----------------------------
    # API Response
    # -----------------------------
    return {
         "report_id": report.id,
        "filename": file.filename,
        "skills": skills,
        "education": education,
        "experience": experience,
        "projects": projects,
        "contact": contact,

        "ats_score": ats_score,
        "score_breakdown": ats_result["breakdown"],

        "jd_match": jd_result,
        "jd_skills": jd_skills,

        "missing_skills": missing_skills,
        "suggestions": suggestions,

        "text": text[:2000]
    }