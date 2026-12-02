#!/usr/bin/env python3
"""Build the downloadable resume from the portfolio's TypeScript records.

Run from any directory with Node/project dependencies installed:
    uv run --with reportlab python scripts/generate-resume.py
"""

from pathlib import Path
from xml.sax.saxutils import escape
import json
import subprocess

from reportlab.lib import colors
from reportlab.lib.enums import TA_RIGHT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    HRFlowable,
    KeepTogether,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public/resume/bowen-zhu-resume.pdf"

# Load the same static records the app uses instead of maintaining a second CV.
LOAD_RECORDS = r"""
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const cache = new Map();
function load(name) {
  if (!/^[a-z]+$/.test(name)) throw new Error('Unexpected resume data module');
  if (cache.has(name)) return cache.get(name);
  const file = path.join(process.cwd(), 'src/data', name + '.ts');
  const output = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
  }).outputText;
  const exports = {};
  vm.runInNewContext(output, {
    exports,
    require: (request) => {
      if (!request.startsWith('@/data/')) throw new Error('Unexpected resume import');
      return load(request.slice('@/data/'.length));
    }
  }, { filename: file });
  cache.set(name, exports);
  return exports;
}
process.stdout.write(JSON.stringify({
  resume: load('resume').resumeRecord,
  details: {
    Stripe: load('stripe').stripeExperience,
    HeyGen: load('heygen').heygenExperience
  }
}));
"""


def source_data():
    result = subprocess.run(
        ["node", "-e", LOAD_RECORDS], cwd=ROOT, text=True, check=True, capture_output=True
    )
    return json.loads(result.stdout)


INK = colors.HexColor("#17212C")
MUTED = colors.HexColor("#586470")
RULE = colors.HexColor("#D8DEE4")
PAGE_WIDTH, PAGE_HEIGHT = letter
MARGIN = 46
WIDTH = PAGE_WIDTH - MARGIN * 2 - 12  # ReportLab's frame has 6pt side padding.
FONT, BOLD_FONT = "Helvetica", "Helvetica-Bold"
for regular, bold in [
    ("/System/Library/Fonts/Supplemental/Arial.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"),
    ("/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf", "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf"),
]:
    if Path(regular).is_file() and Path(bold).is_file():
        FONT, BOLD_FONT = "ResumeSans", "ResumeSans-Bold"
        pdfmetrics.registerFont(TTFont(FONT, regular))
        pdfmetrics.registerFont(TTFont(BOLD_FONT, bold))
        pdfmetrics.registerFontFamily(FONT, normal=FONT, bold=BOLD_FONT)
        break

STYLES = {
    "name": ParagraphStyle("name", fontName=BOLD_FONT, fontSize=29, leading=33, textColor=INK),
    "headline": ParagraphStyle("headline", fontName=FONT, fontSize=11, leading=15, textColor=MUTED),
    "contact": ParagraphStyle("contact", fontName=FONT, fontSize=9, leading=13, textColor=MUTED),
    "section": ParagraphStyle("section", fontName=BOLD_FONT, fontSize=9.3, leading=12, textColor=INK),
    "company": ParagraphStyle("company", fontName=BOLD_FONT, fontSize=11.5, leading=15, textColor=INK),
    "date": ParagraphStyle("date", fontName=FONT, fontSize=9.3, leading=15, textColor=MUTED, alignment=TA_RIGHT),
    "role": ParagraphStyle("role", fontName=FONT, fontSize=10.2, leading=14, textColor=INK),
    "location": ParagraphStyle("location", fontName=FONT, fontSize=9.3, leading=14, textColor=MUTED, alignment=TA_RIGHT),
    "body": ParagraphStyle("body", fontName=FONT, fontSize=9.8, leading=14, textColor=MUTED),
    "bullet": ParagraphStyle("bullet", fontName=FONT, fontSize=9.8, leading=14, textColor=MUTED, leftIndent=10, bulletIndent=0),
}


def text(value):
    return escape(str(value).replace("\u2011", "-").replace("\u2013", "-").replace("\u2014", "-"))


def paragraph(value, style="body"):
    return Paragraph(text(value), STYLES[style])


def link(label, target):
    return f'<link href="{escape(target, {chr(34): "&quot;"})}" color="#374C62">{text(label)}</link>'


def paired(left, right, left_style="company", right_style="date"):
    row = Table(
        [[paragraph(left, left_style), paragraph(right, right_style)]],
        colWidths=[WIDTH * 0.70, WIDTH * 0.30],
    )
    row.setStyle(TableStyle([
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    return row


def section(title):
    return [
        Spacer(1, 15),
        paragraph(title.upper(), "section"),
        Spacer(1, 4),
        HRFlowable(width="100%", thickness=0.55, color=RULE),
        Spacer(1, 8),
    ]


def main():
    data = source_data()
    resume = data["resume"]
    story = [
        paragraph(resume["name"], "name"),
        Spacer(1, 3),
        paragraph(resume["role"], "headline"),
        Spacer(1, 9),
        Paragraph(" &nbsp; / &nbsp; ".join([
            text(resume["location"]),
            link(resume["email"], "mailto:" + resume["email"]),
            link(resume["phone"], "tel:+" + "".join(c for c in "1" + resume["phone"] if c.isdigit())),
        ]), STYLES["contact"]),
        Paragraph(" &nbsp; / &nbsp; ".join([
            link(resume[key], "https://" + resume[key])
            for key in ["website", "github", "linkedin"]
        ]), STYLES["contact"]),
    ]

    story += section("Education")
    for education in resume["education"]:
        story += [
            paired(education["school"], education["date"]),
            paragraph(education["degree"], "role"),
            paragraph(education["honours"]),
        ]

    story += section("Experience")
    for index, experience in enumerate(resume["experience"]):
        if index:
            story.append(Spacer(1, 10))
        entry = [
            paired(experience["company"], experience["date"]),
            paired(experience["role"], experience["location"], "role", "location"),
        ]
        details = data["details"].get(experience["company"], {})
        if details.get("summary"):
            entry.append(paragraph(details["summary"]))
        for bullet in details.get("bullets", []):
            entry.append(Paragraph(text(bullet), STYLES["bullet"], bulletText="\u2022"))
        story.append(KeepTogether(entry))

    story += section("Projects")
    for project in resume["projects"]:
        story.append(Paragraph(
            f'<b>{text(project["title"])}</b> &nbsp; | &nbsp; {text(project["context"])}',
            STYLES["role"],
        ))

    story += section("Skills")
    for skill in resume["skills"]:
        story.append(Paragraph(
            f'<b>{text(skill["title"])}</b> &nbsp; {text(", ".join(skill["items"]))}',
            STYLES["body"],
        ))

    story += section("Awards")
    story.append(paragraph(resume["awards"]))

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    doc = SimpleDocTemplate(
        str(OUTPUT), pagesize=letter, rightMargin=MARGIN, leftMargin=MARGIN,
        topMargin=36, bottomMargin=36, title=f'{resume["name"]} - Resume',
        author=resume["name"], subject=resume["role"],
        invariant=True,
    )
    doc.build(story)
    print(OUTPUT)


if __name__ == "__main__":
    main()
