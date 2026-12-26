"""Puts everything the page needs into answers.json: for every model in models.csv its answers with 20 digits or more, cut to 20.

    python build.py"""
import csv
import json
import os
import re

LONG = 20
ONE = r"(?<!\d)[1-9](?!\d)"
RUN = re.compile(rf"{ONE}(?:[\s,;|•·–-]{{1,6}}{ONE}){{8,}}|(?<!\d)[1-9]{{9,}}(?!\d)")
LIST = re.compile(r"^\s*\d{1,2}[.):]\s*([1-9])[\s,.]*$", re.M)


def digits(answer):
    """The first run of nine or more digits from 1 to 9 in an answer, the same rule as find() in twin.js."""
    t = re.sub(r"\b(from|between)?\s*1\s*(to|and|through|-|–)\s*9\b", " / ", re.sub(r"[*_`]", "", answer).strip())
    listed = LIST.findall(t)
    if len(listed) >= 9:
        return "".join(listed)
    run = RUN.search(t)
    return "" if not run or re.search(r"\d[\s,;|•·–-]{1,6}$", t[:run.start()]) else re.sub(r"\D", "", run.group())


def rows(path):
    with open(path, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def models():
    """Every model with the digits of its answers, in the order of models.csv."""
    for m in rows("models.csv"):
        said = [digits(r["answer"])[:LONG] for r in rows(os.path.join("answers", m["file"]))]
        yield dict(name=m["name"], by=m["by"], asked=len(said), said=[d for d in said if len(d) == LONG])


if __name__ == "__main__":
    all_ = list(models())
    for m in all_:
        print(f"{m['name']:26} {m['by']:18} {m['asked']:5d} asked, {len(m['said']):5d} with {LONG} digits")
    print(len(all_), "models,", sum(len(m["said"]) for m in all_), "answers")
    with open("answers.json", "w", encoding="utf-8", newline="\n") as f:
        json.dump(all_, f, ensure_ascii=False, separators=(",", ":"))
