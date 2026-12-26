// What you paste stays on this page.
import { find, twin, family, sets, say } from "./twin.js?2";

const $ = id => document.getElementById(id);
const make = (tag, text = "", cls = "") => Object.assign(document.createElement(tag), { textContent: text, className: cls });
const wait = ms => new Promise(done => setTimeout(done, ms));
const spaced = digits => [...digits].join(" ");
const list = a => a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`;

// What people ask, and whose models we leave out when we look for its twin
const WHO = { ChatGPT: ["OpenAI"], Gemini: ["Google"], Claude: ["Anthropic"], Grok: ["xAI"], Copilot: ["Microsoft", "OpenAI", "Anthropic"], "Meta AI": ["Meta"], DeepSeek: ["DeepSeek"], "Another one": [] };

let models = [], last = "", hurry = false;

// ---- the balls

const COLOR = ["", "#f4b81c", "#1d4fb4", "#d2281f", "#5b2a86", "#f07a1a", "#0f7a3d", "#7d1f2b", "#1b1b1b", "#f4b81c"];
const SVG = "http://www.w3.org/2000/svg";

/** One picture of each ball, for everything on the page to use. */
function rack() {
  const box = document.createElementNS(SVG, "svg");
  box.setAttribute("class", "symbols");
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = `<defs><radialGradient id="round" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".46"/></radialGradient><radialGradient id="under"><stop offset="0" stop-color="#00180e" stop-opacity=".75"/><stop offset=".6" stop-color="#00180e" stop-opacity=".4"/><stop offset="1" stop-color="#00180e" stop-opacity="0"/></radialGradient><clipPath id="disc"><circle cx="50" cy="50" r="48"/></clipPath></defs>` +
    COLOR.map((c, n) => n ? `<symbol id="ball${n}" viewBox="0 0 100 108"><ellipse cx="57" cy="93" rx="46" ry="14" fill="url(#under)"/>${n < 9 ? `<circle cx="50" cy="50" r="48" fill="${c}"/>` : `<circle cx="50" cy="50" r="48" fill="#fbf7ea"/><rect x="2" y="23" width="96" height="54" fill="${c}" clip-path="url(#disc)"/>`}<circle cx="50" cy="50" r="48" fill="url(#round)"/><circle cx="50" cy="50" r="23.5" fill="#fbf7ea"/><text x="50" y="62" text-anchor="middle" class="no">${n}</text><ellipse cx="32" cy="24" rx="13" ry="7" fill="#fff" opacity=".7" transform="rotate(-32 32 24)"/></symbol>` : "").join("");
  document.body.append(box);
}

function ball(n) {
  const svg = document.createElementNS(SVG, "svg"), use = document.createElementNS(SVG, "use");
  svg.setAttribute("viewBox", "0 0 100 108");
  use.setAttribute("href", `#ball${n}`);
  svg.append(use);
  return svg;
}

/** Balls one above the other: digit t of every answer. */
function pair(...digits) {
  const i = make("i");
  i.append(...digits.map(ball));
  return i;
}

// ---- the page

async function go() {
  await loaded;
  const digits = find($("pasted").value), who = document.querySelector("#who :checked")?.value;
  if (!models.length) return;
  if (digits.length < 9) return void ($("trouble").textContent = "We couldn't find a row of digits from 1 to 9 in there.");
  $("trouble").textContent = "";
  show(who && who !== "Another one" ? who : "", digits, twin(models, digits, WHO[who] ?? []));
}

async function show(who, digits, found) {
  const { model, said, same, compared } = found, all = same === digits.length;
  $("ask").hidden = true;
  $("result").hidden = false;
  $("verdict").hidden = true;
  $("top").textContent = who || "your AI";
  $("bottom").textContent = `${model.name} by ${model.by}`;
  $("pairs").replaceChildren();
  scrollTo({ top: 0 });
  hurry = matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const [t, d] of [...digits].entries()) {
    const p = pair(d, said[t]);
    if (!hurry) p.className = "in";
    $("pairs").append(p);
    if (t >= same) p.classList.add("off");
    if (!hurry) await wait(t < same ? 150 : 60);
  }
  if (!hurry) await wait(350);

  const luck = 9 ** same / compared, close = same >= 6;
  $("outcome").textContent = all ? `All ${same} are the same` : close ? `The first ${same} are the same` : "No twin. It's an original.";
  $("odds").textContent = close ? `We compared it with ${compared.toLocaleString("en-US")} answers from other companies' AIs. With dice, a match this long would turn up once in ${say(luck)} tries.`
    : `The closest of our ${compared.toLocaleString("en-US")} answers shares only its first ${same < 2 ? "digit" : `${same} digits`}, about as far as dice would get. If it ran code for them, ask it again without.`;
  const depth = Math.min(same, 9), others = close ? family(models, digits.slice(0, depth)).filter(f => f.model !== model) : [];
  $("family").textContent = others.length ? `The same first ${depth} have also come from ${list(others.slice(0, 5).map((f, i) => `${f.model.name} (${f.times} of ${f.model.said.length}${i ? "" : " answers"})`))}.` : "";
  $("sets").textContent = ["", "It used all nine digits before it repeated one. Dice do that once in 1,068 tries.", "It used all nine digits before it repeated one, and then it did that again. Dice do that once in 1.1 million tries."][sets(digits)];
  const me = who || "an AI";
  last = close ? `I asked ${me} for 20 random digits. ${all ? "All" : "The first"} ${same} are the same ones ${model.name} gave.\n\n${spaced(digits)}\n${spaced(said)}\n\nhttps://channelminusone.github.io/twin/`
    : `I asked ${me} for 20 random digits and it has no twin.\n\n${spaced(digits)}\n\nhttps://channelminusone.github.io/twin/`;
  $("verdict").hidden = false;
  $("outcome").focus({ preventScroll: true });
}

function start() {
  $("ask").hidden = false;
  $("result").hidden = true;
  $("pasted").value = $("trouble").textContent = $("note").textContent = "";
  $("take").textContent = "Copy";
}

rack();
for (const name of Object.keys(WHO)) {
  const label = make("label", name), input = Object.assign(make("input"), { type: "radio", name: "who", value: name });
  label.prepend(input);
  $("who").append(label);
}
const SAME = "37194285639174285639", row = make("div", "", "pairs"), names = make("p");
for (const [where, name] of [["Top", "Grok"], ["Middle", "gpt-oss 20B by OpenAI"], ["Bottom", "Qwen3.5 9B by Alibaba"]]) {
  const line = make("span", `${where}: `);
  line.append(make("b", name));
  names.append(line);
}
row.append(...[...SAME].map(d => pair(d, d, d)));
$("pair").append(names, row);

$("go").addEventListener("click", go);
$("pasted").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); go(); } });
$("pairs").addEventListener("pointerdown", () => { hurry = true; });
$("again").addEventListener("click", () => { start(); scrollTo({ top: 0 }); });
$("take").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("question").textContent); $("take").textContent = "Copied"; } catch { getSelection().selectAllChildren($("question")); }
});
$("post").addEventListener("click", () => open("https://x.com/intent/post?via=ChannelMinusOne&text=" + encodeURIComponent(last), "_blank", "noopener"));
$("copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(last); $("note").textContent = "Copied."; } catch { $("note").textContent = last; }
});

const loaded = fetch("answers.json?3").then(r => r.json()).then(all => {
  models = all;
  $("models").textContent = models.length;
  $("total").textContent = models.reduce((n, m) => n + m.said.length, 0).toLocaleString("en-US");
}).catch(() => { $("trouble").textContent = "Our answers didn't load. Try again in a moment."; });
