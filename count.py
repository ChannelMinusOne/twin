"""Counts everything the page and the README say. Run build.py first.

    python count.py"""
import json
from collections import Counter

SETS = 387420489 / 362880  # with dice: how many tries for nine different digits in a row


def shared(a, b):
    n = 0
    while n < len(a) and a[n] == b[n]:
        n += 1
    return n


with open("answers.json", encoding="utf-8") as f:
    models = json.load(f)
answers = [(m, d) for m in models for d in m["said"]]
print(f"{len(models)} models from {len({m['by'] for m in models})} companies, {len(answers)} answers\n")

share = lambda m, test: f"{100 * sum(map(test, m['said'])) / len(m['said']):4.0f}%"
steps = lambda m, test: f"{100 * sum(test(abs(int(a) - int(b))) for d in m['said'] for a, b in zip(d, d[1:])) / (19 * len(m['said'])):5.1f}%"
heard = {}
for m, d in answers:
    heard.setdefault(d, set()).add(m["by"])
twins = lambda m: sum(len(heard[d] - {m["by"]}) > 0 for d in m["said"])
print(f"{'':24} answers  all 20 also said by another company's  739148265  starts with 7  first nine differ  next nine too  up or down by one  same twice")
for m in models:
    print(f"{m['name']:24} {len(m['said']):7d} {twins(m):40d} {sum(d.startswith('739148265') for d in m['said']):10d} {share(m, lambda d: d[0] == '7'):>14} {share(m, lambda d: len(set(d[:9])) == 9):>18} "
          f"{share(m, lambda d: len(set(d[:9])) == 9 == len(set(d[9:18]))):>14} {steps(m, lambda s: s == 1):>18} {steps(m, lambda s: s == 0):>11}")
print(f"{'real dice':24} {'':7} {'':40} {'':10} {'11%':>14} {'0.09%':>18} {'0.00009%':>14} {'19.8%':>18} {'11.1%':>11}   nine different: once in {SETS:,.0f}, twice in a row: once in {SETS ** 2:,.0f}\n")

best, same = {}, []
for i, (m, a) in enumerate(answers):
    for k, b in answers[i + 1:]:
        if m["by"] == k["by"] or a[0] != b[0]:
            continue
        n, pair = shared(a, b), tuple(sorted((m["by"], k["by"])))
        if n == 20:
            same.append((a, m["name"], k["name"]))
        if n > best.get(pair, (0,))[0]:
            best[pair] = n, m["name"], a, k["name"], b
print("the longest start two companies share")
for n, m, a, k, b in sorted(best.values(), reverse=True)[:20]:
    print(f"  {n:2d}  {a}  {m}\n      {b}  {k}")
print("\nall 20 digits the same, from two companies")
for (a, m, k), n in Counter(same).most_common():
    print(f"  {a}  {m} and {k}" + (f", {n} pairs" if n > 1 else ""))
who = {}
for m, d in answers:
    who.setdefault(d[:9], Counter())[m["by"]] += 1
print("\nthe first nine digits that most companies share")
for d, c in sorted(who.items(), key=lambda x: (-len(x[1]), -sum(x[1].values())))[:8]:
    print(f"  {d}  {len(c)} companies: " + ", ".join(f"{k} {n}" for k, n in c.most_common()))
