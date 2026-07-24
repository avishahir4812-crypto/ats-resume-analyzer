from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
import json

from app.database.database import get_db
from app.models.resume_report import ResumeReport
from app.models.analysis_result import AnalysisResult
from app.auth.auth_handler import get_current_user
from app.models.user import User
from app.services.pdf_report import generate_pdf_report

router = APIRouter()


@router.get("/download-report/{report_id}")
def download_report(
    report_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    report = db.query(ResumeReport).filter(
        ResumeReport.id == report_id,
        ResumeReport.user_id == current_user.id
    ).first()

    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    analysis = db.query(AnalysisResult).filter(
        AnalysisResult.report_id == report.id
    ).first()

    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis data not found")

    result = {
        "filename": report.filename,
        "ats_score": report.ats_score,
        "jd_match": {"match_percentage": report.jd_match},
        "skills": json.loads(analysis.skills),
        "missing_skills": json.loads(analysis.missing_skills),
        "education": json.loads(analysis.education),
        "experience": json.loads(analysis.experience),
        "projects": json.loads(analysis.projects),
        "suggestions": json.loads(analysis.suggestions),
    }

    pdf_path = generate_pdf_report(result, report_id)

    return FileResponse(
        pdf_path,
        media_type="application/pdf",
        filename=f"ATS_Report_{report_id}.pdf",
    )