"""
Downloads INEC's final list of 2027 governorship candidates (one PDF per state)
and writes scripts/data/inec-governorship-2027.json.

Run: pip install pdfplumber && python scripts/inec_governorship_2027.py
"""
import io
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

import pdfplumber

URL = "https://www.inecnigeria.org/documents/FINAL LIST - {state} STATE GOVERNORSHIP.pdf"
OUT = Path(__file__).parent / "data" / "inec-governorship-2027.json"

# States on the 2027 general-election cycle. Kogi, Imo and Bayelsa vote in
# November 2027; Anambra, Edo, Ondo, Ekiti and Osun are off-cycle.
STATES = [
    "Abia", "Adamawa", "Akwa Ibom", "Bauchi", "Benue", "Borno", "Cross River",
    "Delta", "Ebonyi", "Enugu", "Gombe", "Jigawa", "Kaduna", "Kano", "Katsina",
    "Kebbi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Oyo", "Plateau",
    "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara",
]

NAME_COL, PARTY_COL, AGE_COL, GENDER_COL = 3, 4, 6, 7


def fetch(state: str) -> bytes:
    url = urllib.parse.quote(URL.format(state=state.upper()), safe=":/")
    for attempt in range(5):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            return urllib.request.urlopen(req, timeout=60).read()
        except Exception:
            time.sleep(3 * 2**attempt)
    raise RuntimeError(f"could not download {url}")


def text_in(page, bbox) -> str:
    """Text inside bbox, ignoring the giant 'INEC' watermark glyphs."""
    words = (
        page.filter(lambda o: o.get("object_type") != "char" or o.get("size", 0) < 30)
        .within_bbox(bbox)
        .extract_words()
    )
    return " ".join(w["text"] for w in words)


def split_cell(page, bbox):
    """Splits a merged governor/deputy cell at its internal horizontal rule."""
    x0, top, x1, bottom = bbox
    rules = [
        e["top"] for e in page.edges
        if e["orientation"] == "h" and top + 2 < e["top"] < bottom - 2 and e["x0"] < x1 and e["x1"] > x0
    ]
    mid = min(rules, key=lambda y: abs(y - (top + bottom) / 2)) if rules else (top + bottom) / 2
    return text_in(page, (x0, top, x1, mid)), text_in(page, (x0, mid, x1, bottom))


def clean_name(raw: str) -> str:
    name = re.sub(r"\s+", " ", raw.replace('"', "'")).strip()
    return "".join(part.capitalize() if part.isupper() else part for part in re.split(r"( |-)", name))


def parse(state: str, pdf_bytes: bytes):
    tickets = []
    with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
        for page in pdf.pages:
            for table in page.find_tables():
                for row in table.rows:
                    cells = row.cells
                    if len(cells) <= GENDER_COL or any(c is None for c in cells[:GENDER_COL + 1]):
                        continue
                    sn = text_in(page, cells[0]).strip()
                    if not sn.isdigit():
                        continue
                    party = text_in(page, cells[PARTY_COL]).split()
                    gov, dep = split_cell(page, cells[NAME_COL])
                    ages = re.findall(r"\d+", text_in(page, cells[AGE_COL]))
                    genders = re.findall(r"\b[MF]\b", text_in(page, cells[GENDER_COL]))
                    if not party or not gov:
                        continue
                    tickets.append({
                        "party": party[0],
                        "candidate": {"name": clean_name(gov), "age": int(ages[0]) if ages else None,
                                      "gender": genders[0] if genders else None},
                        "runningMate": {"name": clean_name(dep), "age": int(ages[1]) if len(ages) > 1 else None,
                                        "gender": genders[1] if len(genders) > 1 else None} if dep else None,
                    })
    return tickets


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    result = {}
    for state in STATES:
        tickets = parse(state, fetch(state))
        result[state] = tickets
        print(f"{state:<12} {len(tickets):>2} tickets")
        time.sleep(0.5)
    OUT.write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
