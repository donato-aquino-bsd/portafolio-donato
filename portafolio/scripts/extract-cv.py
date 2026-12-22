"""Regenerate the accessible text view after replacing either public CV. Requires PyMuPDF."""
import hashlib
import json
from pathlib import Path

import pymupdf

root = Path(__file__).resolve().parents[1]
result = {}
for lang, suffix in (("es", ""), ("en", "_EN")):
    pdf = root / "public" / "cv" / f"CV_2027_Donato_Aquino_Barrios{suffix}.pdf"
    blocks = []
    with pymupdf.open(pdf) as doc:
        for page in doc:
            for block in page.get_text("dict")["blocks"]:
                if "lines" not in block:
                    continue
                lines = block["lines"]
                first = lines[0]["spans"][0]
                text = " ".join("".join(s["text"] for s in line["spans"]).strip() for line in lines)
                # Omit repeated page furniture. Keep the headline and remote preference once.
                if first["size"] < 8.9 or text.startswith("portafolio.") or not text:
                    continue
                if page.number and text in [b["text"] for b in blocks[:2]]:
                    continue
                kind = "heading" if text.isupper() else "title" if "Bold" in first["font"] else "paragraph"
                blocks.append({"kind": kind, "text": text})
    assert len(blocks)>45 and any("Xalapa" in b["text"] for b in blocks)
    result[lang]={"sha256":hashlib.sha256(pdf.read_bytes()).hexdigest(),"blocks":blocks}

(root/"src/app/cv/resumes.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
