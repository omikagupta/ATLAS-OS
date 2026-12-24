import {
  searchNotes,
  answerPrompt,
  createPlan,
  profiles,
  parseTasks,
} from "./logic.js";
const $ = (id) => document.getElementById(id);
const tabs = [...document.querySelectorAll("[data-tab]")];
function switchTab(name, focus = false) {
  if (!tabs.some((t) => t.dataset.tab === name)) name = "overview";
  for (const t of tabs) {
    const active = t.dataset.tab === name;
    t.setAttribute("aria-selected", String(active));
    t.tabIndex = active ? 0 : -1;
    $("panel-" + t.dataset.tab).hidden = !active;
    if (active && focus) t.focus();
  }
  if (location.hash !== "#" + name) history.replaceState(null, "", "#" + name);
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => switchTab(t.dataset.tab));
  t.addEventListener("keydown", (e) => {
    if (
      ![
        "ArrowRight",
        "ArrowLeft",
        "ArrowDown",
        "ArrowUp",
        "Home",
        "End",
      ].includes(e.key)
    )
      return;
    e.preventDefault();
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? tabs.length - 1
          : (i +
              (["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : -1) +
              tabs.length) %
            tabs.length;
    switchTab(tabs[next].dataset.tab, true);
  });
});
document
  .querySelectorAll("[data-open]")
  .forEach((b) =>
    b.addEventListener("click", () => switchTab(b.dataset.open, true)),
  );
window.addEventListener("hashchange", () => switchTab(location.hash.slice(1)));
switchTab(location.hash.slice(1));
function elt(tag, text, className) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (className) e.className = className;
  return e;
}
function renderNotes() {
  const r = $("results");
  r.replaceChildren();
  const notes = searchNotes($("search").value);
  if (!notes.length)
    r.append(elt("p", "No matching notes. Try another keyword."));
  for (const n of notes) {
    const d = elt("article", undefined, "result");
    d.append(
      elt("strong", n.title),
      elt("p", n.body),
      elt("span", "Sample knowledge note", "small"),
    );
    r.append(d);
  }
}
$("search").addEventListener("input", renderNotes);
renderNotes();
$("respond").addEventListener("click", () => {
  $("answer").textContent = answerPrompt($("prompt").value);
});
$("plan").addEventListener("click", () => {
  $("plan-result").replaceChildren(
    ...createPlan($("goal").value).map((s) => elt("li", s)),
  );
});
let tasks = [];
try {
  tasks = parseTasks(localStorage.getItem("atlas-demo-tasks-v1"));
} catch {}
function persist() {
  try {
    localStorage.setItem("atlas-demo-tasks-v1", JSON.stringify(tasks));
    $("task-status").textContent = "Saved in this browser.";
  } catch {
    $("task-status").textContent =
      "Browser storage unavailable; changes are temporary.";
  }
}
function renderTasks() {
  const list = $("tasks");
  list.replaceChildren();
  $("task-count").textContent = String(tasks.filter((t) => !t.done).length);
  if (!tasks.length) list.append(elt("p", "No tasks yet."));
  for (const t of tasks) {
    const row = elt("div", undefined, "task" + (t.done ? " done" : ""));
    const check = elt("input");
    check.type = "checkbox";
    check.checked = t.done;
    check.setAttribute("aria-label", "Complete " + t.name);
    check.addEventListener("change", () => {
      t.done = check.checked;
      persist();
      renderTasks();
    });
    const del = elt("button", "Remove");
    del.setAttribute("aria-label", "Remove " + t.name);
    del.addEventListener("click", () => {
      tasks = tasks.filter((x) => x.id !== t.id);
      persist();
      renderTasks();
    });
    row.append(check, elt("span", t.name), del);
    list.append(row);
  }
}
function addTask() {
  const name = $("task-input").value.trim();
  if (!name) return;
  if (tasks.length >= 100) {
    $("task-status").textContent = "Task limit reached.";
    return;
  }
  tasks.push({ id: crypto.randomUUID(), name, done: false });
  $("task-input").value = "";
  persist();
  renderTasks();
}
$("add-task").addEventListener("click", addTask);
$("task-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});
$("clear-tasks").addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  persist();
  renderTasks();
});
renderTasks();
function renderProfile() {
  $("profile-result").textContent = profiles[$("profile").value] || "";
}
$("profile").addEventListener("change", renderProfile);
renderProfile();
