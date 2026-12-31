// Page behaviour: reads the text box, calls Checker, draws the results.
const MAX_LINES = 500;
const $ = (id) => document.getElementById(id);
const box = $("input"), results = $("results"), message = $("message");

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text; // textContent: pasted text is never run as HTML
  return node;
}

function card(result) {
  const item = el("article", "card " + result.kind.toLowerCase());
  item.append(el("h2", "", result.kind), el("p", "number", result.input));
  if (result.kind === "INVALID") {
    const list = el("ul");
    result.errors.forEach((error) => list.append(el("li", "", error)));
    item.append(list, el("p", "hint", "Please re-enter the number and check again."));
  } else {
    const grid = el("dl");
    result.details.forEach(([label, value]) => {
      const row = el("div");
      row.append(el("dt", "", label), el("dd", "", value));
      grid.append(row);
    });
    item.append(el("p", "ok", "✓ Valid format"), grid);
  }
  return item;
}

function run() {
  results.replaceChildren();
  $("empty").hidden = false;
  $("output").scrollTop = 0;
  const lines = box.value.split(/\r?\n/).filter((line) => line.trim());
  if (!lines.length) {
    message.textContent = "Enter at least one CIN or LLPIN first.";
    box.focus();
    return;
  }
  const checked = lines.slice(0, MAX_LINES).map((line) => Checker.check(line));
  const bad = checked.filter((r) => r.kind === "INVALID").length;
  message.textContent = `${checked.length} checked: ${checked.length - bad} valid, ${bad} invalid.` +
    (lines.length > MAX_LINES ? ` Only the first ${MAX_LINES} of ${lines.length} lines were checked.` : "");
  $("empty").hidden = true;
  results.append(...checked.map(card));
  if (matchMedia("(max-width:859px)").matches) message.scrollIntoView({ behavior: "smooth" });
}

$("check").addEventListener("click", run);
$("clear").addEventListener("click", () => {
  box.value = "";
  results.replaceChildren();
  message.textContent = "";
  $("empty").hidden = false;
  box.focus();
});
box.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) run();
});
document.querySelectorAll("[data-example]").forEach((button) =>
  button.addEventListener("click", () => {
    box.value = (box.value.trim() ? box.value.trimEnd() + "\n" : "") + button.dataset.example;
    box.focus();
  })
);

$("theme").addEventListener("click", () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
});
try {
  const saved = localStorage.getItem("theme");
  if (saved) document.documentElement.dataset.theme = saved;
} catch {}
