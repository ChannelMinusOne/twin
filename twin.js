// Finding a twin: the answer from another company's AI that starts with the most digits in common. No page in here.

export const LONG = 20;

const ROW = /[1-9](?:[\s,;|•·–-]{0,6}[1-9])*/g;

/** The longest row of digits from 1 to 9 in an answer, at most 20 of them. A list with one digit on each line counts too. */
export function find(answer) {
  const text = answer.replace(/[*_`]/g, "").replace(/\b(from|between)?\s*1\s*(to|and|through|-|–)\s*9\b/g, " / ");
  const list = [...text.matchAll(/^\s*\d{1,2}[.):]\s*([1-9])[\s,.]*$/gm)].map(m => m[1]).join("");
  const rows = [list, ...(text.match(ROW) ?? []).map(r => r.replace(/\D/g, ""))];
  return rows.reduce((a, b) => b.length > a.length ? b : a).slice(0, LONG);
}

export const shared = (a, b) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n; };

/** The closest answer among all models that weren't made by one of `not`. Of equally close ones the model listed first wins. */
export function twin(models, digits, not = []) {
  let best = null, compared = 0;
  for (const m of models) {
    if (not.includes(m.by)) continue;
    for (const said of m.said) {
      compared++;
      const same = shared(digits, said);
      if (!best || same > best.same) best = { model: m, said, same };
    }
  }
  return { ...best, compared };
}

/** Which models have started an answer with these digits, and how many times. */
export const family = (models, start) => models.map(m => ({ model: m, times: m.said.filter(s => s.startsWith(start)).length })).filter(f => f.times).sort((a, b) => b.times / b.model.said.length - a.times / a.model.said.length);

/** How many sets of nine different digits it dealt before anything else: 0, 1 or 2. */
export const sets = digits => new Set(digits.slice(0, 9)).size < 9 ? 0 : digits.length >= 18 && new Set(digits.slice(9, 18)).size === 9 ? 2 : 1;

/** 12157665459056928801 becomes "12 quintillion". */
export function say(n) {
  const names = ["", " thousand", " million", " billion", " trillion", " quadrillion", " quintillion"];
  let i = 0;
  while (n >= 999.5 && i < names.length - 1) { n /= 1000; i++; }
  return (n < 10 && i ? n.toFixed(1).replace(".0", "") : String(Math.round(n))) + names[i];
}
