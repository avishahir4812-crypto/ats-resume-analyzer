import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.services.pdf_report import generate_pdf_report


def test_generate_pdf_report_creates_file(tmp_path):
    sample_result = {
        'filename': 'resume.pdf',
        'ats_score': 91,
        'jd_match': {'match_percentage': 88, 'matched_skills': ['Python', 'FastAPI']},
        'skills': ['Python', 'FastAPI', 'React'],
        'missing_skills': ['Docker', 'AWS'],
        'education': ['B.Tech Computer Science'],
        'experience': ['2 years as Backend Engineer'],
        'projects': ['Built dashboard analytics'],
        'suggestions': ['Add cloud deployment experience', 'Highlight metrics'],
        'score_breakdown': {'ATS': 90, 'JD Match': 88, 'Skills': 95},
        'contact': {'email': 'user@example.com', 'phone': '1234567890'},
    }

    output_path = generate_pdf_report(sample_result)

    assert os.path.exists(output_path)
    assert output_path.endswith('.pdf')
