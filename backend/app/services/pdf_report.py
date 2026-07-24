from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
import os
import tempfile


def generate_pdf_report(result, report_id):

    # Temporary PDF Path
    pdf_path = os.path.join(
        tempfile.gettempdir(),
        f"ATS_Report_{report_id}.pdf"
    )

    doc = SimpleDocTemplate(pdf_path)

    styles = getSampleStyleSheet()

    story = []

    # ----------------------------
    # Title
    # ----------------------------

    story.append(
        Paragraph("<b>ATS Resume Analysis Report</b>", styles["Title"])
    )

    story.append(Spacer(1, 20))

    # ----------------------------
    # Resume Name
    # ----------------------------

    story.append(
        Paragraph(
            f"<b>Resume :</b> {result.get('filename','')}",
            styles["Normal"]
        )
    )

    story.append(Spacer(1, 12))

    # ----------------------------
    # ATS Score
    # ----------------------------

    story.append(
        Paragraph(
            f"<b>ATS Score :</b> {result.get('ats_score',0)}%",
            styles["Heading2"]
        )
    )

    story.append(Spacer(1, 12))

    # ----------------------------
    # JD Match
    # ----------------------------

    jd = result.get("jd_match", {})

    story.append(
        Paragraph(
            f"<b>JD Match :</b> {jd.get('match_percentage',0)}%",
            styles["Heading2"]
        )
    )

    story.append(Spacer(1, 12))

    # ----------------------------
    # Skills
    # ----------------------------

    story.append(
        Paragraph("<b>Skills Found</b>", styles["Heading2"])
    )

    for skill in result.get("skills", []):
        story.append(
            Paragraph(f"• {skill}", styles["Normal"])
        )

    story.append(Spacer(1, 12))

    # ----------------------------
    # Missing Skills
    # ----------------------------

    story.append(
        Paragraph("<b>Missing Skills</b>", styles["Heading2"])
    )

    for skill in result.get("missing_skills", []):
        story.append(
            Paragraph(f"• {skill}", styles["Normal"])
        )

    story.append(Spacer(1, 12))

    # ----------------------------
    # Education
    # ----------------------------

    story.append(
        Paragraph("<b>Education</b>", styles["Heading2"])
    )

    for item in result.get("education", []):
        story.append(
            Paragraph(f"• {item}", styles["Normal"])
        )

    story.append(Spacer(1, 12))

    # ----------------------------
    # Experience
    # ----------------------------

    story.append(
        Paragraph("<b>Experience</b>", styles["Heading2"])
    )

    for item in result.get("experience", []):
        story.append(
            Paragraph(f"• {item}", styles["Normal"])
        )

    story.append(Spacer(1, 12))

    # ----------------------------
    # Projects
    # ----------------------------

    story.append(
        Paragraph("<b>Projects</b>", styles["Heading2"])
    )

    for item in result.get("projects", []):
        story.append(
            Paragraph(f"• {item}", styles["Normal"])
        )

    story.append(Spacer(1, 12))

    # ----------------------------
    # AI Suggestions
    # ----------------------------

    story.append(
        Paragraph("<b>AI Suggestions</b>", styles["Heading2"])
    )

    for item in result.get("suggestions", []):
        story.append(
            Paragraph(f"• {item}", styles["Normal"])
        )

    doc.build(story)

    return pdf_path