// My Tools: a private page (to-do list with phone reminders + daily attendance log).
// Everything is read and saved through the IMAP Board worker, which only answers for the owner.
import { accessToken } from "/js/wix/client.js";
import { currentUser, startLogin, signOut } from "/js/auth.js?v=mx9469jm";
import { insertItem } from "/js/wix/items.js";

const WORKER = "https://icresponderboard.bradgamingyo.workers.dev";
const VAPID_PUBLIC = "BItfqygN7twGv_NsxChmKSHuTPnl4rdIzlWdb6-ZR97OOIUmJ-x2viUpFVGp4vzFXDkPsYm2Pgy06nwY5zrcMOI";
const STATUSES = ["Present", "Absent", "Late", "Left early", "Called out", "PTO", "No call no show"];
const REPEATS = [["none", "Doesn't repeat"], ["daily", "Every day"], ["weekdays", "Every weekday"], ["weekly", "Every week"], ["monthly", "Every month"]];
const TABS = [["todo", "To-Do"], ["att", "Attendance"], ["report", "Attendance report"]];

const root = document.getElementById("root");
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const low = (x) => String(x || "").trim().toLowerCase();
const etDay = (d) => (d || new Date()).toLocaleDateString("en-CA", { timeZone: "America/New_York" });
const addDays = (day, n) => { const t = new Date(day + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const fmtDay = (day) => day ? new Date(day + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }) : "";
const fmtWhen = (iso) => iso ? new Date(iso).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "";
const toLocalInput = (iso) => { if (!iso) return ""; const d = new Date(iso); const p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
const stCls = (s) => "st st-" + String(s).split(" ")[0];

let ME = null, state = "checking", err = "";
let TASKS = [], OPS = [], editing = null, showDone = false, showAdd = false;
let attDay = etDay(), attZone = "", attShift = "", attQ = "", ATT = {}, attDirty = {}, attLoadedFor = "";
let repRange = "month", repFrom = "", repTo = "", REP = null, repOp = "";
let pushState = "unknown";

async function api(body) {
  const r = await fetch(WORKER + "/me", { method: "POST", headers: { "Content-Type": "application/json", Authorization: await accessToken() }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (r.status === 403) { state = "denied"; render(); throw new Error(j.error || "This page is private."); }
  if (!r.ok) throw new Error(j.error || "The server didn't respond. Try again in a minute.");
  return j;
}
let toastT = 0;
function toast(msg) {
  let el = document.querySelector(".toast");
  if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 3200);
}
const tab = () => { const h = location.hash.slice(1); return TABS.some(([k]) => k === h) ? h : "todo"; };

/* ---------- phone alerts ---------- */
const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
async function refreshPush() {
  if (!pushSupported()) { pushState = isIOS() && !isStandalone() ? "ios-install" : "unsupported"; return; }
  if (Notification.permission === "denied") { pushState = "denied"; return; }
  try { const reg = await navigator.serviceWorker.ready; pushState = (await reg.pushManager.getSubscription()) ? "on" : "off"; } catch (_) { pushState = "off"; }
}
const b64uToBytes = (s) => { let t = s.replace(/-/g, "+").replace(/_/g, "/"); while (t.length % 4) t += "="; return Uint8Array.from(atob(t), (c) => c.charCodeAt(0)); };
async function pushOn() {
  try {
    const perm = await Notification.requestPermission();
    if (perm !== "granted") { pushState = perm === "denied" ? "denied" : "off"; render(); return; }
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToBytes(VAPID_PUBLIC) });
    const j = sub.toJSON();
    await insertItem("PushSubscriptions", { keys: "email:" + ME.email, email: ME.email, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, device: navigator.userAgent.slice(0, 140), createdAt: new Date().toISOString() });
    pushState = "on"; toast("Phone alerts are on for this device");
  } catch (e) { toast("Couldn't turn on phone alerts: " + (e && e.message || "try again")); }
  render();
}
function pushBox() {
  if (pushState === "on") return "";
  const msg = pushState === "ios-install" ? "On iPhone, add this page to your Home Screen first (Share → Add to Home Screen), open it from the icon, then turn on alerts here."
    : pushState === "denied" ? "Notifications are blocked for icresponderboard.com. Allow them in your phone or browser settings so reminders can reach you."
    : pushState === "unsupported" ? "This browser can't get phone alerts. Open this page in Safari (iPhone) or Chrome (Android)."
    : "Turn on phone alerts on this device so your reminders pop up even when this page is closed.";
  return `<p class="note">📱 ${esc(msg)}${pushState === "off" || pushState === "unknown" ? ' <button class="pri" data-act="push-on" style="margin-left:8px">Turn on phone alerts</button>' : ""}</p>`;
}

/* ---------- to-do ---------- */
function taskSort(a, b) {
  const ka = (a.due || "9999") + (a.remindAt || "~"), kb = (b.due || "9999") + (b.remindAt || "~");
  return (b.priority === "high") - (a.priority === "high") || ka.localeCompare(kb) || String(a.createdAt).localeCompare(String(b.createdAt));
}
function taskRow(t) {
  const today = etDay();
  const late = !t.done && t.due && t.due < today;
  const meta = [
    t.due ? `<span class="${late ? "late" : ""}">📅 ${late ? "Overdue · " : ""}${esc(fmtDay(t.due))}</span>` : "",
    t.remindAt && !t.done ? `<span>🔔 ${esc(fmtWhen(t.remindAt))}</span>` : "",
    t.repeat && t.repeat !== "none" ? `<span>🔁 ${esc((REPEATS.find(([k]) => k === t.repeat) || ["", ""])[1])}</span>` : "",
    t.done && t.doneAt ? `<span>Done ${esc(fmtWhen(t.doneAt))}</span>` : "",
  ].filter(Boolean).join("");
  return `<li class="task${t.done ? " done" : ""}${t.priority === "high" && !t.done ? " high" : ""}"><button class="chk" data-act="done" data-id="${esc(t.id)}" aria-label="${t.done ? "Mark not done" : "Mark done"}: ${esc(t.title)}">${t.done ? "✓" : ""}</button>
  <div><div class="t-title">${t.priority === "high" && !t.done ? "❗ " : ""}${esc(t.title)}</div>${meta ? `<div class="t-meta">${meta}</div>` : ""}${t.notes ? `<div class="t-notes">${esc(t.notes)}</div>` : ""}</div>
  <div class="t-acts"><button class="ghost" data-act="edit" data-id="${esc(t.id)}">Edit</button><button class="ghost" data-act="del" data-id="${esc(t.id)}" aria-label="Delete ${esc(t.title)}">✕</button></div></li>`;
}
function taskForm(t) {
  const e = t || { title: "", notes: "", due: "", remindAt: "", repeat: "none", priority: "" };
  return `<form class="me-form" data-form="task"${t ? ` data-id="${esc(t.id)}"` : ""}>
  <label>Task<input name="title" required maxlength="200" value="${esc(e.title)}" placeholder="e.g. Check Metro night shift timesheets" autocomplete="off"></label>
  <div class="f2"><label>Due date<input name="due" type="date" value="${esc(e.due)}"></label><label>Remind me<input name="remindAt" type="datetime-local" value="${esc(toLocalInput(e.remindAt))}"></label></div>
  <div class="quick" aria-label="Quick reminder times"><button type="button" class="ghost" data-q="1h">In 1 hour</button><button type="button" class="ghost" data-q="tonight">Today 5 PM</button><button type="button" class="ghost" data-q="tom">Tomorrow 8 AM</button><button type="button" class="ghost" data-q="mon">Monday 8 AM</button><button type="button" class="ghost" data-q="clear">No reminder</button></div>
  <div class="f2"><label>Repeat<select name="repeat">${REPEATS.map(([k, l]) => `<option value="${k}"${k === e.repeat ? " selected" : ""}>${l}</option>`).join("")}</select></label><label class="check" style="align-self:end;min-height:44px"><input type="checkbox" name="high"${e.priority === "high" ? " checked" : ""}> High priority</label></div>
  <label>Notes (optional)<textarea name="notes" rows="2" maxlength="2000">${esc(e.notes)}</textarea></label>
  <p class="small" style="margin:0">Repeating tasks need a reminder time. When you check one off, it moves to the next date.</p>
  <div class="row" style="margin-top:0"><button class="pri">${t ? "Save changes" : "Add task"}</button>${t || showAdd ? '<button type="button" class="ghost" data-act="cancel">Cancel</button>' : ""}</div></form>`;
}
function viewTodo() {
  const today = etDay(), open = TASKS.filter((t) => !t.done).sort(taskSort), done = TASKS.filter((t) => t.done).sort((a, b) => String(b.doneAt).localeCompare(String(a.doneAt)));
  const groups = [
    ["Overdue", open.filter((t) => t.due && t.due < today), "me-over"],
    ["Today", open.filter((t) => t.due === today), ""],
    ["Upcoming", open.filter((t) => t.due && t.due > today), ""],
    ["No due date", open.filter((t) => !t.due), ""],
  ];
  const sec = ([name, list, cls]) => list.length ? `<div class="me-sec ${cls}"><h3>${name} <span class="me-count">${list.length}</span></h3><ul class="list">${list.map((t) => editing === t.id ? `<li><div>${taskForm(t)}</div></li>` : taskRow(t)).join("")}</ul></div>` : "";
  const addCard = `<div class="card"><h3>New task</h3>${taskForm(null)}</div>`;
  return `<section><h2>To-Do</h2><p class="lead">${open.length ? `${open.length} open task${open.length === 1 ? "" : "s"}.` : "You're all caught up."} Reminders go to your phone, and every morning at 6 AM you get a quick list of what's due and overdue.</p>${pushBox()}
  <div class="two"><div>${open.length ? groups.map(sec).join("") : '<div class="card"><p class="me-empty">Nothing on your list. Add a task to get started.</p></div>'}
  ${done.length ? `<div class="me-sec"><button class="ghost" data-act="toggle-done">${showDone ? "Hide" : "Show"} completed (${done.length})</button>${showDone ? `<ul class="list">${done.slice(0, 50).map(taskRow).join("")}</ul>` : ""}</div>` : ""}</div>
  <div>${addCard}</div></div></section>`;
}
function quickTime(q) {
  const d = new Date();
  if (q === "1h") { d.setMinutes(d.getMinutes() + 60, 0, 0); return d; }
  if (q === "tonight") { d.setHours(17, 0, 0, 0); if (d < new Date()) d.setDate(d.getDate() + 1); return d; }
  if (q === "tom") { d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); return d; }
  if (q === "mon") { const add = ((8 - d.getDay()) % 7) || 7; d.setDate(d.getDate() + add); d.setHours(8, 0, 0, 0); return d; }
  return null;
}

/* ---------- attendance ---------- */
async function loadAtt(day) {
  attLoadedFor = "loading:" + day;
  try {
    const j = await api({ action: "att-list", from: day, to: day });
    ATT = {}; j.rows.forEach((r) => { ATT[r.op] = r; });
    attDirty = {}; attLoadedFor = day;
  } catch (e) { attLoadedFor = ""; toast(e.message); }
  if (tab() === "att") render();
}
const zones = () => [...new Set(OPS.map((o) => o.zone).filter(Boolean))].sort();
const shifts = () => [...new Set(OPS.map((o) => o.shift).filter(Boolean))].sort();
function attCur(o) { return attDirty[o.id] || ATT[o.id] || { status: "", note: "" }; }
function viewAtt() {
  if (attLoadedFor !== attDay && !attLoadedFor.startsWith("loading:")) setTimeout(() => loadAtt(attDay), 0);
  const loading = attLoadedFor !== attDay;
  const ops = OPS.filter((o) => (!attZone || o.zone === attZone) && (!attShift || o.shift === attShift) && (!attQ || low(o.name).includes(low(attQ))))
    .sort((a, b) => (a.zone + a.shift + a.name).localeCompare(b.zone + b.shift + b.name));
  const marked = OPS.filter((o) => attCur(o).status).length, dirty = Object.keys(attDirty).length;
  const counts = {}; OPS.forEach((o) => { const s = attCur(o).status; if (s) counts[s] = (counts[s] || 0) + 1; });
  const opt = (list, cur, all) => `<option value="">${all}</option>` + list.map((x) => `<option${x === cur ? " selected" : ""}>${esc(x)}</option>`).join("");
  let lastGrp = "";
  const rows = ops.map((o) => {
    const c = attCur(o), grp = `${o.zone || "No zone"} · ${o.shift || "No shift"}`;
    const head = grp !== lastGrp ? `<li class="att-grp">${esc(grp)}</li>` : ""; lastGrp = grp;
    return `${head}<li class="att-row"><div><strong>${esc(o.name)}</strong>${c.status ? ` <span class="${stCls(c.status)}">${esc(c.status)}</span>` : ""}${attDirty[o.id] ? ' <span class="small">· not saved</span>' : ""}</div>
    <select data-att="status" data-op="${esc(o.id)}" aria-label="Status for ${esc(o.name)}"><option value="">— Not marked —</option>${STATUSES.map((s) => `<option${s === c.status ? " selected" : ""}>${s}</option>`).join("")}</select>
    ${c.status && c.status !== "Present" ? `<input class="att-note" data-att="note" data-op="${esc(o.id)}" value="${esc(c.note)}" maxlength="500" placeholder="Note (optional): reason, time arrived, who approved…" aria-label="Note for ${esc(o.name)}">` : ""}</li>`;
  }).join("");
  return `<section><h2>Attendance</h2><p class="lead">Log who showed up each day. This is your private record. It doesn't change anyone's Perfect Attendance streak on the board.</p>
  <div class="card"><div class="att-tools">
  <label>Date<input type="date" data-att="day" value="${esc(attDay)}" max="${esc(addDays(etDay(), 30))}"></label>
  <label>Zone<select data-att="zone">${opt(zones(), attZone, "All zones")}</select></label>
  <label>Shift<select data-att="shift">${opt(shifts(), attShift, "All shifts")}</select></label>
  <label>Find<input type="search" data-att="q" value="${esc(attQ)}" placeholder="Name"></label></div>
  <div class="row"><button class="ghost" data-act="att-prev">‹ Previous day</button><button class="ghost" data-act="att-today">Today</button><button class="ghost" data-act="att-next">Next day ›</button></div>
  <p class="small" style="margin-bottom:0">${esc(fmtDay(attDay))}: ${marked} of ${OPS.length} marked${Object.keys(counts).length ? " · " + STATUSES.filter((s) => counts[s]).map((s) => `${counts[s]} ${s.toLowerCase()}`).join(" · ") : ""}</p></div>
  ${!OPS.length ? '<p class="note">No operators on the roster yet. Add them in the Supervisor Panel under Standings &amp; Roster.</p>' : loading ? '<p class="me-empty">Loading…</p>' : `<ul class="list">${rows || '<li><div class="small">Nobody matches those filters.</div></li>'}</ul>
  <div class="me-save"><button class="ghost" data-act="att-present">Mark everyone shown as Present</button><button class="pri" data-act="att-save"${dirty ? "" : " disabled"}>${dirty ? `Save ${dirty} change${dirty === 1 ? "" : "s"}` : "Saved"}</button></div>`}</section>`;
}

/* ---------- report ---------- */
function repDates() {
  const t = etDay();
  if (repRange === "month") return [t.slice(0, 8) + "01", t];
  if (repRange === "lastmonth") { const first = t.slice(0, 8) + "01", end = addDays(first, -1); return [end.slice(0, 8) + "01", end]; }
  if (repRange === "30") return [addDays(t, -29), t];
  if (repRange === "90") return [addDays(t, -89), t];
  if (repRange === "year") return [t.slice(0, 4) + "-01-01", t];
  return [repFrom || addDays(t, -29), repTo || t];
}
async function loadRep() {
  const [from, to] = repDates();
  REP = { from, to, rows: null };
  render();
  try { const j = await api({ action: "att-list", from, to }); if (REP && REP.from === from && REP.to === to) REP.rows = j.rows; }
  catch (e) { toast(e.message); if (REP) REP.rows = []; }
  if (tab() === "report") render();
}
function repSummary() {
  const by = new Map();
  (REP.rows || []).forEach((r) => {
    if (!by.has(r.op)) { const o = OPS.find((x) => x.id === r.op); by.set(r.op, { op: r.op, name: o ? o.name : r.name, zone: o ? o.zone : r.zone, shift: o ? o.shift : r.shift, n: {}, total: 0, list: [] }); }
    const x = by.get(r.op); x.n[r.status] = (x.n[r.status] || 0) + 1; x.total++; x.list.push(r);
  });
  return [...by.values()].map((x) => ({ ...x, issues: x.total - (x.n.Present || 0) })).sort((a, b) => b.issues - a.issues || a.name.localeCompare(b.name));
}
function viewReport() {
  const [from, to] = repDates();
  if (!REP || REP.from !== from || REP.to !== to) { setTimeout(loadRep, 0); REP = { from, to, rows: null }; }
  const ranges = [["month", "This month"], ["lastmonth", "Last month"], ["30", "Last 30 days"], ["90", "Last 90 days"], ["year", "This year"], ["custom", "Custom"]];
  const head = `<div class="card"><div class="att-tools"><label>Range<select data-rep="range">${ranges.map(([k, l]) => `<option value="${k}"${k === repRange ? " selected" : ""}>${l}</option>`).join("")}</select></label>
  ${repRange === "custom" ? `<label>From<input type="date" data-rep="from" value="${esc(from)}"></label><label>To<input type="date" data-rep="to" value="${esc(to)}"></label>` : ""}</div>
  <p class="small" style="margin-bottom:0">${esc(fmtDay(from))} to ${esc(fmtDay(to))}</p></div>`;
  if (!REP.rows) return `<section><h2>Attendance report</h2>${head}<p class="me-empty">Loading…</p></section>`;
  const sum = repSummary();
  const cols = STATUSES.filter((c) => sum.some((x) => x.n[c]));
  const table = sum.length ? `<div class="tablewrap"><table class="rep"><thead><tr><th>Operator</th>${cols.map((c) => `<th class="num">${esc(c)}</th>`).join("")}<th class="num">On time %</th></tr></thead><tbody>
  ${sum.map((x) => `<tr class="pick" data-act="rep-op" data-op="${esc(x.op)}" tabindex="0"><td><strong>${esc(x.name)}</strong><div class="small">${esc(x.zone)} · ${esc(x.shift)}</div></td>${cols.map((c) => `<td class="num">${x.n[c] ? `<span class="${stCls(c)}">${x.n[c]}</span>` : '<span class="small">–</span>'}</td>`).join("")}<td class="num">${Math.round(100 * (x.n.Present || 0) / x.total)}%</td></tr>`).join("")}</tbody></table></div>` : '<p class="me-empty">No attendance logged in this range.</p>';
  const pick = repOp && sum.find((x) => x.op === repOp);
  const detail = pick ? `<div class="card" style="margin-top:16px"><h3>${esc(pick.name)}</h3><ul class="list">${pick.list.filter((r) => r.status !== "Present").sort((a, b) => b.day.localeCompare(a.day)).map((r) => `<li><div><span class="${stCls(r.status)}">${esc(r.status)}</span> <strong>${esc(fmtDay(r.day))}</strong>${r.note ? `<div class="small">${esc(r.note)}</div>` : ""}</div></li>`).join("") || '<li><div class="small">Present every day logged. 👍</div></li>'}</ul></div>` : "";
  return `<section><h2>Attendance report</h2><p class="lead">Totals from your daily log, worst first. Tap a name to see their dates and notes.</p>${head}
  <div class="card" style="margin-top:16px">${table}${sum.length ? '<div class="row"><button class="ghost" data-act="csv">Download CSV</button></div>' : ""}</div>${detail}</section>`;
}
function downloadCsv() {
  const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [["Date", "Operator", "Zone", "Shift", "Status", "Note"].join(",")];
  (REP.rows || []).slice().sort((a, b) => a.day.localeCompare(b.day) || a.name.localeCompare(b.name)).forEach((r) => lines.push([r.day, r.name, r.zone, r.shift, r.status, r.note].map(q).join(",")));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
  a.download = `attendance ${REP.from} to ${REP.to}.csv`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------- shell ---------- */
function render() {
  const t = tab();
  let body;
  if (state === "checking" || state === "loading") body = '<p class="me-empty">Loading…</p>';
  else if (state === "out") body = '<div class="card" style="max-width:460px"><h2>Sign in</h2><p class="small">Sign in with your work email to open your tools.</p><button class="pri" data-act="signin">Sign in</button></div>';
  else if (state === "denied") body = '<div class="card" style="max-width:460px"><h2>🔒 Private page</h2><p>This page is private.</p><p><a href="/index.html">Go to the IMAP Board</a></p></div>';
  else if (state === "error") body = `<div class="card" style="max-width:520px"><p>${esc(err)}</p><button class="pri" data-act="reload">Try again</button></div>`;
  else body = t === "att" ? viewAtt() : t === "report" ? viewReport() : viewTodo();
  const ok = state === "ok";
  const ae = document.activeElement, keep = ae && ae.dataset && ae.dataset.att === "q" ? ae.selectionStart : null;
  root.innerHTML = `<header class="top"><div class="wrap"><div class="me-top"><div class="brand"><a href="/index.html" aria-label="IMAP Board"><img class="logo" src="/logo.png" alt="Incident Clear logo" width="72" height="46"></a><div><h1>My Tools <span class="me-lock">🔒 Only you</span></h1><p>${ME ? esc(ME.email) : "Private"}</p></div></div>
  <div class="acts">${ok ? '<a class="btn refresh navlink" href="/supervisor.html" style="display:inline-flex;align-items:center;text-decoration:none">Supervisor Panel</a>' : ""}${ME ? '<button class="refresh" data-act="signout">Sign out</button>' : ""}</div></div></div>
  ${ok ? `<nav class="tabs" aria-label="My tools">${TABS.map(([k, l]) => `<a href="#${k}"${k === t ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>` : ""}</header><div class="chev"></div>
  <main class="band"><div class="wrap">${body}</div></main>`;
  if (keep !== null) { const el = root.querySelector('[data-att="q"]'); if (el) { el.focus(); el.setSelectionRange(keep, keep); } }
}

async function boot() {
  ME = await currentUser();
  if (!ME) { state = "out"; render(); return; }
  if (!ME.work) { state = "denied"; render(); return; }
  state = "loading"; render();
  try {
    const j = await api({ action: "load" });
    TASKS = j.tasks || []; OPS = j.ops || [];
    state = "ok";
  } catch (e) { if (state !== "denied") { state = "error"; err = e.message; } }
  await refreshPush();
  render();
}

/* ---------- events ---------- */
root.addEventListener("click", async (e) => {
  const q = e.target.closest("[data-q]");
  if (q) {
    const f = q.closest("form"), inp = f.querySelector('[name="remindAt"]'), d = quickTime(q.dataset.q);
    inp.value = d ? toLocalInput(d.toISOString()) : "";
    const due = f.querySelector('[name="due"]'); if (d && !due.value) due.value = etDay(d);
    return;
  }
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const a = b.dataset.act, id = b.dataset.id;
  if (a === "signin") { b.disabled = true; startLogin().catch(() => { b.disabled = false; toast("Couldn't open sign-in. Try again."); }); return; }
  if (a === "signout") { signOut(); return; }
  if (a === "reload") { boot(); return; }
  if (a === "push-on") { pushOn(); return; }
  if (a === "toggle-done") { showDone = !showDone; render(); return; }
  if (a === "edit") { editing = id; render(); const f = root.querySelector(`form[data-id="${CSS.escape(id)}"] input`); if (f) f.focus(); return; }
  if (a === "cancel") { editing = null; render(); return; }
  if (a === "done") {
    const t = TASKS.find((x) => x.id === id); if (!t) return;
    const want = !t.done; t.done = want; render();
    try { const j = await api({ action: "task-done", id, done: want }); Object.assign(t, j.task); if (j.rolled) toast("Done. Next one: " + (t.due ? fmtDay(t.due) : fmtWhen(t.remindAt))); else if (want) toast("Nice, done ✓"); }
    catch (err) { t.done = !want; toast(err.message); }
    render(); return;
  }
  if (a === "del") {
    if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Delete?"; setTimeout(() => { if (b.isConnected) { b.dataset.sure = ""; b.textContent = "✕"; } }, 3000); return; }
    const keep = TASKS; TASKS = TASKS.filter((x) => x.id !== id); render();
    try { await api({ action: "task-del", id }); toast("Task deleted"); } catch (err) { TASKS = keep; toast(err.message); render(); }
    return;
  }
  if (a === "att-prev" || a === "att-next" || a === "att-today") {
    if (Object.keys(attDirty).length && !confirm("You have unsaved attendance changes. Leave this day without saving?")) return;
    attDay = a === "att-today" ? etDay() : addDays(attDay, a === "att-prev" ? -1 : 1); attLoadedFor = ""; render(); return;
  }
  if (a === "att-present") {
    let n = 0;
    OPS.filter((o) => (!attZone || o.zone === attZone) && (!attShift || o.shift === attShift) && (!attQ || low(o.name).includes(low(attQ)))).forEach((o) => { if (!attCur(o).status) { attDirty[o.id] = { status: "Present", note: "" }; n++; } });
    toast(n ? `${n} marked Present. Tap Save.` : "Everyone shown is already marked"); render(); return;
  }
  if (a === "att-save") {
    const entries = Object.entries(attDirty).map(([op, c]) => { const o = OPS.find((x) => x.id === op) || {}; return { op, status: c.status, note: c.note, name: o.name, zone: o.zone, shift: o.shift }; });
    if (!entries.length) return;
    b.disabled = true; b.textContent = "Saving…";
    try { await api({ action: "att-set", day: attDay, entries }); toast(`Saved attendance for ${fmtDay(attDay)}`); REP = null; await loadAtt(attDay); }
    catch (err) { toast(err.message); render(); }
    return;
  }
  if (a === "rep-op") { repOp = repOp === b.dataset.op ? "" : b.dataset.op; render(); return; }
  if (a === "csv") { downloadCsv(); return; }
});
root.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("tr[data-act]")) e.target.click(); });
root.addEventListener("change", (e) => {
  const el = e.target, k = el.dataset.att, r = el.dataset.rep;
  if (k === "note") return;
  if (k === "status") {
    const o = OPS.find((x) => x.id === el.dataset.op); if (!o) return;
    const c = { ...attCur(o) }; c[k] = el.value;
    if (k === "status" && (!el.value || el.value === "Present")) c.note = "";
    const saved = ATT[o.id] || { status: "", note: "" };
    if (c.status === saved.status && (c.note || "") === (saved.note || "")) delete attDirty[o.id]; else attDirty[o.id] = c;
    render();
    if (k === "status" && c.status && c.status !== "Present") { const n = root.querySelector(`[data-att="note"][data-op="${CSS.escape(o.id)}"]`); if (n) n.focus(); }
    return;
  }
  if (k === "day") {
    if (!el.value) return;
    if (Object.keys(attDirty).length && !confirm("You have unsaved attendance changes. Leave this day without saving?")) { el.value = attDay; return; }
    attDay = el.value; attLoadedFor = ""; render(); return;
  }
  if (k === "zone") { attZone = el.value; render(); return; }
  if (k === "shift") { attShift = el.value; render(); return; }
  if (r === "range") { repRange = el.value; repOp = ""; if (repRange === "custom") { const [f, t] = repDates(); repFrom = f; repTo = t; } render(); return; }
  if (r === "from" || r === "to") { if (r === "from") repFrom = el.value; else repTo = el.value; repOp = ""; render(); return; }
});
function paintSave() {
  const b = root.querySelector('[data-act="att-save"]'), n = Object.keys(attDirty).length;
  if (b) { b.disabled = !n; b.textContent = n ? `Save ${n} change${n === 1 ? "" : "s"}` : "Saved"; }
}
root.addEventListener("input", (e) => {
  const el = e.target;
  if (el.dataset.att === "q") { attQ = el.value; render(); return; }
  if (el.dataset.att === "note") {
    // Notes update quietly while typing (no redraw), so tapping Save right after typing still works.
    const o = OPS.find((x) => x.id === el.dataset.op); if (!o) return;
    const c = { ...attCur(o), note: el.value }, saved = ATT[o.id] || { status: "", note: "" };
    if (c.status === saved.status && (c.note || "") === (saved.note || "")) delete attDirty[o.id]; else attDirty[o.id] = c;
    paintSave();
  }
});
root.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target; if (f.dataset.form !== "task") return;
  const d = new FormData(f), g = (k) => String(d.get(k) || "").trim();
  const rl = g("remindAt"), repeat = g("repeat");
  if (repeat !== "none" && !rl) { toast("Pick a reminder time for a repeating task"); f.querySelector('[name="remindAt"]').focus(); return; }
  const task = { id: f.dataset.id || "", title: g("title"), notes: g("notes"), due: g("due"), remindAt: rl ? new Date(rl).toISOString() : "", repeat, priority: d.get("high") ? "high" : "" };
  if (task.remindAt && !task.id && Date.parse(task.remindAt) < Date.now() - 60000) { toast("That reminder time has already passed"); return; }
  const btn = f.querySelector("button.pri"); btn.disabled = true;
  try {
    const j = await api({ action: "task-save", task });
    const i = TASKS.findIndex((x) => x.id === j.task.id);
    if (i >= 0) TASKS[i] = j.task; else TASKS.push(j.task);
    editing = null; toast(task.id ? "Task updated" : j.task.remindAt ? "Task added. Reminder set for " + fmtWhen(j.task.remindAt) : "Task added");
    render();
  } catch (err) { btn.disabled = false; toast(err.message); }
});
window.addEventListener("hashchange", () => { editing = null; render(); window.scrollTo(0, 0); });
window.addEventListener("beforeunload", (e) => { if (Object.keys(attDirty).length) { e.preventDefault(); e.returnValue = ""; } });
document.addEventListener("visibilitychange", async () => {
  if (document.visibilityState !== "visible" || state !== "ok" || editing) return;
  try { const j = await api({ action: "load" }); TASKS = j.tasks || []; OPS = j.ops || []; if (tab() === "todo") render(); } catch (_) {}
});
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
render();
boot();
