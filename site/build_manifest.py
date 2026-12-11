"""Build static portal manifest (site/data.js) from repository files."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_FILE = ROOT / "site" / "data.js"

DOC_ORDER = [
    ("notes", "Lecture Notes", "NOTES.md"),
    ("summary", "Class Summary", "SUMMARY.md"),
    ("cheatsheet", "Exam Cheatsheet", "EXAM_CHEATSHEET.md"),
    ("homework", "Homework & Problems", "HOMEWORK_ASSIGNMENTS.md"),
    ("explainer", "Video Explainer", "VIDEO_EXPLAINER.md"),
]

IMAGE_CAPTIONS = {
    "01_vector_combinations_geometric_span.png": {
        "title": "Vector Combinations Hierarchy",
        "caption": "Geometric comparison of Linear Span, Affine Line, and Convex Segment.",
    },
    "02_numpy_vs_python_benchmark.png": {
        "title": "NumPy SIMD vs Pure Python",
        "caption": "Performance benchmark comparing Python loops with vectorized NumPy operations.",
    },
    "03_cosine_similarity_document_space.png": {
        "title": "Cosine Similarity in Document Space",
        "caption": "Directional angular similarity vs Euclidean distance under document scaling.",
    },
    "04_orthogonal_projection_geometry.png": {
        "title": "Orthogonal Projection Geometry",
        "caption": "Decomposition x = p + r with r perpendicular to y and Pythagorean energy check.",
    },
    "05_hyperplane_decision_boundary.png": {
        "title": "Hyperplane Decision Boundary",
        "caption": "Linear classifier boundary w . x = b, normal vector, and signed margin distances.",
    },
}


def rel_url(path: Path) -> str:
    return path.relative_to(ROOT).as_posix()


def parse_folder_meta(name: str, prefix: str) -> tuple[int, str, str]:
    m = re.match(rf"^{prefix}\s+(\d+)\s*-\s*(.+?)\s*\(([^)]+)\)$", name)
    if m:
        return int(m.group(1)), m.group(2).strip(), m.group(3).strip()
    return 999, name, ""


def read_ipynb_summary(nb_path: Path) -> dict:
    raw = json.loads(nb_path.read_text(encoding="utf-8"))
    cells = []
    for cell in raw.get("cells", []):
        ctype = cell.get("cell_type", "code")
        src = "".join(cell.get("source", []))
        outputs = []
        for out in cell.get("outputs", []):
            otype = out.get("output_type", "")
            if otype == "stream":
                outputs.append({"type": "text", "text": "".join(out.get("text", []))})
            elif otype in ("execute_result", "display_data"):
                data = out.get("data", {})
                if "image/png" in data:
                    img = data["image/png"]
                    if isinstance(img, list):
                        img = "".join(img)
                    outputs.append({"type": "image/png", "data": img.strip()})
                elif "text/plain" in data:
                    txt = data["text/plain"]
                    if isinstance(txt, list):
                        txt = "".join(txt)
                    outputs.append({"type": "text", "text": txt})
            elif otype == "error":
                ename = out.get("ename", "Error")
                evalue = out.get("evalue", "")
                outputs.append({"type": "error", "text": f"{ename}: {evalue}"})
        cells.append({"cell_type": ctype, "source": src, "outputs": outputs})
    return {"cells": cells}


def parse_srt_text(srt_path: Path) -> str:
    lines = []
    for line in srt_path.read_text(encoding="utf-8", errors="replace").splitlines():
        s = line.strip()
        if not s or s.isdigit() or "-->" in s:
            continue
        lines.append(s)
    return " ".join(lines)


def slug_to_title(slug: str) -> str:
    if slug.startswith("lab2-ex"):
        body = re.sub(r"^lab2-", "", slug)
        m = re.match(r"^ex(\d+)-(.*)$", body)
        if m:
            ex_num = m.group(1)
            label = f"Exercise {ex_num[0]}.{ex_num[1]}" if len(ex_num) == 2 else f"Exercise {ex_num}"
            return f"{label}: {m.group(2).replace('-', ' ').title()}"
    body = re.sub(r"^la-", "", slug)
    m = re.match(r"^ex(\d+)-(.*)$", body)
    if m:
        ex_num = m.group(1)
        if len(ex_num) == 2 and ex_num[0] in {"0", "1", "2", "3", "4"}:
            label = f"Exercise {ex_num[0]}.{ex_num[1]}"
        else:
            label = f"Exercise {ex_num}"
        rest = m.group(2).replace("-", " ").title()
        return f"{label}: {rest}"
    return body.replace("-", " ").replace("neq", "!= ").replace("eq", "=").title()


def read_html_title(html_path: Path) -> str:
    txt = html_path.read_text(encoding="utf-8", errors="replace")
    m = re.search(r"<title>(.*?)</title>", txt, re.I | re.S)
    if m:
        return re.sub(r"\s+", " ", m.group(1)).strip()
    return html_path.stem.replace("_", " ").title()


def build_practice_set() -> dict | None:
    pdir = ROOT / "PRACTICE"
    if not pdir.is_dir():
        return None
    sol_dir = pdir / "solutions"
    img_dir = pdir / "images"
    md_files = sorted(
        p for p in pdir.iterdir()
        if p.is_file() and p.suffix == ".md" and re.match(r"^\d+\s*-", p.name)
    )
    questions = []
    group_counts = {"vectors": 0, "matrices": 0, "systems": 0, "subspaces": 0}
    for p in md_files:
        q = parse_assignment_question(p, sol_dir, img_dir)
        sol = q.get("solution") or {}
        grp = sol.get("group") or "vectors"
        q["group"] = grp
        if grp in group_counts:
            group_counts[grp] += 1
        questions.append(q)

    pdfs = sorted(pdir.glob("*.pdf"))
    pdf_rel = rel_url(pdfs[0]) if pdfs else ""
    solved_count = sum(1 for q in questions if q.get("solution"))

    return {
        "id": "practice-s1-s7",
        "title": "Practice Problems (Sessions 1–7)",
        "subtitle": "33 Multi-Select Mastery Problems · Vectors, Linear Maps, Elimination, RREF & Subspaces",
        "dirPath": "PRACTICE",
        "pdfPath": pdf_rel,
        "pdfName": pdfs[0].name if pdfs else "",
        "totalQuestions": len(questions),
        "solvedCount": solved_count,
        "groups": [
            {"id": "all", "label": f"All ({len(questions)})", "range": "Q1–Q33"},
            {"id": "vectors", "label": f"S1–2 Vectors ({group_counts['vectors']})", "range": "Q1–Q9"},
            {"id": "matrices", "label": f"S3–5 Matrices ({group_counts['matrices']})", "range": "Q10–Q19"},
            {"id": "systems", "label": f"S6 Systems ({group_counts['systems']})", "range": "Q20–Q25"},
            {"id": "subspaces", "label": f"S7 Subspaces ({group_counts['subspaces']})", "range": "Q26–Q33"},
        ],
        "questions": questions,
    }


def parse_assignment_question(md_path: Path, sol_dir: Path, img_dir: Path) -> dict:
    raw = md_path.read_text(encoding="utf-8")
    lines = raw.splitlines()
    title = md_path.stem
    m_num = re.match(r"^(\d+)\s*-\s*(.+)$", md_path.stem)
    qnum = m_num.group(1).zfill(2) if m_num else md_path.stem
    if m_num:
        title = m_num.group(2).strip()

    for line in lines:
        if line.startswith("# "):
            title = line[2:].strip()
            break

    def extract_meta(label: str) -> str:
        pat_same = re.compile(rf"(?:^|\n)\s*(?:-\s*)?\*\*{re.escape(label)}:\*\*[ \t]+([^\r\n]+)")
        m = pat_same.search(raw)
        if m:
            return m.group(1).strip()
        pat = re.compile(rf"\*\*{re.escape(label)}:\*\*\s*\r?\n([^\r\n]+)")
        m = pat.search(raw)
        return m.group(1).strip() if m else ""

    session = extract_meta("Session")
    qnum_meta = extract_meta("Question Number")
    if qnum_meta:
        qnum = qnum_meta.zfill(2) if qnum_meta.isdigit() else qnum_meta
    qtype = extract_meta("Question Type")
    export_date = extract_meta("Export Date")

    prob_match = re.search(r"## Problem Statement\s*\r?\n([\s\S]*?)(?=\r?\n## Options|\Z)", raw)
    prob_raw = prob_match.group(1).strip() if prob_match else ""
    answer_type = ""
    prob_lines = []
    for ln in prob_raw.splitlines():
        if ln.strip().startswith("Answer Type:"):
            answer_type = ln.strip().split("Answer Type:", 1)[1].strip()
        else:
            prob_lines.append(ln)
    problem_statement = "\n".join(prob_lines).strip()
    if not answer_type:
        answer_type = extract_meta("Answer Type")

    options = []
    opts_match = re.search(r"## Options\s*\r?\n([\s\S]*)$", raw)
    if opts_match:
        for ln in opts_match.group(1).splitlines():
            om = re.match(r"^\s*-\s*(?:\[[ xX]?\]\s*)?\*\*\(?([A-Z])\)?\*\*\s*(.+)$", ln)
            if om:
                options.append({"id": om.group(1), "text": om.group(2).strip()})

    sol_path = sol_dir / f"{qnum}.json"
    sol = json.loads(sol_path.read_text(encoding="utf-8")) if sol_path.is_file() else None

    images = []
    seen_paths = set()
    if sol and isinstance(sol.get("images"), list):
        for img in sol["images"]:
            src = img.get("path") or img.get("src") or ""
            if src and src not in seen_paths:
                seen_paths.add(src)
                images.append(
                    {
                        "title": img.get("title", f"Question {qnum} Visual"),
                        "caption": img.get("caption", ""),
                        "role": img.get("role", "Reference Image"),
                        "exp": img.get("exp"),
                        "path": src,
                    }
                )

    scan_dirs = [img_dir, md_path.parent / "SELF MADE"]
    img_exts = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"}
    prefix_re = re.compile(rf"^(?:q?{re.escape(qnum)}|q{int(qnum) if qnum.isdigit() else qnum})(?:[\s_-]|$)", re.I)
    for sdir in scan_dirs:
        if sdir.is_dir():
            for p in sorted(sdir.iterdir()):
                if p.is_file() and p.suffix.lower() in img_exts and prefix_re.match(p.stem):
                    rpath = rel_url(p)
                    if rpath not in seen_paths:
                        seen_paths.add(rpath)
                        images.append(
                            {
                                "title": p.stem.replace("_", " ").replace("-", " ").strip(),
                                "caption": f"Attached visual for Question {qnum}",
                                "role": "Self-Made Visual" if sdir.name == "SELF MADE" else "Attached Image",
                                "path": rpath,
                            }
                        )

    return {
        "number": qnum,
        "title": title,
        "session": session,
        "questionType": qtype or "Multiple Correct MCQ",
        "answerType": answer_type or "Select ALL that apply.",
        "exportDate": export_date,
        "mdPath": rel_url(md_path),
        "problemStatement": problem_statement,
        "options": options,
        "rawMarkdown": raw,
        "images": images,
        "solved": sol is not None,
        "solution": sol,
    }


def build_class_assignment(class_dir: Path, num: int, title: str, date_str: str) -> dict | None:
    adir = class_dir / "ASSIGNMENT"
    if not adir.is_dir():
        return None
    md_files = sorted(adir.glob("*.md"))
    if not md_files:
        return None
    sol_dir = adir / "solutions"
    img_dir = adir / "images"
    questions = [parse_assignment_question(p, sol_dir, img_dir) for p in md_files]
    solved_count = sum(1 for q in questions if q["solved"])
    return {
        "id": f"class-{num}-assignment",
        "classId": f"class-{num}",
        "classNumber": num,
        "classTitle": title,
        "date": date_str,
        "folderPath": rel_url(adir),
        "totalQuestions": len(questions),
        "solvedCount": solved_count,
        "questions": questions,
    }


def build_classes() -> list[dict]:
    dirs = [d for d in ROOT.iterdir() if d.is_dir() and d.name.startswith("Class ")]
    items = []
    for d in dirs:
        num, title, date_str = parse_folder_meta(d.name, "Class")
        pdfs = [
            {"name": p.name, "path": rel_url(p), "sizeBytes": p.stat().st_size}
            for p in sorted(d.glob("*.pdf"))
        ]
        html_demos = [
            {
                "id": f"class-{num}-{p.stem}",
                "classNumber": num,
                "name": p.name,
                "title": read_html_title(p),
                "path": rel_url(p),
                "sizeBytes": p.stat().st_size,
            }
            for p in sorted(d.glob("*.html"))
        ]
        docs = []
        for key, label, fname in DOC_ORDER:
            fp = d / fname
            if fp.is_file():
                docs.append(
                    {
                        "key": key,
                        "label": label,
                        "filename": fname,
                        "path": rel_url(fp),
                        "content": fp.read_text(encoding="utf-8"),
                    }
                )
        mp4s = sorted(d.glob("*.mp4"))
        summary_video = (
            {
                "filename": mp4s[0].name,
                "path": rel_url(mp4s[0]),
                "sizeBytes": mp4s[0].stat().st_size,
            }
            if mp4s
            else None
        )
        assignment = build_class_assignment(d, num, title, date_str)
        has_content = bool(pdfs or html_demos or docs or summary_video or assignment)
        items.append(
            {
                "id": f"class-{num}",
                "number": num,
                "title": title,
                "date": date_str,
                "folder": d.name,
                "folderPath": rel_url(d),
                "status": "available" if has_content else "upcoming",
                "pdfs": pdfs,
                "htmlDemos": html_demos,
                "docs": docs,
                "summaryVideo": summary_video,
                "assignment": assignment,
            }
        )
    return sorted(items, key=lambda x: x["number"])


def build_labs() -> list[dict]:
    dirs = [d for d in ROOT.iterdir() if d.is_dir() and d.name.startswith("LAB ")]
    items = []
    for d in dirs:
        num, title, date_str = parse_folder_meta(d.name, "LAB")
        pdfs = [
            {"name": p.name, "path": rel_url(p), "sizeBytes": p.stat().st_size}
            for p in sorted(d.glob("*.pdf"))
        ]
        nbs = []
        for nb in sorted(d.glob("*.ipynb")):
            nbs.append(
                {
                    "name": nb.name,
                    "path": rel_url(nb),
                    "sizeBytes": nb.stat().st_size,
                    "notebook": read_ipynb_summary(nb),
                }
            )
        has_content = bool(pdfs or nbs)
        items.append(
            {
                "id": f"lab-{num}",
                "number": num,
                "title": title,
                "date": date_str,
                "folder": d.name,
                "folderPath": rel_url(d),
                "status": "available" if has_content else "upcoming",
                "pdfs": pdfs,
                "notebooks": nbs,
            }
        )
    return sorted(items, key=lambda x: x["number"])


def build_assignments() -> list[dict]:
    adir = ROOT / "ASSIGNMENTS"
    if not adir.is_dir():
        return []
    out = []
    for p in sorted(adir.rglob("*")):
        if p.is_file() and p.name != ".gitkeep":
            item = {
                "name": p.name,
                "path": rel_url(p),
                "folder": p.parent.name,
                "isGraded": "graded" in p.relative_to(adir).parts,
                "sizeBytes": p.stat().st_size,
            }
            if p.suffix == ".ipynb":
                item["notebook"] = read_ipynb_summary(p)
            out.append(item)
    return out


def build_notebooks() -> list[dict]:
    ndir = ROOT / "notebooks"
    if not ndir.is_dir():
        return []
    out = []
    for p in sorted(ndir.glob("*.ipynb")):
        nb = read_ipynb_summary(p)
        title = p.stem.replace("_", " ")
        if nb["cells"] and nb["cells"][0]["cell_type"] == "markdown":
            first_line = nb["cells"][0]["source"].splitlines()[0].lstrip("# ").strip()
            if first_line:
                title = first_line
        out.append(
            {
                "id": p.stem,
                "title": title,
                "filename": p.name,
                "path": rel_url(p),
                "sizeBytes": p.stat().st_size,
                "notebook": nb,
            }
        )
    return out


def build_programs() -> list[dict]:
    pdir = ROOT / "programs"
    if not pdir.is_dir():
        return []
    out = []
    for d in sorted(pdir.iterdir()):
        if not d.is_dir():
            continue
        py_files = sorted(d.glob("*.py"))
        py_path = py_files[0] if py_files else None
        readme = d / "README.md"
        flow = d / "execution_flow.png"
        out.append(
            {
                "id": d.name,
                "slug": d.name,
                "title": d.name.replace("_", " ").title(),
                "pyFilename": py_path.name if py_path else None,
                "pyPath": rel_url(py_path) if py_path else None,
                "readmePath": rel_url(readme) if readme.is_file() else None,
                "flowImagePath": rel_url(flow) if flow.is_file() else None,
                "readmeContent": readme.read_text(encoding="utf-8") if readme.is_file() else "",
                "codeContent": py_path.read_text(encoding="utf-8") if py_path else "",
            }
        )
    return out


def build_python_suite() -> dict:
    pdir = ROOT / "python"
    scripts = []
    for p in sorted(pdir.glob("*.py")):
        scripts.append(
            {
                "filename": p.name,
                "path": rel_url(p),
                "sizeBytes": p.stat().st_size,
                "content": p.read_text(encoding="utf-8"),
            }
        )
    readme = pdir / "README.md"
    return {
        "scripts": scripts,
        "readmePath": rel_url(readme) if readme.is_file() else None,
        "readmeContent": readme.read_text(encoding="utf-8") if readme.is_file() else "",
    }


def build_gallery() -> dict:
    analytical = []
    idir = ROOT / "images"
    if idir.is_dir():
        for p in sorted(idir.glob("*.png")):
            meta = IMAGE_CAPTIONS.get(p.name, {})
            analytical.append(
                {
                    "filename": p.name,
                    "path": rel_url(p),
                    "title": meta.get("title", p.stem.replace("_", " ").title()),
                    "caption": meta.get("caption", ""),
                    "sizeBytes": p.stat().st_size,
                }
            )
    frames = []
    fdir = ROOT / "frames"
    if fdir.is_dir():
        for p in sorted(fdir.glob("*.png")):
            frames.append(
                {
                    "filename": p.name,
                    "path": rel_url(p),
                    "title": p.stem,
                    "sizeBytes": p.stat().st_size,
                }
            )
    nn_img = ROOT / "vector" / "neural networks.png"
    vector_diagram = (
        {
            "filename": nn_img.name,
            "path": rel_url(nn_img),
            "title": "Neural Network Layer Architecture",
            "sizeBytes": nn_img.stat().st_size,
        }
        if nn_img.is_file()
        else None
    )
    return {"analytical": analytical, "frames": frames, "vectorDiagram": vector_diagram}


def build_vector_scratch() -> list[dict]:
    vdir = ROOT / "vector"
    if not vdir.is_dir():
        return []
    return [
        {
            "filename": p.name,
            "path": rel_url(p),
            "sizeBytes": p.stat().st_size,
            "content": p.read_text(encoding="utf-8", errors="replace"),
        }
        for p in sorted(vdir.glob("*.py"))
    ]


def build_videos() -> list[dict]:
    vdir = ROOT / "videos"
    if not vdir.is_dir():
        return []
    out = []
    for d in sorted(vdir.iterdir()):
        if not d.is_dir():
            continue
        rep_path = d / "report.json"
        rep = json.loads(rep_path.read_text(encoding="utf-8")) if rep_path.is_file() else {}
        chapters_path = d / "video.chapters.txt"
        chapters = []
        if chapters_path.is_file():
            for line in chapters_path.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if not line:
                    continue
                parts = line.split(None, 1)
                if len(parts) == 2:
                    chapters.append({"time": parts[0], "title": parts[1]})
                else:
                    chapters.append({"time": "", "title": line})
        stills_dir = d / "stills"
        stills = (
            [
                {"name": p.name, "path": rel_url(p)}
                for p in sorted(stills_dir.glob("*.png"))
            ]
            if stills_dir.is_dir()
            else []
        )
        srt_path = d / "video.srt"
        vtt_path = d / "video.vtt"
        transcript = rep.get("speech", {}).get("transcript", "")
        if not transcript and srt_path.is_file():
            transcript = parse_srt_text(srt_path)
        video_meta = rep.get("video", {})
        res = (
            f"{video_meta['width']}x{video_meta['height']}"
            if "width" in video_meta and "height" in video_meta
            else ""
        )
        cover = d / "video.cover.jpg"
        sheet = d / "sheet.jpg"
        mp4 = d / "video.mp4"
        web_mp4 = d / "video_web.mp4"
        if d.name.startswith("la-ex"):
            cat = "Lab 1 Exercises"
        elif d.name.startswith("lab2-ex"):
            cat = "Lab 2 Exercises"
        else:
            cat = "Core Matrix Concepts"
        out.append(
            {
                "slug": d.name,
                "title": slug_to_title(d.name),
                "category": cat,
                "durationSec": rep.get("duration"),
                "resolution": res,
                "videoPath": rel_url(web_mp4) if web_mp4.is_file() else (rel_url(mp4) if mp4.is_file() else f"videos/{d.name}/video_web.mp4"),
                "localVideoPath": rel_url(mp4) if mp4.is_file() else None,
                "coverPath": rel_url(cover) if cover.is_file() else None,
                "sheetPath": rel_url(sheet) if sheet.is_file() else None,
                "stills": stills,
                "chapters": chapters,
                "transcript": transcript,
                "srtPath": rel_url(srt_path) if srt_path.is_file() else None,
                "vttPath": rel_url(vtt_path) if vtt_path.is_file() else None,
                "reportPath": rel_url(rep_path) if rep_path.is_file() else None,
            }
        )
    return out


def main() -> None:
    classes = build_classes()
    animations = [demo for cls in classes for demo in cls.get("htmlDemos", [])]
    root_anim = ROOT / "vector_animations.html"
    if root_anim.is_file():
        animations.append(
            {
                "id": "root-vector-animations",
                "classNumber": 1,
                "name": root_anim.name,
                "title": read_html_title(root_anim),
                "path": rel_url(root_anim),
                "sizeBytes": root_anim.stat().st_size,
            }
        )

    class_assignments = [cls["assignment"] for cls in classes if cls.get("assignment")]

    payload = {
        "repo": {
            "name": "MATHS-DATA-SCIENCE",
            "githubUrl": "https://github.com/Yahoshuva138/MATHS-DATA-SCIENCE",
            "pagesUrl": "https://yahoshuva138.github.io/MATHS-DATA-SCIENCE/",
            "title": "Mathematics for Data Science — Term 2",
            "subtitle": "B.Tech AIML · Year 1, Term 2 · Scaler School of Technology",
        },
        "animations": animations,
        "classes": classes,
        "classAssignments": class_assignments,
        "practiceSet": build_practice_set(),
        "labs": build_labs(),
        "assignments": build_assignments(),
        "notebooks": build_notebooks(),
        "programs": build_programs(),
        "pythonSuite": build_python_suite(),
        "gallery": build_gallery(),
        "vectorScratch": build_vector_scratch(),
        "videos": build_videos(),
    }
    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.write_text(
        "window.COURSE_DATA = " + json.dumps(payload, ensure_ascii=False) + ";\n",
        encoding="utf-8",
    )
    print(
        f"Generated {OUT_FILE.relative_to(ROOT)} "
        f"({OUT_FILE.stat().st_size / 1024:.1f} KB) | "
        f"classes={len(payload['classes'])}, labs={len(payload['labs'])}, "
        f"notebooks={len(payload['notebooks'])}, programs={len(payload['programs'])}, "
        f"videos={len(payload['videos'])}"
    )


if __name__ == "__main__":
    main()
