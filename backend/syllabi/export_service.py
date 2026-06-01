"""PDF and DOCX export for generated syllabi."""
import io
from pathlib import Path

from django.conf import settings
from docx import Document
from docx.shared import Pt, Inches
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


def _section_title(text: str) -> str:
    return text.replace("&", "&amp;").replace("<", "&lt;")


def export_pdf(syllabus) -> Path:
    exports_dir = Path(settings.MEDIA_ROOT) / "exports"
    exports_dir.mkdir(parents=True, exist_ok=True)
    filename = f"syllabus_{syllabus.id}.pdf"
    path = exports_dir / filename

    content = syllabus.generated_content or {}
    doc = SimpleDocTemplate(str(path), pagesize=A4, rightMargin=2 * cm, leftMargin=2 * cm)
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("Title", parent=styles["Heading1"], fontSize=16, spaceAfter=12)
    elements = [
        Paragraph(f"<b>{_section_title(syllabus.course_name)}</b>", title_style),
        Paragraph(
            f"Мамандық: {syllabus.specialty} | Курс: {syllabus.course_year} | "
            f"Кредит: {syllabus.credits} | Семестр: {syllabus.semester}",
            styles["Normal"],
        ),
        Spacer(1, 0.4 * cm),
    ]

    def add_section(heading, items):
        elements.append(Paragraph(f"<b>{heading}</b>", styles["Heading2"]))
        if isinstance(items, list):
            for item in items:
                elements.append(Paragraph(f"• {_section_title(str(item))}", styles["Normal"]))
        elif isinstance(items, dict):
            for k, v in items.items():
                elements.append(Paragraph(f"<b>{k}:</b> {v}", styles["Normal"]))
        else:
            elements.append(Paragraph(_section_title(str(items)), styles["Normal"]))
        elements.append(Spacer(1, 0.2 * cm))

    add_section("Пән мақсаттары / Course Objectives", content.get("course_objectives", []))
    add_section("Оқу нәтижелері / Learning Outcomes", content.get("learning_outcomes", []))

    weeks = content.get("weekly_topics", [])
    if weeks:
        data = [["Апта", "Тақырып", "Сағат"]]
        for w in weeks:
            data.append([str(w.get("week", "")), w.get("title", ""), str(w.get("hours", ""))])
        table = Table(data, colWidths=[1.5 * cm, 13 * cm, 2 * cm])
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e40af")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ]))
        elements.append(Paragraph("<b>Апталық тақырыптар</b>", styles["Heading2"]))
        elements.append(table)
        elements.append(Spacer(1, 0.3 * cm))

    assessment = content.get("assessment_system", {})
    if assessment:
        add_section("Бағалау жүйесі", assessment)

    add_section("Тапсырмалар", content.get("assignments", []))
    add_section("Әдебиеттер", content.get("literature", []))
    add_section("Академиялық саясат", content.get("academic_policy", ""))

    doc.build(elements)
    return path


def export_docx(syllabus) -> Path:
    exports_dir = Path(settings.MEDIA_ROOT) / "exports"
    exports_dir.mkdir(parents=True, exist_ok=True)
    path = exports_dir / f"syllabus_{syllabus.id}.docx"

    content = syllabus.generated_content or {}
    doc = Document()
    doc.add_heading(syllabus.course_name, 0)
    doc.add_paragraph(
        f"Мамандық: {syllabus.specialty} | Курс: {syllabus.course_year} | "
        f"Кредит: {syllabus.credits} | Семестр: {syllabus.semester} | Тіл: {syllabus.get_language_display()}"
    )

    def add_list_section(title, items):
        doc.add_heading(title, level=1)
        if isinstance(items, list):
            for item in items:
                doc.add_paragraph(str(item), style="List Bullet")
        elif isinstance(items, dict):
            for k, v in items.items():
                doc.add_paragraph(f"{k}: {v}")
        else:
            doc.add_paragraph(str(items))

    add_list_section("Пән мақсаттары", content.get("course_objectives", []))
    add_list_section("Оқу нәтижелері", content.get("learning_outcomes", []))

    doc.add_heading("Апталық тақырыптар", level=1)
    table = doc.add_table(rows=1, cols=3)
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    hdr[0].text, hdr[1].text, hdr[2].text = "Апта", "Тақырып", "Сағат"
    for w in content.get("weekly_topics", []):
        row = table.add_row().cells
        row[0].text = str(w.get("week", ""))
        row[1].text = w.get("title", "")
        row[2].text = str(w.get("hours", ""))

    add_list_section("Бағалау жүйесі", content.get("assessment_system", {}))
    add_list_section("Тапсырмалар", content.get("assignments", []))
    add_list_section("Әдебиеттер", content.get("literature", []))
    doc.add_heading("Академиялық саясат", level=1)
    doc.add_paragraph(content.get("academic_policy", ""))

    doc.save(path)
    return path
