import json
from typing import Any, List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.auth.auth_handler import get_current_user
from app.database.database import get_db
from app.models.analysis_result import AnalysisResult
from app.models.resume_report import ResumeReport
from app.models.user import User

router = APIRouter(prefix="/history", tags=["History"])


class HistoryItem(BaseModel):
    report_id: int
    filename: str
    ats_score: Optional[float] = None
    jd_match: Optional[float] = None
    uploaded_at: Optional[Any] = None


class AnalysisResultPayload(BaseModel):
    skills: Optional[Any] = None
    education: Optional[Any] = None
    experience: Optional[Any] = None
    projects: Optional[Any] = None
    missing_skills: Optional[Any] = None
    suggestions: Optional[Any] = None


class HistoryDetailResponse(BaseModel):
    report: HistoryItem
    analysis_result: AnalysisResultPayload


@router.get("", response_model=List[HistoryItem])
async def get_user_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> List[HistoryItem]:
    reports = (
        db.query(ResumeReport)
        .filter(ResumeReport.user_id == current_user.id)
        .order_by(ResumeReport.uploaded_at.desc())
        .all()
    )

    return [
        HistoryItem(
            report_id=report.id,
            filename=report.filename,
            ats_score=report.ats_score,
            jd_match=report.jd_match,
            uploaded_at=report.uploaded_at,
        )
        for report in reports
    ]


@router.get("/{report_id}", response_model=HistoryDetailResponse)
async def get_history_detail(
    report_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> HistoryDetailResponse:
    report = (
        db.query(ResumeReport)
        .filter(ResumeReport.id == report_id, ResumeReport.user_id == current_user.id)
        .first()
    )

    if report is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report not found",
        )

    analysis_result = (
        db.query(AnalysisResult)
        .filter(AnalysisResult.report_id == report.id)
        .first()
    )

    def _decode_json(value: Optional[str]) -> Optional[Any]:
        if value is None:
            return None
        try:
            return json.loads(value)
        except (TypeError, ValueError):
            return value

    return HistoryDetailResponse(
        report=HistoryItem(
            report_id=report.id,
            filename=report.filename,
            ats_score=report.ats_score,
            jd_match=report.jd_match,
            uploaded_at=report.uploaded_at,
        ),
        analysis_result=AnalysisResultPayload(
            skills=_decode_json(analysis_result.skills) if analysis_result else None,
            education=_decode_json(analysis_result.education) if analysis_result else None,
            experience=_decode_json(analysis_result.experience) if analysis_result else None,
            projects=_decode_json(analysis_result.projects) if analysis_result else None,
            missing_skills=_decode_json(analysis_result.missing_skills) if analysis_result else None,
            suggestions=_decode_json(analysis_result.suggestions) if analysis_result else None,
        ),
    )
