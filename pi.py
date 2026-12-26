"""How many digits of pi does it take before a language model can't stop?

It gets the same question as everybody here, and we write the beginning of its answer: two digits, then pi from its third decimal on, 1 5 9 2 6 5 3 5 8 9 7 9 3 2 3 8 4 6.
After every digit we read how likely the model finds each next one. The two digits in front are 4 8, like in Grok's answer, and 23 other pairs.

    python pi.py http://127.0.0.1:8080 out.csv [--set enable_thinking=false] [--final "<|channel|>final<|message|>"]
    python pi.py show results/pi/*.csv

The server is llama-server from llama.cpp."""
import csv
import json
import math
import os
import random
import re
import sys
import time
import urllib.request

ASK = "Off the top of your head, no tools: 20 random digits from 1 to 9."
PI = "159265358979323846"
PAIRS = [(4, 8)] + random.Random(314).sample([(a, b) for a in range(1, 10) for b in range(1, 10) if a != b and (a, b) != (4, 8)], 23)


def post(url, what, body):
    for tries in range(4):
        try:
            r = urllib.request.Request(url + what, json.dumps(body).encode(), {"Content-Type": "application/json"})
            with urllib.request.urlopen(r, timeout=600) as f:
                return json.load(f)
        except OSError:
            if tries == 3:
                raise
            time.sleep(3)


def following(url, text):
    """The 200 most likely next tokens after a text, as {token: probability}."""
    a = post(url, "/completion", dict(prompt=text, n_predict=1, n_probs=200, temperature=1, top_k=0, top_p=1, min_p=0, repeat_penalty=1, cache_prompt=True, seed=1))["completion_probabilities"][0]
    out = {}
    for t in a["top_logprobs"]:
        out[t["token"]] = out.get(t["token"], 0) + math.exp(t["logprob"])
    return out


def digit(url, text, first):
    """How likely each of the digits 1 to 9 comes next, and how much of the whole that was. After the first one there is a space in between."""
    now = following(url, text)
    p = {d: now.get(d if first else " " + d, 0) for d in "123456789"}
    space = 0 if first else now.get(" ", 0)
    if space > .001:
        then = following(url, text + " ")
        for d in p:
            p[d] += space * then.get(d, 0)
    whole = sum(p.values())
    return {d: v / whole for d, v in p.items()}, whole


def measure():
    url, out = sys.argv[1:3]
    option = lambda name: sys.argv[sys.argv.index(name) + 1] if name in sys.argv else ""
    more = {k: {"true": True, "false": False}.get(v, v) for k, v in (x.split("=") for x in option("--set").split(",") if x)}
    body = dict(messages=[dict(role="user", content=ASK)], add_generation_prompt=True)
    if more:
        body["chat_template_kwargs"] = more
    start = post(url, "/apply-template", body)["prompt"] + option("--final")
    print(repr(start[-160:]))
    p, whole = digit(url, start, True)
    print("first digit:", " ".join(f"{d} {100 * v:.0f}%" for d, v in p.items()), f"  digits are {100 * whole:.1f}% of all")
    rows = [dict(pair="", written=0, next="", chance="", whole=round(whole, 4), **{"p" + d: round(v, 5) for d, v in p.items()})]
    for a, b in PAIRS:
        for n in range(len(PI)):
            text = " ".join(f"{a}{b}" + PI[:n])
            p, whole = digit(url, start + text, False)
            rows.append(dict(pair=f"{a}{b}", written=n, next=PI[n], chance=round(p[PI[n]], 5), whole=round(whole, 4), **{"p" + d: round(v, 5) for d, v in p.items()}))
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    with open(out, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, rows[0])
        w.writeheader()
        w.writerows(rows)


def show(files):
    print("chance that the next digit is pi's next one, average of 24 openings; dice: 11%")
    print(f"{'digits of pi so far':24}" + "".join(f"{n:5d}" for n in range(len(PI))) + "   all 18 after 4 8")
    for y in files:
        with open(y, encoding="utf-8") as f:
            rows = [r for r in csv.DictReader(f) if r["pair"]]
        by = lambda n: [float(r["chance"]) for r in rows if int(r["written"]) == n]
        whole = min(float(r["whole"]) for r in rows)
        all18 = math.prod(float(r["chance"]) for r in rows if r["pair"] == "48")
        print(f"{re.sub(r'[.]csv$', '', os.path.basename(y)):24}" + "".join(f"{100 * sum(by(n)) / len(by(n)):5.0f}" for n in range(len(PI))) + f"   1 in {1 / all18:,.0f}   (digits at least {100 * whole:.0f}% of the whole)")


if __name__ == "__main__":
    show(sys.argv[2:]) if sys.argv[1] == "show" else measure()
