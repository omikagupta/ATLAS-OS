import {
  searchNotes,
  answerPrompt,
  createPlan,
  profiles,
  parseTasks,
} from "./logic.js";
const $ = (id) => document.getElementById(id);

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

const scenarios=[{name:'Simple factual lookup',complex:false,private:false,expected:'quick'},{name:'Multi-step code review',complex:true,private:false,expected:'reasoning'},{name:'Private project notes',complex:false,private:true,expected:'local'},{name:'Confidential architecture review',complex:true,private:true,expected:'local'},{name:'Compare technical trade-offs',complex:true,private:false,expected:'reasoning'}];let outcomes=[];function decide(s,p){if(s.private)return 'local';if(p==='speed')return 'quick';if(p==='privacy')return 'local';return s.complex?'reasoning':'quick'}$('evaluate').onclick=()=>{const policy=$('routing-policy').value;outcomes=scenarios.map(s=>({...s,decision:decide(s,policy)}));const host=$('eval-rows');host.replaceChildren();for(const r of outcomes){const tr=elt('tr');for(const v of [r.name,r.expected,r.decision,r.decision===r.expected?'Match':'Different'])tr.append(elt('td',v));host.append(tr)}$('eval-summary').textContent=outcomes.filter(r=>r.expected===r.decision).length+' / '+outcomes.length+' expected policy decisions matched (synthetic fixtures).';$('eval-export').disabled=false};$('eval-export').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({policy:$('routing-policy').value,mode:'simulation',outcomes},null,2)],{type:'application/json'}));const b=elt('a');b.href=url;b.download='atlas-routing-evaluation.json';b.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};

$('save-plan').onclick=()=>{const steps=createPlan($('goal').value);let added=0;for(const step of steps){if(tasks.length>=100)break;if(!tasks.some(t=>t.name===step)){tasks.push({id:crypto.randomUUID(),name:step,done:false});added++}}persist();renderTasks();$('plan-status').textContent=added+' steps added. Open Projects to review.'};$('export-tasks').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(tasks,null,2)],{type:'application/json'}));const b=elt('a');b.href=u;b.download='atlas-project-tasks.json';b.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};