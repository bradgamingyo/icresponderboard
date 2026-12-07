import { queryItems, insertItem, patchItemFields, removeItem } from "/js/wix/items.js";
import { wixRequest, accessToken } from "/js/wix/client.js";
import { DAILY_Q } from "/daily-questions.js?v=dq1";
import { startLogin, currentUser, signOut, signInWithPassword, registerMember, verifyCode, sendReset, adminCreateAccount, preloadCaptcha, mountCaptchas, takeCaptcha } from "/js/auth.js?v=mx9469jm";

const C = {
  ops: "Operators", noms: "Nominations", oom: "OperatorOfMonth",
  scen: "SkillScenarios", resp: "SkillResponses", cb: "Comebacks", set: "BoardSettings",
  sup: "Supervisors", chat: "SupervisorChat", sug: "Suggestions", kudo: "Kudos", adj: "PointAdjustments", acct: "Accounts", att: "Attendance", dqc: "DailyChampions"
};
const CRIT = ["Attendance and dependability", "Professionalism", "Safety practices", "Teamwork", "Going above and beyond", "Positive attitude", "Contributions to improving IMAP"];
// Write-ups tab (Supervisor Panel) is hidden for now. Set to true to bring it back; all the code is still here.
const SHOW_WRITEUPS = false;
const MODE = ["sup", "admin"].includes(document.body.dataset.mode) ? document.body.dataset.mode : "main";
const TABS = MODE === "admin" ? [["noms", "Nominations"], ["month", "Operator of the Month"], ["comeback", "Most Improved"], ["judge", "Skill shout-outs"], ["kudos", "Kudos"], ["sugadmin", "Suggestions"], ["alerts", "Send alert"], ["points", "Points"], ["sups", "Supervisors"], ["accounts", "Accounts"], ["schedule", "Schedule"], ["passcodes", "Access"]] : MODE === "sup" ? [["nominate", "Nominate"], ["judge", "Skill judging"], ["suggest", "Suggestions inbox"], ["chat", "Supervisor Chat"], ["attendance", "Attendance"], ...(SHOW_WRITEUPS ? [["writeups", "Write-ups"]] : []), ["standings", "Standings & Roster"]] : [["month", "Operator of the Month"], ["skills", "Skill Challenge"], ["daily", "Daily Question"], ["ranks", "Standings"], ["comeback", "Most Improved Operator"], ["attendance", "Attendance"], ["fame", "Wall of Fame"], ["kudos", "Kudos"], ["teamchat", "Company Chat"], ["suggest", "Suggestions"], ["roster", "Roster"], ["schedule", "Schedule"]];
const MONTH_TABS = new Set(["month", "comeback", "skills", "judge", "nominate", "noms", "attendance", "standings", "points"]);
const DEFAULT_SETTINGS = { id: null, deadline: 25, codeHash: "", adminHash: "", zones: ["Triad", "Metro", "Greensboro"], shifts: ["Day", "Night"], points: { oom: 10, skill: 5, comeback: 5, nom: 1, att: 1, daily: 5, dqchamp: 10 } };

let S = null, loadError = "", status = "", busy = false, confirmKey = null, openScript = null;
let supHash = "";
try { supHash = sessionStorage.getItem("imap-sup") || ""; } catch (e) {}
let adminHash = "", showAdmin = false;
try { adminHash = sessionStorage.getItem("imap-admin") || ""; } catch (e) {}
let AUTH = "checking", ME = null, authErr = "";
const DEFAULT_ADMIN = "jbuchanan@incidentclear.com";
const emailList = (v) => [...new Set(String(v || "").toLowerCase().split(/[\s,;]+/).filter(Boolean))];
function adminEmails() { const l = emailList(S && S.settings.adminEmails); return l.length ? l : [DEFAULT_ADMIN]; }
const isAdmin = () => MODE !== "main" && !!S && !!ME && AUTH === "ok" && adminEmails().includes(ME.email);
const supOk = () => !!S && !!ME && AUTH === "ok" && (adminEmails().includes(ME.email) || S.sups.some((o) => o.email && o.email === ME.email));
const canAdmin = () => !!S && !!ME && AUTH === "ok" && adminEmails().includes(ME.email);
let editingProfile = false, profileNote = "", tabMenu = false;
const low = (x) => String(x || "").trim().toLowerCase();
function myOp() { return ME && S ? S.ops.find((o) => o.email && o.email === ME.email) || null : null; }
function mySup() { return ME && S ? S.sups.find((o) => o.email && o.email === ME.email) || null : null; }
function myName() { const s = mySup(), o = myOp(); return s ? s.name : o ? o.name : ""; }
function needsProfile() { return !!S && AUTH === "ok" && !mySup() && !myOp(); }
function viewProfile() {
  const o = myOp();
  const first = o ? (o.first || o.name.split(" ")[0]) : "";
  const last = o ? (o.last || o.name.split(" ").slice(1).join(" ")) : "";
  return `<section><h2>${o ? "Your profile" : "Set up your profile"}</h2><p class="lead">${o ? "Update your name, unit number, phone or bio." : "Welcome! Tell us who you are. Your name fills in automatically when you answer the Skill Challenge, give kudos or send a suggestion."}</p>${profileNote ? `<p class="note">${esc(profileNote)}</p>` : ""}<div class="card" style="max-width:520px"><form data-form="profile"><div class="f2"><label>First name<input name="first" required autocomplete="given-name" value="${esc(first)}"></label><label>Last name<input name="last" required autocomplete="family-name" value="${esc(last)}"></label></div><label>Unit number<input name="unit" required inputmode="numeric" autocomplete="off" placeholder="e.g. 360" value="${esc(o ? o.unit : "")}"></label><label>Phone number <span class="small">(optional, shows on your profile so coworkers can reach you)</span><input name="phone" type="tel" autocomplete="tel" placeholder="e.g. 336-555-0123" value="${esc(o ? o.phone || "" : "")}"></label><label>Bio <span class="small">(optional, up to 300 characters, shows on your profile)</span><textarea name="bio" rows="3" maxlength="300" placeholder="e.g. 5 years on the road, ask me about heavy-duty recoveries">${esc(o ? o.bio || "" : "")}</textarea></label><p class="small">Signed in as ${esc(ME ? ME.email : "")}</p><div class="row" style="margin-top:0"><button class="pri">${o ? "Save profile" : "Continue"}</button>${o ? '<button type="button" class="ghost" data-act="profile-cancel">Cancel</button>' : ""}</div></form></div>${o ? `<div class="card" style="max-width:520px;margin-top:16px"><h3>Phone alerts</h3><div class="push-row" id="push-row-prof">${pushRowHtml(true)}</div></div>` : ""}</section>`;
}async function initAuth() {
  ME = await currentUser();
  AUTH = !ME ? "out" : ME.work ? "ok" : "wrong";
}
let authMode = "in", authStateToken = "", authBusy = false, authInfo = "", authEmail = "", loginNeedsCap = false;
function viewAuth() {
  if (AUTH === "out") preloadCaptcha();
  setTimeout(mountCaptchas, 0);
  const on = (m) => authMode === m ? ' class="on"' : "";
  const tabs = `<div class="auth-tabs" role="tablist"><button type="button" data-act="auth-mode" data-m="in"${on("in")}>Sign in</button><button type="button" data-act="auth-mode" data-m="up"${on("up")}>Create account</button></div>`;
  const err = authErr ? `<p class="auth-err" role="alert">${esc(authErr)}</p>` : "";
  const info = authInfo ? `<p class="auth-info">${esc(authInfo)}</p>` : "";
  const dis = authBusy ? " disabled" : "";
  const emailIn = `<label>Work email<input name="email" type="email" required autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="name@incidentclear.com" value="${esc(authEmail)}"></label>`;
  const back = '<button type="button" class="linkbtn" data-act="auth-mode" data-m="in">Back to sign in</button>';
  let body;
  if (AUTH === "checking") body = '<p class="auth-wait">Checking your sign-in…</p>';
  else if (AUTH === "wrong") body = `<h2>Work email required</h2><p>You're signed in as <strong>${esc(ME && ME.email)}</strong>. This board is only for Incident Clear employees. Sign out, then sign in with your @incidentclear.com email.</p><button class="pri wide" data-act="signout">Sign out</button>`;
  else if (authMode === "verify") body = `<h2>Check your email</h2><p>We sent a verification code to <strong>${esc(authEmail)}</strong>. Enter it below to finish.</p>${err}<form data-form="auth-verify"><label>Verification code<input name="code" required inputmode="numeric" autocomplete="one-time-code"></label><button class="pri wide"${dis}>${authBusy ? "Checking…" : "Verify"}</button></form>${back}`;
  else if (authMode === "reset") body = `<h2>Reset your password</h2><p>Enter your work email and we'll send you a link to set a new password.</p>${err}<form data-form="auth-reset">${emailIn}<button class="pri wide"${dis}>${authBusy ? "Sending…" : "Send reset link"}</button></form>${back}`;
  else if (authMode === "pending") body = `<h2>Almost there</h2><p>Your account was created and is waiting for approval. You'll be able to sign in as soon as it's approved.</p>${back}`;
  else if (authMode === "up" && false) body = `${tabs}${err}<form data-form="auth-up"><div class="f2"><label>First name<input name="first" required autocomplete="given-name"></label><label>Last name<input name="last" required autocomplete="family-name"></label></div>${emailIn}<label>Create a password<input name="password" type="password" required minlength="6" autocomplete="new-password"></label><div class="cap-box"></div><button class="pri wide"${dis}>${authBusy ? "Creating account…" : "Create account"}</button></form>`;
  else body = `${err}${info}<form data-form="auth-in">${emailIn}<label>Password<input name="password" type="password" required autocomplete="current-password"></label>${loginNeedsCap ? '<div class="cap-box"></div>' : ""}<button class="pri wide"${dis}>${authBusy ? "Signing in…" : "Sign in"}</button></form><button type="button" class="linkbtn" data-act="auth-mode" data-m="reset">Forgot password?</button><p class="small" style="text-align:center;margin:2px 0 0">Need an account? Ask your supervisor.</p>`;
  return `<div class="auth-page"><div class="auth-card"><div class="auth-head"><img src="/logo.png" alt="Incident Clear" width="132" height="84"><h1>IMAP Recognition Board</h1><p>${MODE === "sup" ? "Supervisor Panel" : MODE === "admin" ? "Admin Panel" : "Recognizing the people who keep our roads clear"}</p></div><div class="auth-stripe"></div><div class="auth-body">${body}</div><p class="auth-foot">Incident Clear employees only · sign in with your @incidentclear.com email<br><span class="auth-cap">Protected by reCAPTCHA · Google <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Privacy</a> &amp; <a href="https://policies.google.com/terms" target="_blank" rel="noopener">Terms</a></span></p></div></div>`;
}
async function sha(t) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
// Keep the site's own page links (Board, Supervisor Panel, Admin Panel) in the same tab.
window.addEventListener("click", (e) => {
  if (e.defaultPrevented && e.button !== 0) return;
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest && e.target.closest("a[href]");
  if (!a || a.getAttribute("target") === "_blank") return;
  let url;
  try { url = new URL(a.getAttribute("href"), location.href); } catch (_) { return; }
  if (url.origin !== location.origin || !/\.html$/.test(url.pathname)) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (url.pathname === location.pathname) { if (url.hash !== location.hash) location.hash = url.hash; return; }
  location.assign(url.href);
}, true);const root = document.getElementById("root");
root.addEventListener("click", (e) => {
  const b = e.target.closest('[data-act="signin"],[data-act="signout"],[data-act="profile"],[data-act="profile-cancel"],[data-act="auth-mode"],[data-act="acct-reset"]');
  if (!b) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (b.dataset.act === "auth-mode") { if (authBusy) return; authMode = b.dataset.m || "in"; authErr = ""; authInfo = ""; render(); return; }
  if (b.dataset.act === "profile" || b.dataset.act === "profile-cancel") { editingProfile = b.dataset.act === "profile"; profileNote = ""; render(); window.scrollTo(0, 0); if (editingProfile && typeof refreshPushState === "function") refreshPushState(); return; }
  if (b.dataset.act === "acct-reset") {
    const em = b.dataset.email;
    b.disabled = true; b.textContent = "Sending…";
    sendReset(em).then(() => { b.textContent = "Reset email sent"; showPop({ t: "Reset email sent", m: em + " will get an email with a link to set a new password.", s: "Let them know to check their inbox (and junk folder)." }); })
      .catch(() => { b.disabled = false; b.textContent = "Send password reset"; setStatus("Couldn't send the reset email. Try again."); });
    return;
  }
  if (b.dataset.act === "signout") { try { localStorage.removeItem("imap-me"); } catch (_) {} signOut(); return; }
  b.disabled = true;
  startLogin().catch((err) => { authErr = "Couldn't open the sign-in page (" + (err && err.message || err) + "). Please try again."; render(); });
});
root.addEventListener("submit", (e) => {
  const f = e.target, kind = f.dataset.form || "";
  if (!kind.startsWith("auth-")) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (authBusy) return;
  const d = new FormData(f), g = (k) => String(d.get(k) || "").trim();
  const email = g("email").toLowerCase();
  if (email) authEmail = email;
  authErr = ""; authInfo = "";
  if (kind !== "auth-verify" && !email.endsWith("@incidentclear.com")) { authErr = "Use your @incidentclear.com work email."; render(); return; }
  const cap = takeCaptcha(f);
  if ((kind === "auth-up" || (kind === "auth-in" && loginNeedsCap)) && !cap) { authErr = "Tick the \u201cI'm not a robot\u201d box first."; render(); return; }
  const run = async () => {
    let r;
    if (kind === "auth-in") r = await signInWithPassword(email, d.get("password") || "", cap);
    else if (kind === "auth-up") r = await registerMember(email, d.get("password") || "", g("first"), g("last"), cap);
    else if (kind === "auth-verify") r = await verifyCode(g("code"), authStateToken);
    else { await sendReset(email); authMode = "in"; authInfo = "Check your email for a link to reset your password."; return ""; }
    if (r.state === "REDIRECT") return "keep";
    if (r.state === "REQUIRE_EMAIL_VERIFICATION") { authStateToken = r.stateToken; authMode = "verify"; }
    else if (r.state === "REQUIRE_OWNER_APPROVAL") authMode = "pending";
    else authErr = "Sign-in didn't finish. Please try again.";
    return "";
  };
  authBusy = true; render();
  run().then((k) => { if (k === "keep") return; authBusy = false; render(); })
    .catch((err) => { authBusy = false; authErr = (err && err.message) || String(err); if (kind === "auth-in" && /security check/i.test(authErr)) { loginNeedsCap = true; authErr = "Please tick the \u201cI'm not a robot\u201d box and sign in again."; } render(); });
});
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const now = new Date();
const thisMonth = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
let M = thisMonth;
try { M = sessionStorage.getItem("imap-month") || thisMonth; } catch (e) {}
const shift = (ym, d) => { let [y, m] = ym.split("-").map(Number); m += d; while (m < 1) { m += 12; y--; } while (m > 12) { m -= 12; y++; } return y + "-" + String(m).padStart(2, "0"); };
const mLabel = (ym) => { const [y, m] = ym.split("-").map(Number); return new Date(y, m - 1, 1).toLocaleString("en-US", { month: "long", year: "numeric" }); };
const op = (id) => S.ops.find((o) => o.id === id);
const opName = (id) => op(id)?.name || "(removed operator)";
const tab = () => location.hash.slice(1) === "messages" || TABS.some((t) => t[0] === location.hash.slice(1)) ? location.hash.slice(1) : TABS[0][0];
const splitList = (v) => String(v || "").split(",").map((x) => x.trim()).filter(Boolean);

/* ---------- data ---------- */
async function all(id) {
  const out = [];
  let skip = 0;
  for (let i = 0; i < 20; i++) {
    const page = await queryItems(id, { limit: 100, skip });
    out.push(...page.items);
    if (!page.hasNext) break;
    skip += 100;
  }
  return out;
}
async function load() {
  try {
    const [ops, noms, oom, scen, resp, cb, set, sups, chat, sug, kudos, adj, acct, att, dqc] = await Promise.all(Object.values(C).map(all));
    const st = set[0];
    S = {
      ops: ops.map((r) => ({ id: r._id, name: r.name || "", zone: r.zone || "", shift: r.shift || "", unit: String(r.unit ?? ""), email: String(r.email || "").trim().toLowerCase(), first: r.firstName || "", last: r.lastName || "", phone: r.phone || "", bio: r.bio || "", dqBest: Number(r.dqBest) || 0 })),
      sups: sups.map((r) => ({ id: r._id, name: r.name || "", zone: r.zone || "", shift: r.shift || "", title: r.title || "", phone: r.phone || "", email: String(r.email || "").trim().toLowerCase() })).sort((a, b) => a.name.localeCompare(b.name)),
      chat: chatRows(chat),
      dqc: dqc.filter((r) => r.operatorId).map((r) => ({ id: r._id, month: r.month || "", op: r.operatorId, correct: Number(r.correct) || 0, answered: Number(r.answered) || 0 })),
      att: att.map((r) => ({ id: r._id, op: r.operatorId, month: r.month || "", status: r.status || "clean" })),
      acct: acct.map((r) => ({ id: r._id, email: String(r.email || "").trim().toLowerCase(), name: r.name || "", first: r.firstSeen || "", last: r.lastSeen || "", pwOk: !!r.passwordChanged, spSeen: !!r.specialSeen, presence: r.presence || "" })),
      adj: adj.map((r) => ({ id: r._id, op: r.operatorId, pts: Number(r.points) || 0, reason: r.reason || "", month: r.month || "", at: r.createdAt || "" })).sort((a, b) => String(b.at).localeCompare(String(a.at))),
      kudos: kudos.map((r) => ({ id: r._id, from: r.fromName || "", to: r.toName || "", text: r.message || "", at: r.postedAt || "" })).sort((a, b) => String(b.at).localeCompare(String(a.at))),
      sug: sug.map((r) => ({ id: r._id, name: r.name || "", cat: r.category || "", text: r.suggestion || "", at: r.submittedAt || "", status: r.status || "New", note: r.supervisorNote || "", assigned: r.assignedTo || "" })).sort((a, b) => String(b.at).localeCompare(String(a.at))),
      noms: noms.map((r) => ({ id: r._id, kudo: r.kudoId || "", prog: r.program, month: r.month, op: r.operatorId, by: r.nominatedBy || "", reason: r.reason || "", crit: String(r.criteria || "").split(" | ").filter(Boolean) })),
      oom: oom.map((r) => ({ id: r._id, month: r.month, zone: r.zone, shift: r.shift, op: r.operatorId, announced: !!r.announced, by: r.announcedBy || "" })),
      scen: scen.map((r) => ({ id: r._id, month: r.month, title: r.title || "", text: r.situation || "", scene: r.scene || "", release: r.releaseAt || "", resp: [] })),
      cb: cb.map((r) => ({ id: r._id, kudo: r.kudoId || "", month: r.month, op: r.operatorId, area: r.area || "", before: r.lastMonth || "", after: r.thisMonth || "", win: !!r.winner })),
      settings: st ? {
        id: st._id,
        zones: splitList(st.zones).length ? splitList(st.zones) : DEFAULT_SETTINGS.zones,
        shifts: splitList(st.shifts).length ? splitList(st.shifts) : DEFAULT_SETTINGS.shifts,
        codeHash: st.supervisorCodeHash || "",
        deadline: st.nominationDeadline || 25,
        adminHash: st.adminCodeHash || "",
        schedUrl: st.scheduleUrl || "",
        adminEmails: st.adminEmails || "", blocked: emailList(st.blockedEmails),
        lastBackupAt: st.lastBackupAt || "", lastBackupItems: Number(st.lastBackupItems) || 0,
        points: { oom: st.pointsOom ?? 10, skill: st.pointsSkill ?? 5, comeback: st.pointsComeback ?? 5, nom: st.pointsNomination ?? 1, att: st.pointsAttendance ?? 1, daily: st.pointsDaily ?? 5, dqchamp: st.pointsDqChamp ?? 10 }
      } : structuredClone(DEFAULT_SETTINGS)
    };
    for (const r of resp) {
      const s = S.scen.find((x) => x.id === r.scenarioId);
      if (s) s.resp.push({ id: r._id, op: r.operatorId, text: r.response || "", score: typeof r.score === "number" ? r.score : null, shout: !!r.shoutOut, judge: r.judgedBy || "", diagram: r.diagram || "", at: r.submittedAt || "", kudo: r.kudoId || "" });
    }
    try { S.dq = await loadDQ(dqFrom()); } catch (_) { S.dq = []; }
    loadError = "";
    if (AUTH === "ok" && ME && !acctTracked) { acctTracked = true; trackAccount(); }
    if (notifSeen === null) setTimeout(pollNotifs, 0);
    if (dmSeen === null) setTimeout(pollDMs, 0);
    if (!CCM.length) setTimeout(pollCC, 0);
  } catch (e) {
    loadError = "The board couldn't load. Check your connection and tap Refresh.";
  }
  render();
}
async function save(fn, okMsg = "Saved") {
  const pop = pendingPop;
  pendingPop = null;
  if (busy) return;
  busy = true; confirmKey = null; setStatus("Saving…");
  let done = false;
  try { await fn(); setStatus(okMsg); done = true; }
  catch (e) { setStatus("Couldn't save. Tap Refresh and try again."); }
  busy = false; render();
  if (done && pop) showPop(pop);
}

/* ---------- views ---------- */
function supScope() {
  if (isAdmin()) return null;
  const su = mySup();
  if (!su) return null;
  const zAll = !su.zone || /^all/i.test(su.zone), sAll = !su.shift || /^all/i.test(su.shift);
  return zAll && sAll ? null : { zone: zAll ? "" : su.zone, shift: sAll ? "" : su.shift };
}
function scopeOk(o) {
  const sc = supScope();
  if (!sc || !o) return true;
  const zUn = !o.zone || o.zone === "Unassigned", sUn = !o.shift || o.shift === "Unassigned";
  return (!sc.zone || zUn || o.zone === sc.zone) && (!sc.shift || zUn || sUn || o.shift === sc.shift);
}
const crewOk = (o) => MODE !== "sup" || scopeOk(o);
function scopeNote() {
  const sc = MODE === "sup" ? supScope() : null;
  return sc ? `<p class="note">Showing your crew only: <strong>${esc([sc.zone, sc.shift ? sc.shift + " shift" : ""].filter(Boolean).join(" · "))}</strong>.</p>` : "";
}
const opOptions = (sel, filter) => '<option value="">Choose operator…</option>' + S.ops.filter(crewOk).filter(filter || (() => true)).sort((a, b) => a.name.localeCompare(b.name)).map((o) => `<option value="${esc(o.id)}"${o.id === sel ? " selected" : ""}>${esc(o.name)} · ${esc(o.zone)} ${esc(o.shift)}</option>`).join("");
const critTags = (c) => c && c.length ? `<div class="small">${c.map(esc).join(" · ")}</div>` : "";
const noRoster = () => S.ops.length ? "" : '<p class="note">No operators yet. Add your crew under <a href="/supervisor.html#standings">Standings &amp; Roster</a> in the Supervisor Panel first.</p>';
const delBtn = (key, label) => `<button class="ghost" data-act="del" data-key="${esc(key)}">${confirmKey === key ? "Tap again to confirm" : esc(label)}</button>`;

function radioScript(name) {
  return `Attention all units, attention all units. We'd like to take a moment to congratulate one of our own.

Congratulations to ${name}, this month's IMAP Operator of the Month!

${name}, your hard work, your commitment to safety and the way you take care of everyone out on the road have not gone unnoticed. You set the standard for all of us.

Congratulations, ${name}, and thank you for everything you do. Keep up the great work and stay safe out there!`;
}function shoutScript(kind, name, detail) {
  return kind === "skill"
    ? `Attention all units. This month's Roadway Skill Challenge shout-out goes to ${name} for the safest, most effective response to "${detail}". Great example for everyone. Keep it up!`
    : `Attention all units. This month's Most Improved Operator is ${name}, for the biggest improvement in ${detail}. Hard work pays off. Congratulations!`;
}
const chatRows = (rows) => rows.map((r) => ({ id: r._id, author: r.author || "", text: r.message || "", at: r.sentAt || "" })).sort((a, b) => String(a.at).localeCompare(String(b.at)));
const chatName = () => myName();
const fmtAt = (iso) => iso ? new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "";
const supByField = () => `<input type="hidden" name="by" value="${esc(myName())}"><p class="small signed-as">Signing as <strong>${esc(myName() || "—")}</strong></p>`;
function msgsHtml() {
  const me = chatName();
  const msgs = S.chat.slice(-300);
  return msgs.length ? msgs.map((m) => `<div class="msg${m.author === me ? " mine" : ""}"><div class="meta"><strong>${esc(m.author)}</strong><span>${esc(fmtAt(m.at))}</span>${isAdmin() ? delBtn("msg|" + m.id, "Delete") : ""}</div><div class="body">${esc(m.text)}</div></div>`).join("") : '<p class="small">No messages yet. Start the conversation.</p>';
}
function viewChat() {
  if (!supOk()) return viewLocked("chat");
  const me = chatName();
  const names = S.sups.map((s) => s.name);
  if (isAdmin()) names.push("Program lead");
  return `<section><h2>Supervisor Chat</h2><p class="lead">A place for supervisors to talk through nominations, winners and anything else about the program. New messages show up here on their own, and you get a heads-up with an unread count anywhere else on the board.</p>
  <div class="card"><div class="msgs" id="msgs">${msgsHtml()}</div>
  <form data-form="chat" class="chatform"><input type="hidden" name="author" value="${esc(myName())}"><p class="small signed-as">Posting as <strong>${esc(myName())}</strong></p>
  <label>Message<textarea name="text" required rows="3" placeholder="Type a message"></textarea></label><button class="pri">Send</button></form></div></section>`;
}
const SEEN_KEY = "imap-chat-seen";
function chatSeen() { try { return localStorage.getItem(SEEN_KEY) || ""; } catch (_) { return ""; } }
function markChatSeen() { const last = S && S.chat[S.chat.length - 1]; if (!last) return; try { if (String(last.at) > chatSeen()) localStorage.setItem(SEEN_KEY, String(last.at)); } catch (_) {} }
function unreadChat() { if (!S || !supOk()) return 0; const seen = chatSeen(), me = chatName(); return S.chat.filter((m) => m.author !== me && String(m.at) > seen).length; }
function chatBadge() { const n = unreadChat(); return `<span class="cbadge" data-chatbadge aria-label="${n} unread"${n ? "" : " hidden"}>${n > 99 ? "99+" : n}</span>`; }
function updateChatBadges() {
  const n = unreadChat();
  document.querySelectorAll("[data-chatbadge]").forEach((el) => { el.hidden = !n; el.textContent = n > 99 ? "99+" : String(n); el.setAttribute("aria-label", n + " unread"); });
  document.title = document.title.replace(/^\(\d+\+?\) /, "");
  if (n) document.title = `(${n > 99 ? "99+" : n}) ` + document.title;
}
function chatToast(m, count) {
  let w = document.getElementById("chat-toast");
  if (!w) { w = document.createElement("div"); w.id = "chat-toast"; w.className = "chat-toast"; w.setAttribute("role", "status"); document.body.appendChild(w); }
  const href = MODE === "sup" ? "#chat" : "/supervisor.html#chat";
  const text = m.text.length > 90 ? m.text.slice(0, 90) + "…" : m.text;
  w.innerHTML = `<a href="${href}" class="ct-link"><span class="ct-ic" aria-hidden="true">💬</span><span><strong>${count > 1 ? count + " new messages" : "New message from " + esc(m.author)}</strong><span class="ct-text">${esc(text)}</span></span></a><button type="button" class="ct-x" aria-label="Dismiss">✕</button>`;
  w.hidden = false;
  w.querySelector(".ct-x").onclick = () => { w.hidden = true; };
  w.querySelector(".ct-link").onclick = () => { w.hidden = true; };
  clearTimeout(chatToast.t);
  chatToast.t = setTimeout(() => { w.hidden = true; }, 9000);
}
async function pollChat() {
  if (!S || !supOk() || busy || AUTH !== "ok") return;
  try {
    const rows = chatRows(await all(C.chat));
    if (!chatSeen()) { S.chat = rows; markChatSeen(); return; }
    if (rows.length === S.chat.length && (rows[rows.length - 1] || {}).id === (S.chat[S.chat.length - 1] || {}).id) return;
    const known = new Set(S.chat.map((m) => m.id)), me = chatName();
    const fresh = rows.filter((m) => !known.has(m.id) && m.author !== me);
    S.chat = rows;
    const el = tab() === "chat" ? document.getElementById("msgs") : null;
    if (el) {
      const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      el.innerHTML = msgsHtml();
      if (atBottom || !fresh.length) el.scrollTop = el.scrollHeight;
      if (document.visibilityState === "visible") markChatSeen();
    } else if (fresh.length) chatToast(fresh[fresh.length - 1], fresh.length);
    updateChatBadges();
  } catch (e) {}
}
(function chatLoop() {
  const wait = tab() === "chat" || tab() === "messages" || tab() === "teamchat" ? 5000 : 20000;
  setTimeout(() => { (document.visibilityState === "visible" ? Promise.all([pollChat(), pollNotifs(), pollDMs(), pollCC()]) : Promise.resolve()).finally(chatLoop); }, wait);
})();
const SUG_CATS = ["Equipment & trucks", "Safety", "Scheduling", "Training", "Morale & recognition", "Other"];
const SUG_STATUS = ["New", "Under review", "Planned", "Done", "Not planned"];
function viewSuggest() {
  const form = `<div class="card"><h3>Share a suggestion</h3><p class="small">Got an idea to make IMAP better? Only supervisors can read what you send. Leave the box unchecked to stay anonymous.</p><form data-form="sug"><label class="check"><input type="checkbox" name="name" value="${esc(myName())}"> Include my name (${esc(myName())})</label><label>Topic<select name="cat">${SUG_CATS.map((c) => `<option>${esc(c)}</option>`).join("")}</select></label><label>Your suggestion<textarea name="text" required rows="5" placeholder="What's the problem, and how would you fix it?"></textarea></label><button class="pri">Send suggestion</button></form></div>`;
  if (MODE !== "sup" || !supOk()) return `<section><h2>Suggestions</h2><p class="lead">Your ideas go straight to the supervisors.</p><div style="max-width:640px">${form}</div></section>`;
  const fresh = S.sug.filter((s) => s.status === "New").length;
  const inbox = S.sug.length ? `<ul class="list">${S.sug.map((s) => `<li><div><strong>${esc(s.name || "Anonymous")}</strong> <span class="small">${esc(s.cat)} · ${esc(fmtAt(s.at))}</span>${s.assigned ? ` <span class="tag">· Assigned to ${esc(s.assigned)}</span>` : ' <span class="small">· Unassigned</span>'}<div style="white-space:pre-wrap;margin-top:4px">${esc(s.text)}</div>
  <form data-form="sug-review" data-id="${esc(s.id)}" style="margin-top:10px"><div class="f2"><label>Status<select name="status">${SUG_STATUS.map((x) => `<option${x === s.status ? " selected" : ""}>${x}</option>`).join("")}</select></label>${supByField()}</div><label>Supervisor notes<textarea name="note" rows="2">${esc(s.note)}</textarea></label><div class="row" style="margin-top:0"><button>Save</button>${isAdmin() ? delBtn("sug|" + s.id, "Delete") : ""}</div></form></div></li>`).join("")}</ul>` : '<p class="small">No suggestions yet.</p>';
  return `<section><h2>Suggestions</h2><p class="lead">Your ideas go straight to the supervisors.</p><div class="two"><div class="card"><h3>Inbox · ${fresh} new</h3><p class="small">Only visible to supervisors.</p>${inbox}</div>${form}</div></section>`;
}
const certMine = (name) => { if (isAdmin()) return true; const me = myOp(); return !!me && low(me.name) === low(name); };
const certBtn = (award, name, sub, month) => !certMine(name) ? "" : `<button data-act="cert" data-award="${esc(award)}" data-name="${esc(name)}" data-sub="${esc(sub || "")}" data-month="${esc(month)}">Certificate</button>`;
function showCert(d) {
  let w = document.getElementById("cert");
  if (!w) { w = document.createElement("div"); w.id = "cert"; w.className = "cert-wrap"; document.body.appendChild(w); }
  w.hidden = false;
  w.innerHTML = `<div class="cert-actions"><button class="pri" data-cert="print">Print or save as PDF</button><button data-cert="close">Close</button></div>
  <div class="cert"><img src="/logo.png" alt="Incident Clear logo" class="cert-logo"><div class="cert-kicker">Certificate of Recognition</div><div class="cert-award">${esc(d.award)}</div><div class="cert-pre">Proudly presented to</div><div class="cert-name">${esc(d.name)}</div>${d.sub ? `<div class="cert-sub">${esc(d.sub)}</div>` : ""}<div class="cert-body">In recognition of outstanding professionalism, dedication to roadway safety and commitment to everyone we serve on the road.</div>
  <div class="cert-foot"><div class="cert-month">${esc(mLabel(d.month))}</div><div class="cert-sign"><div class="sig">David Hahne</div><div class="line"></div><div><strong>David Hahne</strong><br>Project Manager</div></div></div></div>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-cert]");
  if (!b) return;
  if (b.dataset.cert === "print") { try { window.print(); } catch (_) {} }
  else { const w = document.getElementById("cert"); if (w) w.hidden = true; }
});
function deadlineBanner() {
  const [y, m] = M.split("-").map(Number);
  const day = Math.min(S.settings.deadline || 25, new Date(y, m, 0).getDate());
  const close = new Date(y, m - 1, day, 23, 59, 59);
  const today = new Date();
  const label = close.toLocaleDateString("en-US", { month: "long", day: "numeric" });
  if (close < today) return `<p class="note">Nominations for ${esc(mLabel(M))} closed on ${esc(label)}.</p>`;
  if (today < new Date(y, m - 1, 1)) return `<p class="note">Nominations for ${esc(mLabel(M))} close ${esc(label)}.</p>`;
  const days = Math.ceil((close - today) / 86400000);
  return `<p class="note deadline">Nominations for ${esc(mLabel(M))} close <strong>${esc(label)}</strong>${days <= 1 ? ". Today is the last day!" : `. ${days} days left.`}</p>`;
}
function viewFame() {
  const months = [...new Set([...S.oom.map((x) => x.month), ...S.cb.filter((c) => c.win).map((c) => c.month), ...S.scen.filter((s) => s.resp.some((r) => r.shout)).map((s) => s.month), ...attMilestones().map((x) => x.month), ...(S.dqc || []).map((x) => x.month)])].filter(Boolean).sort().reverse();
  const head = `<section><h2>Wall of Fame</h2><p class="lead">Every operator who's been recognized, month by month.</p>`;
  if (!months.length) return head + '<div class="card empty"><p>The first winners will show up here once they\'re picked.</p></div></section>';
  return head + months.map((m) => {
    const items = [];
    S.oom.filter((x) => x.month === m).forEach((x) => items.push(["Operator of the Month", `${x.zone} · ${x.shift} shift`, x.op]));
    S.cb.filter((x) => x.month === m && x.win).forEach((x) => items.push(["Most Improved Operator", x.area, x.op]));
    S.scen.filter((s) => s.month === m).forEach((s) => s.resp.filter((r) => r.shout).forEach((r) => items.push(["Skill Challenge shout-out", s.title, r.op])));
    (S.dqc || []).filter((x) => x.month === m).forEach((x) => items.push(["Daily Question Champion", `${x.correct} correct answers`, x.op]));
    attMilestones().filter((x) => x.month === m).forEach((x) => items.push([`Perfect Attendance · ${x.level}`, `${x.n} months in a row`, x.op]));
    return `<h3 class="fame-month">${esc(mLabel(m))}</h3><div class="grid">${items.map(([award, sub, id]) => `<div class="card fame"><div class="tag">${esc(award)}</div><div class="name">${esc(opName(id))}</div>${sub ? `<div class="small">${esc(sub)}</div>` : ""}<div class="row">${certBtn(award, opName(id), sub, m)}</div></div>`).join("")}</div>`;
  }).join("") + "</section>";
}
const ATT_LEVELS = [[12, "Platinum"], [6, "Gold"], [3, "Silver"], [1, "Bronze"]];
const ATT_REWARDS = [
  ["Bronze", "1 clean month", "A badge next to your name and a spot in the monthly Perfect Attendance kudos."],
  ["Silver", "3 months in a row", "A personal thank-you from David Hahne, Project Manager."],
  ["Gold", "6 months in a row", "Pick a perk: first pick on shift swaps or holiday requests, or choose a week's Skill Challenge scenario."],
  ["Platinum", "12 months in a row", "A certificate signed by management, a permanent spot on the Wall of Fame, and a chance to bring a problem and fix straight to management."]
];
const attLevel = (n) => (ATT_LEVELS.find(([k]) => n >= k) || [0, ""])[1];
const attRec = (opId, m) => (S.att || []).find((x) => x.op === opId && x.month === m);
// Every month counts as Clean automatically once it's over. Supervisors only mark Late, Called out or Saver.
const ATT_START = "2026-12";
const nowMonth = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
function attSt(opId, m) { const r = attRec(opId, m); if (r) return r.status; return m >= ATT_START && m < nowMonth() ? "clean" : ""; }
function attStreak(opId, m) {
  let n = 0, cur = m;
  for (let i = 0; i < 240; i++) { const st = attSt(opId, cur); if (!st || st === "missed") break; if (st !== "late") n++; cur = shift(cur, -1); }
  return n;
}
const attNow = (opId) => attSt(opId, M) ? attStreak(opId, M) : attStreak(opId, shift(M, -1));
function attMonths(year) { const out = []; let m = ATT_START; const end = nowMonth(); while (m <= end) { if (!year || m.startsWith(year)) out.push(m); m = shift(m, 1); } return out; }
const attSaverUsed = (opId, year, except) => (S.att || []).some((x) => x.op === opId && x.status === "saver" && x.month.startsWith(year) && x.month !== except);
function attBadge(n) {
  const lv = attLevel(n);
  return lv ? `<span class="att-badge att-${lv.toLowerCase()}">${lv} · ${n} mo</span>` : "";
}
function attMilestones() {
  const out = [];
  S.ops.forEach((o) => attMonths().forEach((m) => { const st = attSt(o.id, m); if (st !== "clean" && st !== "saver") return; const n = attStreak(o.id, m); if (n === 6 || (n >= 12 && n % 12 === 0)) out.push({ op: o.id, month: m, n, level: attLevel(n) }); }));
  return out;
}
function attTeams(m) {
  const g = {};
  S.ops.forEach((o) => { const k = o.zone + " · " + o.shift + " shift"; (g[k] = g[k] || []).push(o); });
  return Object.entries(g).filter(([, list]) => list.length > 1 && list.every((o) => attSt(o.id, m) === "clean")).map(([k]) => k);
}
function attRewardsCard() {
  return `<div class="card how"><h3>Levels</h3><ul class="list att-levels">${ATT_REWARDS.map(([lv, need]) => `<li><div><span class="att-badge att-${lv.toLowerCase()}">${lv}</span> <strong>${esc(need)}</strong></div></li>`).join("")}</ul>
  <p class="small" style="margin-top:12px">Every month counts as clean automatically unless a supervisor marks a late arrival or a call-out. Approved time off, sick days with a note and family emergencies don't break a streak. A month with a late arrival doesn't add to your streak, but it doesn't reset it either. Each clean month also adds ${S.settings.points.att || 0} point${(S.settings.points.att || 0) === 1 ? "" : "s"} to the yearly standings. Once a year, a supervisor can use a streak saver so one rough month doesn't break your streak.</p></div>`;
}
function viewAttMain() {
  const me = myOp();
  const mine = me ? attNow(me.id) : 0;
  const next = ATT_LEVELS.slice().reverse().find(([k]) => k > mine);
  const board = S.ops.map((o) => ({ o, n: attNow(o.id) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n || a.o.name.localeCompare(b.o.name));
  const teams = attTeams(attRec(me ? me.id : "", M) || S.ops.some((o) => attRec(o.id, M)) ? M : shift(M, -1));
  return `<section><h2>Perfect Attendance</h2><p class="lead">Every clean month builds your streak. The longer the streak, the bigger the recognition.</p>
  <div class="two"><div>${me ? `<div class="card att-me"><div class="small">Your streak</div><div class="att-big">${mine} month${mine === 1 ? "" : "s"}</div>${attBadge(mine) || '<p class="small">Your first clean month starts your streak.</p>'}${next ? `<p class="small" style="margin-top:8px">${next[0] - mine} more clean month${next[0] - mine === 1 ? "" : "s"} to reach <strong>${next[1]}</strong>.</p>` : '<p class="small" style="margin-top:8px">You\'re at the top level. Keep it going!</p>'}${mine >= 12 ? `<div class="row">${certBtn("Perfect Attendance · Platinum", me.name, mine + " months in a row", M)}</div>` : ""}</div>` : ""}
  ${teams.length ? `<div class="card" style="margin-top:16px"><h3>Team streaks</h3><p class="small">Every operator on these teams had a clean month.</p><ul class="list">${teams.map((t) => `<li><strong>${esc(t)}</strong></li>`).join("")}</ul></div>` : ""}
  <div class="card" style="margin-top:16px"><h3>Current streaks</h3>${board.length ? `<ul class="list">${board.map(({ o, n }) => `<li><div><strong>${esc(o.name)}</strong> ${attBadge(n)}<div class="small">${esc(o.zone)} · ${esc(o.shift)}</div></div></li>`).join("")}</ul>` : '<p class="small">Streaks show up here once supervisors mark the first month.</p>'}</div></div>
  ${attRewardsCard()}</div></section>`;
}
function viewAttSup() {
  if (!supOk()) return viewLocked("panel");
  const y = M.slice(0, 4);
  const ops = S.ops.filter(scopeOk).sort((a, b) => (a.zone + a.shift + a.name).localeCompare(b.zone + b.shift + b.name));
  const flagged = ops.filter((o) => { const r = attRec(o.id, M); return r && r.status !== "clean"; }).length;
  const future = M > nowMonth(), current = M === nowMonth();
  const kudoTo = `Perfect Attendance · ${mLabel(M)}`;
  const posted = S.kudos.some((k) => k.to === kudoTo);
  const teams = attTeams(M);
  const btn = (o, st, label, rec, dis) => `<button type="button" class="att-opt att-opt-${st}" data-act="att" data-op="${esc(o.id)}" data-s="${st}" aria-pressed="${(rec ? rec.status : future ? "" : "clean") === st ? "true" : "false"}"${dis ? ` disabled title="Streak saver already used in ${esc(y)}"` : ""}>${label}</button>`;
  return `<section><h2>Attendance · ${esc(mLabel(M))}</h2>${scopeNote()}<p class="lead">Everyone is <strong>Clean</strong> automatically. Only tap a button when someone was <strong>Late</strong> or <strong>Called out</strong>. <strong>Late</strong> pauses the streak for that month without resetting it. Approved time off, sick days with a note and family emergencies still count as Clean. <strong>Saver</strong> keeps one rough month from breaking a streak, once a year, and earns no points.</p>${noRoster()}
  <div class="row" style="margin:-8px 0 18px">${!isAdmin() ? "" : posted ? '<span class="small ok">Kudos posted for this month</span>' : `<button class="ghost" data-act="att-kudo">Post Perfect Attendance kudos</button>`}</div>
  <details class="card att-guide"><summary>How to use this tab</summary>
  <ol class="steps">
  <li><strong>You don't need to do anything for most people.</strong> Every operator counts as <strong>Clean</strong> automatically once the month is over.</li>
  <li><strong>Only mark the exceptions,</strong> any time during the month or right after it. Use the ‹ › arrows at the top to pick the month.
    <ul>
    <li><strong>Late</strong>: showed up late one or more times, but didn't call out. The month doesn't count toward their streak and earns no points, but their streak isn't reset.</li>
    <li><strong>Called out</strong>: an unexcused call-out or no-show. Their streak goes back to zero.</li>
    <li><strong>Saver</strong>: one unexcused miss you choose to forgive. Their streak keeps going but they get no points that month. One per operator per year.</li>
    </ul></li>
  <li><strong>Approved time off, sick days with a note and family emergencies</strong> still count as Clean, so leave those alone.</li>
  <li><strong>Made a mistake?</strong> Tap <strong>Clean</strong> to put them back.</li>
  </ol>
  <p class="small">Everything else is automatic: streaks, Bronze/Silver/Gold/Platinum badges, points in the standings and the Wall of Fame. Every mark is saved with who marked it and when.</p></details>
  <div class="two"><div class="card"><h3>${flagged ? `${flagged} exception${flagged === 1 ? "" : "s"} this month` : "No exceptions this month"}</h3><p class="small">${future ? "This month hasn't started yet." : current ? "Everyone not marked will count as Clean when the month ends." : "Everyone not marked counted as Clean."}</p><ul class="list">${ops.map((o, i) => { const grp = `${o.zone} · ${o.shift}`; const head = i === 0 || grp !== `${ops[i - 1].zone} · ${ops[i - 1].shift}` ? `<li class="att-grp">${esc(grp)}</li>` : ""; const rec = attRec(o.id, M); const n = attSt(o.id, M) ? attStreak(o.id, M) : attStreak(o.id, shift(M, -1)); const dis = attSaverUsed(o.id, y, M); return head + `<li class="att-row"><div><strong>${esc(o.name)}</strong> ${attBadge(n)}<div class="small">${esc(o.zone)} · ${esc(o.shift)}${rec && rec.status !== "clean" ? "" : future ? "" : " · Clean (automatic)"}</div></div><div class="att-seg" role="group" aria-label="Attendance for ${esc(o.name)}">${btn(o, "clean", "Clean", rec)}${btn(o, "saver", "Saver", rec, dis && !(rec && rec.status === "saver"))}${btn(o, "late", "Late", rec)}${btn(o, "missed", "Called out", rec)}</div></li>`; }).join("")}</ul></div>
  <div>${teams.length ? `<div class="card" style="margin-bottom:16px"><h3>Team streaks</h3><p class="small">Everyone on these teams is Clean this month.</p><ul class="list">${teams.map((t) => `<li><strong>${esc(t)}</strong></li>`).join("")}</ul></div>` : ""}${attRewardsCard()}</div></div></section>`;
}
/* ---------- roster ---------- */
const PHONE_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
const MAIL_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
function rosterRow(key, name, tag, unit, phone, mine) {
  const q = low([name, unit, tag].join(" "));
  return `<li class="rrow" data-q="${esc(q)}"><div class="rmain">${presDot(presenceOfKey(key), "pres-inline")}${personLink(key, name)}${tag ? ` <span class="aw aw-role">${esc(tag)}</span>` : ""}<span class="small">${unit ? "Unit #" + esc(unit) : ""}</span></div><div class="ract">${phone ? `<a class="icon-btn sm" href="tel:${esc(phone.replace(/[^0-9+]/g, ""))}" aria-label="Call ${esc(name)}">${PHONE_SVG}</a>` : ""}${mine ? "" : `<button type="button" class="icon-btn sm" data-act="person-msg" data-k="${esc(canonKey(key))}" aria-label="Message ${esc(name)}">${MAIL_SVG}</button>`}</div></li>`;
}
function viewRoster() {
  const mine = new Set(myKeys().map(canonKey));
  const isAll = (v) => !v || /^all/i.test(v);
  const supNames = new Set(S.sups.map((x) => low(x.name)));
  const mgmt = S.sups.filter((x) => isAll(x.zone)).sort((a, b) => acctRank(a.email) - acctRank(b.email) || a.name.localeCompare(b.name));
  const zones = [...S.settings.zones, "Unassigned"], shifts = [...S.settings.shifts, "Unassigned"];
  const norm = (v, list) => (v && list.includes(v) && v !== "Unassigned" ? v : "Unassigned");
  const groups = [];
  zones.forEach((z) => shifts.forEach((sh) => {
    const ops = S.ops.filter((o) => !supNames.has(low(o.name)) && norm(o.zone, zones) === z && norm(o.shift, shifts) === sh).sort((a, b) => a.name.localeCompare(b.name));
    const sups = z === "Unassigned" ? [] : S.sups.filter((x) => !isAll(x.zone) && x.zone === z && (sh === "Unassigned" ? false : isAll(x.shift) ? sh === S.settings.shifts[0] : x.shift === sh));
    if (ops.length || sups.length) groups.push({ title: z === "Unassigned" ? "Not assigned yet" : !ops.length && sups.every((x) => isAll(x.shift)) ? `${z} · All shifts` : `${z} · ${sh === "Unassigned" ? "No shift yet" : sh + " shift"}`, ops, sups });
  }));
  const total = S.ops.filter((o) => !supNames.has(low(o.name))).length + S.sups.length;
  return `<section><h2>Roster</h2><p class="lead">Everyone on the IMAP team, by zone and shift. Tap a name to see their profile, or use the buttons to call or message them.</p>
  <label class="rsearch">Search the roster<input type="search" id="roster-q" placeholder="Name or unit number" autocomplete="off"></label>
  <p class="small" id="roster-count">${total} people</p>
  ${mgmt.length ? `<div class="card rgroup"><h3>Management</h3><ul class="list rlist">${mgmt.map((x) => rosterRow("sup:" + x.id, x.name, x.title || "Management", "", x.phone || "", mine.has(canonKey("sup:" + x.id)))).join("")}</ul></div>` : ""}
  ${groups.map((g) => `<div class="card rgroup"><h3>${esc(g.title)} <span class="small">(${g.ops.length + g.sups.length})</span></h3><ul class="list rlist">${g.sups.map((x) => { const o = S.ops.find((y) => low(y.name) === low(x.name)); return rosterRow("sup:" + x.id, x.name, "Supervisor", o ? o.unit : "", x.phone || (o && o.phone) || "", mine.has(canonKey("sup:" + x.id))); }).join("")}${g.ops.map((o) => rosterRow("op:" + o.id, o.name, "", o.unit, o.phone || "", mine.has(canonKey("op:" + o.id)))).join("")}</ul></div>`).join("")}
  <p class="small" id="roster-none" hidden>No one matches that search.</p></section>`;
}
/* ---------- people profiles ---------- */
let profKey = "";
/* ---------- status (available / busy / away) ---------- */
// Saved on the person's Accounts row, so it works for operators, supervisors and admins alike.
const PRESENCE = [["available", "Available"], ["busy", "Busy"], ["away", "Away"]];
let presMenu = false;
const presLabel = (p) => (PRESENCE.find(([k]) => k === p) || ["", ""])[1];
function presenceOfEmail(email) { const a = email && S && S.acct.find((x) => x.email === email); return a && presLabel(a.presence) ? a.presence : ""; }
function presenceOfKey(key) {
  if (!S || !key) return "";
  const k = canonKey(key), { o, su } = personOf(k);
  return presenceOfEmail((o && o.email) || (su && su.email) || (k.startsWith("email:") ? k.slice(6) : ""));
}
const presDot = (p, cls) => p ? `<span class="pres pres-${p}${cls ? " " + cls : ""}" role="img" aria-label="${presLabel(p)}" title="${presLabel(p)}"></span>` : "";
const presPicker = (cur) => `<div class="pres-pick" role="group" aria-label="Set your status">${PRESENCE.map(([k, l]) => `<button type="button" class="pres-opt${cur === k ? " on" : ""}" data-act="pres-set" data-v="${k}" aria-pressed="${cur === k}"><span class="pres pres-${k}" aria-hidden="true"></span>${l}</button>`).join("")}</div>`;
function presBtn() {
  if (!S || !ME || !S.acct.some((x) => x.email === ME.email)) return "";
  const me = presenceOfEmail(ME.email);
  return `<div class="pres-wrap"><button type="button" class="icon-btn pres-btn" data-act="pres-menu" aria-expanded="${presMenu}" aria-label="Your status: ${me ? presLabel(me) : "not set"}. Change it">${me ? presDot(me) : '<span class="pres pres-none" aria-hidden="true"></span>'}</button>${presMenu ? `<div class="pres-menu"><div class="small" style="margin:0 4px 6px;font-weight:700">Your status</div>${presPicker(me)}</div>` : ""}</div>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest('[data-act="pres-menu"],[data-act="pres-set"]');
  if (!b) { if (presMenu && !e.target.closest(".pres-menu")) { presMenu = false; render(); } return; }
  if (b.dataset.act === "pres-menu") { presMenu = !presMenu; render(); return; }
  const v = b.dataset.v, a = S && ME && S.acct.find((x) => x.email === ME.email);
  presMenu = false;
  if (!a || !presLabel(v)) { render(); return; }
  if (a.presence === v) { render(); return; }
  const prev = a.presence; a.presence = v; render(); presRefreshModal();
  patchItemFields(C.acct, a.id, { presence: v, presenceAt: new Date().toISOString() }).then(() => setStatus("Status set to " + presLabel(v))).catch(() => { a.presence = prev; setStatus("Couldn't save your status. Try again."); render(); presRefreshModal(); });
});
function presRefreshModal() { const w = document.getElementById("pmodal-root"); if (w && profKey) w.innerHTML = profileHtml(); }
function personLink(key, name) { return `<button type="button" class="plink" data-act="person" data-k="${esc(canonKey(key))}">${esc(name)}</button>`; }
function profileHtml() {
  if (!profKey) return "";
  const { o, su, admin } = personOf(profKey);
  const name = (o && o.name) || (su && su.name) || keyName(profKey);
  const email = (o && o.email) || (su && su.email) || (profKey.startsWith("email:") ? profKey.slice(6) : "");
  const self = myKeys().map(canonKey).includes(canonKey(profKey));
  const phone = (o && o.phone) || (su && su.phone) || "";
  const where = o ? [o.zone, o.shift ? o.shift + " shift" : ""].filter((x) => x && !/^Unassigned/.test(x)).join(" · ") : su ? [su.zone, su.shift].filter(Boolean).join(" · ") : "";
  const ach = [];
  if (o) {
    S.oom.filter((x) => x.op === o.id).sort((a, b) => b.month.localeCompare(a.month)).forEach((x) => ach.push(["aw-oom", "Operator of the Month", `${mLabel(x.month)} · ${x.zone} ${x.shift}`]));
    S.cb.filter((x) => x.win && x.op === o.id).sort((a, b) => b.month.localeCompare(a.month)).forEach((x) => ach.push(["aw-cb", "Most Improved Operator", `${mLabel(x.month)} · ${x.area}`]));
    S.scen.forEach((sc) => sc.resp.filter((r) => r.shout && r.op === o.id).forEach(() => ach.push(["aw-sk", "Skill Challenge shout-out", `${sc.title} · ${mLabel(sc.month)}`])));
    (S.dqc || []).filter((x) => x.op === o.id).sort((a, b) => b.month.localeCompare(a.month)).forEach((x) => ach.push(["aw-dq", "Daily Question Champion", `${mLabel(x.month)} · ${x.correct} correct`]));
    DQ_STREAKS.filter(([n]) => dqBest(o.id) >= n).forEach(([n, l]) => ach.push(["aw-fire", l.replace(/^\S+ /, "") + " badge", `${n} correct Daily Questions in a row`]));
    attMilestones().filter((x) => x.op === o.id).forEach((x) => ach.push([`att-${x.level.toLowerCase()}`, `Perfect Attendance · ${x.level}`, `${x.n} months in a row · ${mLabel(x.month)}`]));
  }
  const streak = o ? attNow(o.id) : 0;
  const pts = o ? (standings(M.slice(0, 4)).find((r) => r.id === o.id) || { total: 0 }).total : 0;
  const kudos = S.kudos.filter((k) => low(k.to) === low(name)).length;
  return `<div class="pmodal-back" data-act="person-close"></div><div class="pmodal" role="dialog" aria-modal="true" aria-label="${esc(name)}'s profile">
  <button type="button" class="ghost pclose" data-act="person-close" aria-label="Close profile">✕</button>
  <div class="phead"><div class="tx-av-wrap"><div class="pav" aria-hidden="true">${esc(name.split(" ").map((w) => w[0] || "").join("").slice(0, 2).toUpperCase())}</div>${presDot(presenceOfKey(profKey), "pres-av lg")}</div><div><h2>${esc(name)}</h2><div class="aw-row">${admin ? '<span class="aw aw-role">Admin</span>' : su ? '<span class="aw aw-role">Supervisor</span>' : ""}${su && su.title ? `<span class="small">${esc(su.title)}</span>` : ""}</div>${where ? `<div class="small" style="margin-top:4px">${esc(where)}</div>` : ""}${!self && presenceOfKey(profKey) ? `<div class="pres-label">${presDot(presenceOfKey(profKey))}${presLabel(presenceOfKey(profKey))}</div>` : ""}</div></div>
  ${self && S.acct.some((x) => ME && x.email === ME.email) ? `<div class="pres-self"><div class="small" style="font-weight:700;margin-bottom:6px">Your status</div>${presPicker(presenceOfKey(profKey))}</div>` : ""}
  ${o && o.bio ? `<p class="pbio">${esc(o.bio)}</p>` : self && o ? '<p class="small pbio-empty">Add a short bio from the Profile button at the top.</p>' : ""}
  ${self ? "" : `<button type="button" class="pri pmsg" data-act="person-msg" data-k="${esc(canonKey(profKey))}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg> Message ${esc(name.split(" ")[0])}</button>`}
  <h3>Contact</h3><ul class="pinfo">
  ${email ? `<li><span class="small">Work email</span><a href="mailto:${esc(email)}">${esc(email)}</a></li>` : ""}
  ${phone ? `<li><span class="small">Phone</span><a href="tel:${esc(phone.replace(/[^0-9+]/g, ""))}">${esc(phone)}</a></li>` : ""}
  ${o && o.unit ? `<li><span class="small">Unit</span><strong>#${esc(o.unit)}</strong></li>` : ""}
  ${!email && !phone && !(o && o.unit) ? '<li class="small">No contact info yet.</li>' : ""}</ul>
  ${o ? `<h3>Achievements</h3><div class="pstats"><div><strong>${pts}</strong><span class="small">${esc(M.slice(0, 4))} points</span></div><div><strong>${streak}</strong><span class="small">month attendance streak</span></div><div><strong>${kudos}</strong><span class="small">kudos received</span></div></div>
  ${streak ? `<div style="margin:8px 0">${attBadge(streak)}</div>` : ""}
  ${ach.length ? `<ul class="pach">${ach.map(([c, t, d]) => `<li><span class="aw ${c.startsWith("att-") ? "att-badge " + c : c}">${esc(t)}</span><span class="small">${esc(d)}</span></li>`).join("")}</ul>` : '<p class="small">No awards yet. Their first one could be next month!</p>'}` : ""}
  </div>`;
}
function showProfile(key) {
  profKey = key;
  let w = document.getElementById("pmodal-root");
  if (!w) { w = document.createElement("div"); w.id = "pmodal-root"; document.body.appendChild(w); }
  w.innerHTML = profileHtml();
  const c = w.querySelector(".pclose"); if (c) c.focus();
}
function closeProfile() { profKey = ""; const w = document.getElementById("pmodal-root"); if (w) w.innerHTML = ""; }
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b || !S) return;
  const a = b.dataset.act;
  if (a === "person") { e.preventDefault(); e.stopPropagation(); showProfile(b.dataset.k); }
  else if (a === "person-close") { e.preventDefault(); closeProfile(); }
  else if (a === "person-msg") { e.preventDefault(); const k = b.dataset.k; closeProfile(); dmWith = k; if (tab() === "messages") render(); else location.hash = "#messages"; markDMRead(k); }
}, true);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && profKey) closeProfile(); });
/* ---------- daily question ---------- */
const DQ = "DailyQuiz";
const DQ_SOURCE = "NCDOT Incident Management Assistance Patrol (IMAP) Field Training Guide for Responders, 2022 Edition";
let dqPick = null, dqPractice = null;
const etDay = (d) => (d || new Date()).toLocaleDateString("en-CA", { timeZone: "America/New_York" });
function dqIndex(day) {
  let [, m, d] = day.split("-").map(Number);
  if (m === 2 && d === 29) d = 28;
  return Math.round((Date.UTC(2027, m - 1, d) - Date.UTC(2027, 0, 1)) / 86400000) % DAILY_Q.length;
}
// Load from the start of last month so streaks and last month's contest work across the new year.
function dqFrom() { const [y, m] = etDay().split("-").map(Number); const d = new Date(Date.UTC(y, m - 2, 1)); return d.toISOString().slice(0, 10); }
const DQ_STREAKS = [[100, "🔥 100-day streak"], [30, "🔥 30-day streak"], [7, "🔥 7-day streak"]];
const dqBadge = (n) => DQ_STREAKS.find(([k]) => n >= k) || null;
function dqRun(days) { let best = 0, cur = 0, prev = null; [...days].sort().forEach((d) => { const t = Date.parse(d + "T12:00:00Z"); cur = prev !== null && t - prev === 86400000 ? cur + 1 : 1; prev = t; if (cur > best) best = cur; }); return best; }
function dqBest(opId) { const o = op(opId); const days = new Set((S.dq || []).filter((r) => r.op === opId && r.correct).map((r) => r.day)); return Math.max(o ? o.dqBest || 0 : 0, dqRun(days)); }
const prevMonthOf = (ym) => { const [y, m] = ym.split("-").map(Number); const d = new Date(Date.UTC(y, m - 2, 1)); return d.toISOString().slice(0, 7); };
async function loadDQ(from) {
  const out = [];
  for (let i = 0, skip = 0; i < 80; i++) {
    const page = await queryItems(DQ, { filters: [{ field: "day", op: "ge", value: from }], limit: 100, skip });
    out.push(...page.items);
    if (!page.hasNext) break;
    skip += 100;
  }
  return out.map((r) => ({ id: r._id, op: r.operatorId || "", day: r.day || "", choice: Number(r.choice), correct: !!r.correct }));
}
function dqMine(day) { const o = myOp(); return o ? (S.dq || []).find((r) => r.op === o.id && r.day === day) : null; }
function dqStats(opId, prefix) { const rows = (S.dq || []).filter((r) => r.op === opId && r.day.startsWith(prefix)); return { n: rows.length, ok: rows.filter((r) => r.correct).length }; }
function dqStreak(opId) {
  const days = new Set((S.dq || []).filter((r) => r.op === opId && r.correct).map((r) => r.day));
  let n = 0; const d = new Date(etDay() + "T12:00:00Z");
  if (!days.has(etDay())) d.setUTCDate(d.getUTCDate() - 1);
  while (days.has(d.toISOString().slice(0, 10))) { n++; d.setUTCDate(d.getUTCDate() - 1); }
  return n;
}
function viewDaily() {
  const today = etDay(), qi = dqIndex(today), [q, opts, ans, why, ref] = DAILY_Q[qi], P = S.settings.points.daily ?? 5;
  const me = myOp(), mine = dqMine(today), picked = mine ? mine.choice : dqPractice;
  const done = picked !== null && picked !== undefined;
  const dateLabel = new Date(today + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
  const choices = opts.map((o, i) => {
    const cls = done ? (i === ans ? " dq-right" : i === picked ? " dq-wrong" : " dq-dim") : dqPick === i ? " dq-sel" : "";
    return `<button type="button" class="dq-opt${cls}" data-act="dq-pick" data-i="${i}"${done ? " disabled" : ""}><span class="dq-letter">${"ABCD"[i]}</span><span>${esc(o)}</span>${done && i === ans ? '<span class="dq-mark">✓</span>' : done && i === picked ? '<span class="dq-mark">✕</span>' : ""}</button>`;
  }).join("");
  const right = done && picked === ans;
  const result = done ? `<div class="dq-result ${right ? "ok" : "no"}"><strong>${right ? (mine ? `Correct! +${P} points` : "Correct!") : "Not quite."}</strong> ${esc(why)}<div class="small dq-ref">From ${esc(ref)}</div></div>` : "";
  const action = done ? `<p class="small" style="margin-top:10px">${mine ? "Come back tomorrow for a new question." : "Practice only. Points go to operators on the roster."}</p>`
    : `<button class="pri" data-act="dq-submit" ${dqPick === null ? "disabled" : ""}>${me ? "Lock in my answer" : "Check my answer"}</button><p class="small" style="margin-top:8px">${me ? `One try per day. A correct answer is worth ${P} points.` : "You're not on the operator roster, so this is practice only."}</p>`;
  let stats = "";
  if (me) {
    const m = dqStats(me.id, today.slice(0, 7)), y = dqStats(me.id, today.slice(0, 4)), st = dqStreak(me.id);
    const best = dqBest(me.id), next = [...DQ_STREAKS].reverse().find(([k]) => best < k), have = DQ_STREAKS.filter(([k]) => best >= k).reverse();
    stats = `<div class="card"><h3>Your record</h3><div class="dq-stats"><div><b>${m.ok}/${m.n}</b><span>This month</span></div><div><b>${y.ok * P}</b><span>Points this year</span></div><div><b>${st}</b><span>Day streak</span></div></div>
    <div class="dq-badges">${DQ_STREAKS.slice().reverse().map(([k, l]) => `<span class="dq-badge${best >= k ? " on" : ""}" title="${k} correct in a row">${esc(l)}</span>`).join("")}</div>
    <p class="small" style="margin:8px 0 0">${next ? `Best streak: ${best} day${best === 1 ? "" : "s"}. ${next[0] - Math.max(st, 0)} more correct day${next[0] - st === 1 ? "" : "s"} in a row earns the ${next[1].replace(/^\S+ /, "")} badge.` : `Best streak: ${best} days. You've earned every streak badge!`}</p></div>`;
  }
  const month = today.slice(0, 7), board = {};
  (S.dq || []).filter((r) => r.correct && r.day.startsWith(month) && op(r.op)).forEach((r) => { board[r.op] = (board[r.op] || 0) + 1; });
  const top = Object.entries(board).sort((a, b) => b[1] - a[1] || opName(a[0]).localeCompare(opName(b[0]))).slice(0, 10);
  const pm = prevMonthOf(month), champs = (S.dqc || []).filter((x) => x.month === pm), CP = S.settings.points.dqchamp ?? 10;
  const champ = champs.length ? `<div class="card win"><div class="tag">🏆 ${esc(mLabel(pm))} Daily Question Champion${champs.length > 1 ? "s" : ""}</div>${champs.map((x) => `<div class="name" style="margin-top:4px">${esc(opName(x.op))}</div><div class="small">${x.correct} correct answers · +${CP} points</div><div class="row" style="margin-top:6px">${certBtn("Daily Question Champion", opName(x.op), `${x.correct} correct answers`, pm)}</div>`).join("")}</div>` : "";
  const lb = `${champ}<div class="card"><h3>${esc(mLabel(month))} contest</h3><p class="small" style="margin-top:0">Most correct answers by the end of the month wins Daily Question Champion, a certificate, a Wall of Fame spot and ${CP} bonus points. Ties share the title.</p>${top.length ? `<ol class="dq-board">${top.map(([id, n]) => `<li>${personLink(personKey("op", op(id)), opName(id))}<span>${n} correct</span></li>`).join("")}</ol>` : '<p class="small">No correct answers yet this month. Be the first!</p>'}</div>`;
  return `<section><h2>Daily Question</h2><p class="lead">A new question from the IMAP Field Training Guide every day. Get it right for ${P} points in the standings.</p>
  <div class="two"><div class="card dq-card"><div class="tag">${esc(dateLabel)} · Question ${qi + 1} of ${DAILY_Q.length}</div><h3 class="dq-q">${esc(q)}</h3><div class="dq-opts">${choices}</div>${result}${action}</div>
  <div class="dq-side">${stats}${lb}</div></div>
  <p class="small dq-source">Questions are based on the <em>${esc(DQ_SOURCE)}</em>, published by the North Carolina Department of Transportation. The section and page for each answer are shown after you answer.</p></section>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act^='dq-']");
  if (!b || !S || tab() !== "daily") return;
  const a = b.dataset.act;
  if (a === "dq-pick") { if (b.disabled) return; dqPick = Number(b.dataset.i); render(); return; }
  if (a === "dq-submit") {
    if (dqPick === null) return;
    const today = etDay(), qi = dqIndex(today), ans = DAILY_Q[qi][2], me = myOp(), choice = dqPick;
    if (!me) { dqPractice = choice; dqPick = null; render(); return; }
    if (dqMine(today)) { dqPick = null; render(); return; }
    const row = { operatorId: me.id, email: ME ? ME.email : "", day: today, q: qi, choice, correct: choice === ans, answeredAt: new Date().toISOString() };
    const before = dqBest(me.id); let nb = null;
    save(async () => {
      const it = await insertItem(DQ, row); (S.dq = S.dq || []).push({ id: it._id, op: me.id, day: today, choice, correct: row.correct }); dqPick = null;
      const after = dqBest(me.id);
      if (after > (me.dqBest || 0)) { try { await patchItemFields(C.ops, me.id, { dqBest: after }); me.dqBest = after; } catch (_) {} }
      nb = DQ_STREAKS.find(([k]) => before < k && after >= k);
    }, row.correct ? "Correct!" : "Answer saved").then(() => { if (nb) showPop({ t: `${nb[1]} badge earned!`, m: `That's ${nb[0]} correct Daily Questions in a row. Your new badge shows next to your name across the board.`, s: "Keep the streak going tomorrow." }); });
  }
});
/* ---------- write-ups (supervisor panel) ---------- */
// Records live in an admin-only Wix collection. The board reads and writes them through
// the IMAP Board worker, which checks that the signed-in person is a supervisor or admin.
const WORKER = "https://icresponderboard.bradgamingyo.workers.dev";
const WU_LEVELS = [["Verbal warning", "wu-1"], ["Written warning", "wu-2"], ["Write-up", "wu-3"], ["Terminated", "wu-4"]];
let WU = { rows: null, loading: false, err: "" }, wuStep = 0, wuDraft = null;
async function wuCall(body) {
  const r = await fetch(WORKER + "/writeups", { method: "POST", headers: { "Content-Type": "application/json", Authorization: await accessToken() }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "The write-up service didn't respond. Try again in a minute.");
  return j;
}
async function wuLoad() {
  if (WU.loading) return;
  WU.loading = true; WU.err = "";
  try { WU.rows = (await wuCall({ action: "list" })).rows || []; } catch (e) { WU.err = e.message; WU.rows = WU.rows || []; }
  WU.loading = false;
  if (tab() === "writeups") render();
}
const wuStatus = (r) => r.level !== "Terminated" ? "" : r.status === "Pending" ? ' <span class="wu-tag wu-pend">Waiting for admin approval</span>' : r.status === "Approved" ? ` <span class="small">· Approved by ${esc(r.decidedBy)}</span>` : r.status === "Denied" ? ` <span class="wu-tag wu-den">Denied</span> <span class="small">by ${esc(r.decidedBy)}${r.note ? ": " + esc(r.note) : ""}</span>` : "";
let wuAsk = null; // { kind: "approve" | "deny" | "undo", r }
const wuUndoBtn = (r) => r.level === "Terminated" || !(isAdmin() || (ME && r.byEmail === ME.email)) ? "" : ` <button class="ghost wu-undo" data-wu="ask-undo" data-id="${esc(r.id)}">Undo</button>`;
const wuCls = (lvl) => (WU_LEVELS.find(([l]) => l === lvl) || ["", "wu-1"])[1];
const wuDate = (d) => d ? new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : "";
function wuHistoryFor(opId) {
  const rows = (WU.rows || []).filter((r) => r.op === opId).sort((a, b) => String(b.date + b.at).localeCompare(String(a.date + a.at)));
  if (!opId) return '<p class="small">Pick an operator to see their past write-ups.</p>';
  if (!rows.length) return '<p class="small">No write-ups on file for this operator.</p>';
  return `<p class="small"><strong>${rows.length} on file.</strong></p><ul class="list">${rows.map((r) => `<li><div><span class="wu-tag ${wuCls(r.level)}">${esc(r.level)}</span>${wuStatus(r)} <span class="small">${esc(wuDate(r.date))} · by ${esc(r.by)}</span>${wuUndoBtn(r)}<div style="white-space:pre-wrap;margin-top:4px">${esc(r.reason)}</div></div></li>`).join("")}</ul>`;
}
function viewWriteups() {
  if (!supOk()) return viewLocked();
  if (WU.rows === null && !WU.loading) setTimeout(wuLoad, 0);
  const today = etDay();
  const rows = (WU.rows || []).filter((r) => crewOk({ zone: r.zone, shift: r.shift })).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const list = WU.rows === null ? '<p class="small">Loading write-ups…</p>' : rows.length ? `<ul class="list">${rows.map((r) => `<li><div><strong>${esc(r.name)}</strong> <span class="wu-tag ${wuCls(r.level)}">${esc(r.level)}</span>${wuStatus(r)}<div class="small">${esc(r.zone)} · ${esc(r.shift)} · ${esc(wuDate(r.date))} · by ${esc(r.by)}${wuUndoBtn(r)}</div><div style="white-space:pre-wrap;margin-top:4px">${esc(r.reason)}</div></div></li>`).join("")}</ul>` : '<p class="small">No write-ups on file.</p>';
  const pend = (WU.rows || []).filter((r) => r.level === "Terminated" && r.status === "Pending");
  const approvals = !isAdmin() || !pend.length ? "" : `<div class="card wu-approve"><h3>⚠️ Termination requests waiting for your approval (${pend.length})</h3><ul class="list">${pend.map((r) => `<li><div><strong>${esc(r.name)}</strong> <span class="small">${esc(r.zone)} · ${esc(r.shift)} · requested by ${esc(r.by)} · ${esc(wuDate(r.date))}</span><div style="white-space:pre-wrap;margin-top:4px">${esc(r.reason)}</div><div class="row"><button class="danger" data-wu="ask-approve" data-id="${esc(r.id)}">Approve termination</button><button data-wu="ask-deny" data-id="${esc(r.id)}">Deny</button></div></div></li>`).join("")}</ul></div>`;
  return `<section><h2>Write-ups</h2>${approvals}<p class="lead">Document a verbal warning, written warning, write-up or termination. Only supervisors and admins can see these records. Operators never see them on the board.</p>${WU.err ? `<p class="note">${esc(WU.err)}</p>` : ""}${noRoster()}
  <div class="two"><div class="card"><h3>New write-up</h3><form data-form="writeup">
  <label>Operator<select name="op" required data-role="wu-op">${opOptions()}</select></label>
  <label>Level<select name="level" required data-role="wu-level">${WU_LEVELS.map(([l]) => `<option>${l}</option>`).join("")}</select></label>
  <p class="note wu-term-note" hidden>A termination has to be approved by an admin before it takes effect. Once approved, it permanently removes this operator from the board: their roster spot, standings, sign-in and phone alerts. The write-up record is kept. You'll be asked to confirm twice.</p>
  <label>Date of incident<input name="date" type="date" required value="${esc(today)}" max="${esc(today)}"></label>
  <label>What happened<textarea name="reason" rows="5" required placeholder="Describe the issue, dates, any prior coaching, and what's expected going forward"></textarea></label>
  ${supByField()}
  <button class="pri">Save write-up</button></form>
  <div class="wu-hist" id="wu-hist"><h3 style="margin-top:20px">History for this operator</h3><div id="wu-hist-body">${wuHistoryFor("")}</div></div></div>
  <div class="card"><h3>All write-ups${rows.length ? ` (${rows.length})` : ""}</h3>${list}</div></div></section>`;
}
function wuModal() {
  let w = document.getElementById("notice");
  if (!w) { w = document.createElement("div"); w.id = "notice"; w.className = "notice-wrap"; document.body.appendChild(w); }
  if (wuAsk) {
    const r = wuAsk.r, nm = esc(r.name);
    w.hidden = false;
    w.innerHTML = wuAsk.kind === "undo"
      ? `<div class="notice" role="alertdialog" aria-modal="true" aria-labelledby="wu-h"><div class="notice-badge">↩️</div><h3 id="wu-h">Undo this ${esc(r.level.toLowerCase())}?</h3><p>The ${esc(r.level.toLowerCase())} for <strong>${nm}</strong> from ${esc(wuDate(r.date))} will be removed from their record.</p><div class="row" style="justify-content:center"><button data-wu="cancel">Keep it</button><button class="pri" data-wu="undo">Undo it</button></div></div>`
      : wuAsk.kind === "approve"
      ? `<div class="notice wu-warn" role="alertdialog" aria-modal="true" aria-labelledby="wu-h"><div class="notice-badge">⛔</div><h3 id="wu-h">Approve termination?</h3><p>Approving permanently removes <strong>${nm}</strong> from the IMAP Board: their roster spot, standings, sign-in and phone alerts. This cannot be undone.</p><p class="small">Requested by ${esc(r.by)}.</p><div class="row" style="justify-content:center"><button data-wu="cancel">Cancel</button><button class="danger" data-wu="approve">Approve and remove</button></div></div>`
      : `<div class="notice wu-warn" role="dialog" aria-modal="true" aria-labelledby="wu-h"><div class="notice-badge">✋</div><h3 id="wu-h">Deny termination of ${nm}?</h3><p class="small">${nm} stays on the board. ${esc(r.by)} will be notified.</p><label class="small" style="text-align:left">Note for the supervisor (optional)<input id="wu-note" autocomplete="off"></label><div class="row" style="justify-content:center"><button data-wu="cancel">Cancel</button><button class="pri" data-wu="deny">Deny request</button></div></div>`;
    return;
  }
  if (!wuStep || !wuDraft) { w.hidden = true; return; }
  w.hidden = false;
  const name = esc(wuDraft.name);
  w.innerHTML = wuStep === 1
    ? `<div class="notice wu-warn" role="alertdialog" aria-modal="true" aria-labelledby="wu-h"><div class="notice-badge">⚠️</div><h3 id="wu-h">Warning 1 of 2</h3><p>You're about to request the <strong>termination of ${name}</strong>.</p><p class="small">An admin has to approve it first. Once approved, it permanently removes them from the IMAP Board: their roster spot, standings, sign-in and phone alerts.</p><div class="row" style="justify-content:center"><button data-wu="cancel">Cancel</button><button class="danger" data-wu="next">I understand, continue</button></div></div>`
    : `<div class="notice wu-warn" role="alertdialog" aria-modal="true" aria-labelledby="wu-h"><div class="notice-badge">⛔</div><h3 id="wu-h">Final warning 2 of 2</h3><p>If an admin approves this, it <strong>cannot be undone</strong>. ${name} will be removed from the board permanently.</p><label class="small" style="text-align:left">Type <strong>${name}</strong> to confirm<input id="wu-confirm" autocomplete="off"></label><div class="row" style="justify-content:center"><button data-wu="cancel">Cancel</button><button class="danger" data-wu="go" disabled>Send for admin approval</button></div></div>`;
  const inp = document.getElementById("wu-confirm");
  if (inp) { inp.focus(); inp.addEventListener("input", () => { w.querySelector('[data-wu="go"]').disabled = low(inp.value) !== low(wuDraft.name); }); }
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-wu]");
  if (!b) return;
  const a = b.dataset.wu;
  if (a === "cancel") { wuStep = 0; wuDraft = null; wuAsk = null; wuModal(); return; }
  if (a === "ask-approve" || a === "ask-deny" || a === "ask-undo") { const r = (WU.rows || []).find((x) => x.id === b.dataset.id); if (r) { wuAsk = { kind: a.slice(4), r }; wuModal(); } return; }
  if (a === "undo" && wuAsk) {
    const r = wuAsk.r; wuAsk = null; wuModal();
    setStatus("Removing…");
    try { await wuCall({ action: "undo", id: r.id }); WU.rows = (WU.rows || []).filter((x) => x.id !== r.id); setStatus(r.level + " for " + r.name + " was undone"); const sel = document.querySelector('[data-role="wu-op"]'); const h = document.getElementById("wu-hist-body"); render(); const sel2 = document.querySelector('[data-role="wu-op"]'); if (sel && sel2) { sel2.value = sel.value; const h2 = document.getElementById("wu-hist-body"); if (h2) h2.innerHTML = wuHistoryFor(sel.value); } }
    catch (err) { setStatus(err.message); }
    return;
  }
  if ((a === "approve" || a === "deny") && wuAsk) {
    const r = wuAsk.r, note = (document.getElementById("wu-note") || {}).value || "";
    wuAsk = null; wuModal();
    setStatus(a === "approve" ? "Removing " + r.name + "…" : "Saving…");
    try {
      await wuCall({ action: a, id: r.id, note, by: myName() || ME.email });
      if (a === "approve") { S.ops = S.ops.filter((o) => o.id !== r.op); setStatus(r.name + " was terminated and removed from the board"); }
      else setStatus("Termination request denied. " + r.by + " was notified.");
      WU.rows = null; wuLoad();
    } catch (err) { setStatus(err.message); }
    render(); return;
  }
  if (a === "next") { wuStep = 2; wuModal(); return; }
  if (a === "go" && wuDraft) {
    const d = wuDraft; wuStep = 0; wuDraft = null; wuModal();
    setStatus("Sending for approval…");
    try {
      await wuCall({ action: "terminate", op: d.op, date: d.date, reason: d.reason, by: d.by });
      const fm = document.querySelector('[data-form="writeup"]'); if (fm) fm.reset();
      setStatus("Termination request for " + d.name + " sent to the admins for approval");
      WU.rows = null; wuLoad();
    } catch (err) { setStatus(err.message); }
    render();
  }
});
document.addEventListener("change", (e) => {
  if (e.target.dataset && e.target.dataset.role === "wu-op") { const h = document.getElementById("wu-hist-body"); if (h) h.innerHTML = wuHistoryFor(e.target.value); }
  if (e.target.dataset && e.target.dataset.role === "wu-level") { const n = document.querySelector(".wu-term-note"); if (n) n.hidden = e.target.value !== "Terminated"; }
});
/* ---------- company chat ---------- */
const CC = "CompanyChat", CC_SEEN = "imap-cc-seen";
let CCM = [];
function ccSeen() { try { return localStorage.getItem(CC_SEEN) || ""; } catch (_) { return ""; } }
function ccMarkSeen() { const last = CCM[CCM.length - 1]; if (!last) return; try { if (String(last.at) > ccSeen()) localStorage.setItem(CC_SEEN, String(last.at)); } catch (_) {} }
function ccUnread() { const seen = ccSeen(), mine = new Set(myKeys()); return seen ? CCM.filter((m) => String(m.at) > seen && !mine.has(m.from)).length : 0; }
function ccBadge() { const n = ccUnread(); return `<span class="cbadge" data-ccbadge${n ? "" : " hidden"}>${n > 99 ? "99+" : n}</span>`; }
function personOf(key) {
  const i = key.indexOf(":"), t = key.slice(0, i), id = key.slice(i + 1);
  let o = null, su = null, email = "";
  if (t === "op") { o = op(id); email = o && o.email || ""; }
  else if (t === "sup") { su = S.sups.find((x) => x.id === id) || null; email = su && su.email || ""; }
  else email = id;
  if (email) { o = o || S.ops.find((x) => x.email === email) || null; su = su || S.sups.find((x) => x.email === email) || null; }
  return { o, su, admin: !!email && adminEmails().includes(email) };
}
function awardsHtml(key) {
  const { o, su, admin } = personOf(key), out = [];
  if (admin) out.push('<span class="aw aw-role">Admin</span>');
  else if (su) out.push('<span class="aw aw-role">Supervisor</span>');
  if (o) {
    const oom = S.oom.filter((x) => x.op === o.id).length;
    const cb = S.cb.filter((x) => x.win && x.op === o.id).length;
    const sk = S.scen.reduce((n, sc) => n + sc.resp.filter((r) => r.shout && r.op === o.id).length, 0);
    if (oom) out.push(`<span class="aw aw-oom" title="Operator of the Month">Op of the Month${oom > 1 ? " ×" + oom : ""}</span>`);
    if (cb) out.push(`<span class="aw aw-cb" title="Most Improved Operator">Most Improved${cb > 1 ? " ×" + cb : ""}</span>`);
    if (sk) out.push(`<span class="aw aw-sk" title="Skill Challenge shout-outs">Skill shout-out${sk > 1 ? " ×" + sk : ""}</span>`);
    const n = attNow(o.id);
    if (n) out.push(attBadge(n));
    const dc = (S.dqc || []).filter((x) => x.op === o.id).length;
    if (dc) out.push(`<span class="aw aw-dq" title="Daily Question Champion">🏆 Daily Champ${dc > 1 ? " ×" + dc : ""}</span>`);
    const sb = dqBadge(dqBest(o.id));
    if (sb) out.push(`<span class="aw aw-fire" title="Best Daily Question streak">${sb[1]}</span>`);
  }
  return out.join("");
}
function ccName(m) { return m.author || keyName(m.from); }
function ccHtml() {
  const mine = new Set(myKeys());
  return CCM.length ? CCM.map((m) => `<div class="msg${mine.has(m.from) ? " mine" : ""}"><div class="meta"><strong>${String(m.from).startsWith("system:") ? esc(ccName(m)) : personLink(m.from, ccName(m))}</strong><span class="aw-row">${awardsHtml(m.from)}</span><span>${esc(fmtAt(m.at))}</span>${isAdmin() ? delBtn("cc|" + m.id, "Delete") : ""}</div><div class="body">${esc(m.text)}</div></div>`).join("") : '<p class="small">No messages yet. Say hi to the team!</p>';
}
function viewCompanyChat() {
  ccMarkSeen();
  return `<section><h2>Company Chat</h2><p class="lead">One chat for everyone at IMAP: drivers, supervisors and the program lead. Badges next to each name show the awards they've earned.</p>
  <p class="note">Everyone can see this chat. Keep it friendly and work-appropriate. Messages may be reviewed by management.</p>
  <div class="card"><div class="msgs" id="cc-msgs">${ccHtml()}</div>
  <form data-form="cc" class="chatform"><label>Message<textarea name="text" required rows="3" placeholder="Write to the whole team"></textarea></label><button class="pri">Send</button></form></div></section>`;
}
async function pollCC() {
  if (AUTH !== "ok" || !S || !ME) return;
  try {
    const page = await queryItems(CC, { sort: [{ field: "sentAt", direction: "desc" }], limit: 150 });
    const rows = page.items.map((r) => ({ id: r._id, from: r.fromKey || "", author: r.author || "", text: r.message || "", at: r.sentAt || "" })).reverse();
    const sig = (l) => l.map((m) => m.id).join(",");
    const changed = sig(rows) !== sig(CCM);
    CCM = rows;
    if (!ccSeen()) ccMarkSeen();
    if (tab() === "teamchat") {
      const el = document.getElementById("cc-msgs");
      if (el && changed) { const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80; el.innerHTML = ccHtml(); if (atBottom) el.scrollTop = el.scrollHeight; }
      if (document.visibilityState === "visible") ccMarkSeen();
    }
    const n = ccUnread();
    document.querySelectorAll("[data-ccbadge]").forEach((el) => { el.hidden = !n; el.textContent = n > 99 ? "99+" : String(n); });
  } catch (_) {}
}
/* ---------- direct messages ---------- */
const DM = "DirectMessages";
let DMS = [], dmWith = "", dmSeen = null;
function canonKey(k) {
  const i = k.indexOf(":"), t = k.slice(0, i), id = k.slice(i + 1);
  if (t === "op") { const o = op(id); const su = o && o.email && S.sups.find((x) => x.email === o.email); return su ? "sup:" + su.id : k; }
  if (t === "email") { const su = S.sups.find((x) => x.email === id); if (su) return "sup:" + su.id; const o = S.ops.find((x) => x.email === id); return o ? "op:" + o.id : k; }
  return k;
}
function meKey() { const su = mySup(), o = myOp(); return su ? "sup:" + su.id : o ? "op:" + o.id : (ME ? "email:" + ME.email : ""); }
function keyName(k) {
  const i = k.indexOf(":"), t = k.slice(0, i), id = k.slice(i + 1);
  if (t === "op") return opName(id);
  if (t === "sup") return (S.sups.find((x) => x.id === id) || {}).name || "(removed)";
  const p = [...S.sups, ...S.ops].find((x) => x.email === id);
  return p ? p.name : id;
}
function dmPeople() {
  const out = [], seen = new Set(), mine = new Set(myKeys().map(canonKey));
  S.sups.forEach((o) => { out.push({ key: "sup:" + o.id, name: o.name, sub: o.title || "Supervisor" }); if (o.email) seen.add(o.email); });
  S.ops.forEach((o) => { if (o.email && seen.has(o.email)) return; out.push({ key: "op:" + o.id, name: o.name, sub: [o.zone, o.shift].filter(Boolean).join(" · ") }); if (o.email) seen.add(o.email); });
  adminEmails().forEach((e) => { if (!seen.has(e)) out.push({ key: "email:" + e, name: e, sub: "Admin" }); });
  return out.filter((p) => !mine.has(p.key)).sort((a, b) => a.name.localeCompare(b.name));
}
const dmMineSet = () => new Set(myKeys());
const dmPartner = (m, mine) => canonKey(mine.has(m.from) ? m.to : m.from);
const unreadDM = () => { const mine = dmMineSet(); return DMS.filter((m) => !m.read && !mine.has(m.from)).length; };
function dmBadge() { const n = unreadDM(); return `<span class="cbadge" data-dmbadge${n ? "" : " hidden"}>${n > 99 ? "99+" : n}</span>`; }
function updateDMBadges() { const n = unreadDM(); document.querySelectorAll("[data-dmbadge]").forEach((el) => { el.hidden = !n; el.textContent = n > 99 ? "99+" : String(n); }); }
function dmConvos() {
  const mine = dmMineSet(), g = {};
  DMS.forEach((m) => { const p = dmPartner(m, mine); const c = g[p] = g[p] || { partner: p, last: null, unread: 0 }; c.last = m; if (!m.read && !mine.has(m.from)) c.unread++; });
  return Object.values(g).sort((a, b) => String(b.last.at).localeCompare(String(a.last.at)));
}
function markDMRead(partner) {
  const mine = dmMineSet();
  DMS.filter((m) => !m.read && !mine.has(m.from) && canonKey(m.from) === partner).forEach((m) => { m.read = true; patchItemFields(DM, m.id, { read: true }).catch(() => {}); });
  updateDMBadges();
}
const initials = (n) => String(n || "?").trim().split(/\s+/).map((w) => w[0] || "").join("").slice(0, 2).toUpperCase();
function dmTime(at) {
  const d = new Date(at); if (isNaN(d)) return "";
  const now = new Date(), same = d.toDateString() === now.toDateString();
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (same) return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  if (now - d < 6 * 86400000) return d.toLocaleDateString("en-US", { weekday: "short" });
  return d.toLocaleDateString("en-US", { month: "numeric", day: "numeric", year: "2-digit" });
}
function dmThreadHtml() {
  const mine = dmMineSet();
  const list = DMS.filter((m) => dmPartner(m, mine) === dmWith);
  if (!list.length) return '<p class="tx-empty">No messages yet. Say hello!</p>';
  let out = "", lastDay = "";
  list.forEach((m, i) => {
    const d = new Date(m.at), day = isNaN(d) ? "" : d.toDateString();
    if (day && day !== lastDay) { out += `<div class="tx-day">${esc(d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" }))}</div>`; lastDay = day; }
    const me = mine.has(m.from), next = list[i + 1];
    const tail = !next || mine.has(next.from) !== me || new Date(next.at) - d > 5 * 60000;
    out += `<div class="tx-row ${me ? "me" : "them"}"><div class="tx-b${tail ? " tail" : ""}">${esc(m.text)}</div></div>`;
    if (tail) out += `<div class="tx-meta ${me ? "me" : "them"}">${esc(isNaN(d) ? "" : d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }))}${me && m.read && !next ? " · Read" : ""}</div>`;
  });
  return out;
}
function dmListHtml() {
  const mine = dmMineSet(), cs = dmConvos();
  return cs.length ? `<ul class="tx-list">${cs.map((c) => { const n = keyName(c.partner); return `<li><button type="button" class="tx-item${c.unread ? " unread" : ""}" data-act="dm-open" data-k="${esc(c.partner)}"><span class="tx-av-wrap"><span class="tx-av" aria-hidden="true">${esc(initials(n))}</span>${presDot(presenceOfKey(c.partner), "pres-av")}</span><span class="tx-mid"><span class="tx-top"><strong>${esc(n)}</strong><span class="tx-when">${esc(dmTime(c.last.at))}</span></span><span class="tx-snip">${esc(mine.has(c.last.from) ? "You: " : "")}${esc(c.last.text)}</span></span>${c.unread ? `<span class="tx-dot" aria-label="${c.unread} unread"></span>` : ""}</button></li>`; }).join("")}</ul>` : '<p class="tx-empty">No conversations yet. Tap the pencil to start one.</p>';
}
let dmCompose = false;
function viewMessages() {
  if (dmWith) {
    const n = keyName(dmWith);
    return `<section class="tx"><div class="tx-card"><div class="tx-head"><button class="tx-back" data-act="dm-back" aria-label="All messages">‹</button><button type="button" class="tx-who" data-act="person" data-k="${esc(canonKey(dmWith))}"><span class="tx-av-wrap"><span class="tx-av sm" aria-hidden="true">${esc(initials(n))}</span>${presDot(presenceOfKey(dmWith), "pres-av")}</span><strong>${esc(n)}</strong></button><span></span></div>
    <div class="tx-thread" id="dm-msgs">${dmThreadHtml()}</div>
    <form data-form="dm" class="tx-compose"><label class="sr" for="dm-text">Message</label><textarea id="dm-text" name="text" required rows="1" placeholder="Message" enterkeyhint="send"></textarea><button class="tx-send" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg></button></form></div>
    <p class="tx-note">Messages are for work communication and may be reviewed by management.</p></section>`;
  }
  const people = dmPeople();
  return `<section class="tx"><div class="tx-card"><div class="tx-head list"><h2>Messages</h2><button class="tx-new" data-act="dm-compose" aria-label="New message" aria-expanded="${dmCompose}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button></div>
  ${dmCompose ? `<form data-form="dm-new" class="tx-newform"><label>To<select name="to" required><option value="">Choose a person</option>${people.map((p) => `<option value="${esc(p.key)}">${esc(p.name)}${p.sub ? " (" + esc(p.sub) + ")" : ""}</option>`).join("")}</select></label><div class="tx-compose inline"><label class="sr" for="dm-new-text">Message</label><textarea id="dm-new-text" name="text" required rows="1" placeholder="Message"></textarea><button class="tx-send" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg></button></div></form>` : ""}
  <div id="dm-list">${dmListHtml()}</div></div>
  <p class="tx-note">Messages are for work communication and may be reviewed by management.</p></section>`;
}
function dmToast(m, count) {
  let w = document.getElementById("chat-toast");
  if (!w) { w = document.createElement("div"); w.id = "chat-toast"; w.className = "chat-toast"; w.setAttribute("role", "status"); document.body.appendChild(w); }
  const who = keyName(m.from), text = m.text.length > 90 ? m.text.slice(0, 90) + "…" : m.text;
  w.innerHTML = `<a href="#messages" class="ct-link"><span class="ct-ic" aria-hidden="true">✉️</span><span><strong>${count > 1 ? count + " new messages" : "Message from " + esc(who)}</strong><span class="ct-text">${esc(text)}</span></span></a><button type="button" class="ct-x" aria-label="Dismiss">✕</button>`;
  w.hidden = false;
  w.querySelector(".ct-x").onclick = () => { w.hidden = true; };
  w.querySelector(".ct-link").onclick = () => { w.hidden = true; if (count === 1) { dmWith = canonKey(m.from); if (tab() === "messages") render(); } };
  clearTimeout(chatToast.t);
  chatToast.t = setTimeout(() => { w.hidden = true; }, 9000);
}
async function pollDMs() {
  if (AUTH !== "ok" || !S || !ME) return;
  const keys = myKeys();
  if (!keys.length) return;
  try {
    const q = (field) => queryItems(DM, { filters: [{ field, op: "in", value: keys }], sort: [{ field: "sentAt", direction: "desc" }], limit: 200 });
    const [a, b] = await Promise.all([q("toKey"), q("fromKey")]);
    const map = new Map();
    [...a.items, ...b.items].forEach((r) => map.set(r._id, { id: r._id, from: r.fromKey || "", to: r.toKey || "", text: r.text || "", at: r.sentAt || "", read: !!r.read }));
    const list = [...map.values()].sort((x, y) => String(x.at).localeCompare(String(y.at)));
    const mine = new Set(keys);
    const fresh = dmSeen ? list.filter((m) => !dmSeen.has(m.id) && !mine.has(m.from)) : [];
    const sig = (l) => l.map((m) => m.id + (m.read ? 1 : 0)).join(",");
    const changed = sig(list) !== sig(DMS);
    DMS = list; dmSeen = new Set(list.map((m) => m.id));
    if (tab() === "messages") {
      if (dmWith && document.visibilityState === "visible") markDMRead(dmWith);
      if (changed) {
        const t = document.getElementById("dm-msgs"), l = document.getElementById("dm-list");
        if (t) { const atBottom = t.scrollHeight - t.scrollTop - t.clientHeight < 80; t.innerHTML = dmThreadHtml(); if (atBottom) t.scrollTop = t.scrollHeight; }
        if (l) l.innerHTML = dmListHtml();
      }
    } else if (fresh.length) dmToast(fresh[fresh.length - 1], fresh.length);
    updateDMBadges();
  } catch (_) {}
}
/* ---------- phone alerts (web push) ---------- */
const PUSH = "PushSubscriptions";
const VAPID_PUBLIC = "BItfqygN7twGv_NsxChmKSHuTPnl4rdIzlWdb6-ZR97OOIUmJ-x2viUpFVGp4vzFXDkPsYm2Pgy06nwY5zrcMOI";
let pushState = "unknown";
const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").then(refreshPushState).catch(() => {});
async function refreshPushState() {
  if (!pushSupported()) { pushState = isIOS() && !isStandalone() ? "ios-install" : "unsupported"; return; }
  if (Notification.permission === "denied") { pushState = "denied"; return; }
  try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); pushState = sub ? "on" : "off"; } catch (_) { pushState = "off"; }
  paintPushRows();
}
function paintPushRows() {
  const el = document.getElementById("push-row"); if (el) { el.innerHTML = pushRowHtml(); el.hidden = !el.innerHTML; }
  const pr = document.getElementById("push-row-prof"); if (pr) pr.innerHTML = pushRowHtml(true);
}
function pushRowHtml(inProfile) {
  if (pushState === "on") return inProfile ? '<span class="small">📱 Phone alerts are <strong>on</strong> for this device.</span><button type="button" class="ghost" data-act="push-off">Turn off phone alerts</button>' : "";
  if (pushState === "off" || pushState === "unknown") return '<span class="small">📱 Get alerts on this device even when the board is closed.</span><button class="pri" data-act="push-on">Turn on phone alerts</button>';
  if (pushState === "ios-install") return '<span class="small">📱 On iPhone, add the board to your Home Screen first (Share → Add to Home Screen), open it from the icon, then turn on phone alerts here.</span>';
  if (pushState === "denied") return '<span class="small">📱 Alerts are blocked for this site. Allow notifications for icresponderboard.com in your phone or browser settings, then come back here.</span>';
  return '<span class="small">📱 This browser doesn\'t support phone alerts.</span>';
}
const b64uToBytes = (s) => { let t = s.replace(/-/g, "+").replace(/_/g, "/"); while (t.length % 4) t += "="; return Uint8Array.from(atob(t), (c) => c.charCodeAt(0)); };
async function pushOn() {
  try {
    const perm = await Notification.requestPermission();
    if (perm !== "granted") { pushState = perm === "denied" ? "denied" : "off"; return; }
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uToBytes(VAPID_PUBLIC) });
    const j = sub.toJSON();
    await insertItem(PUSH, { keys: myKeys().join(" "), email: ME.email, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, device: navigator.userAgent.slice(0, 140), createdAt: new Date().toISOString() });
    pushState = "on";
    setStatus("Phone alerts turned on");
  } catch (e) { setStatus("Couldn't turn on phone alerts: " + ((e && e.message) || "try again")); }
}
async function pushOff() {
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      const ep = sub.endpoint;
      await sub.unsubscribe();
      try { const page = await queryItems(PUSH, { filters: [{ field: "endpoint", op: "eq", value: ep }], limit: 20 }); for (const r of page.items) await removeItem(PUSH, r._id); } catch (_) {}
    }
    pushState = "off";
    setStatus("Phone alerts turned off");
  } catch (_) {}
}
/* ---------- admin: custom alerts ---------- */
let alertHist = null, alertSending = false;
const ALERT_LINKS = [["/index.html#month", "Main board"], ["/index.html#teamchat", "Company Chat"], ["/index.html#kudos", "Kudos"], ["/index.html#skills", "Skill Challenge"], ["/index.html#attendance", "Attendance"], ["/index.html#roster", "Roster"], ["/index.html#schedule", "Schedule"], ["/supervisor.html#nominate", "Supervisor Panel"]];
function alertGroups() {
  const g = [["all", "Everyone (operators and supervisors)"], ["ops", "All operators"], ["sups", "Supervisors and admins"]];
  const seen = new Set();
  S.ops.forEach((o) => { if (o.zone && o.zone !== "Unassigned" && o.shift && o.shift !== "Unassigned") seen.add(o.zone + "|" + o.shift); });
  [...seen].sort().forEach((k) => { const [z, sh] = k.split("|"); g.push(["crew:" + k, `${z} · ${sh} shift`]); });
  return g;
}
function alertRecipients(group, picks) {
  const keys = new Set();
  const staff = () => { S.sups.forEach((x) => keys.add(personKey("sup", x))); adminEmails().forEach((e) => keys.add("email:" + e)); };
  const supNames = new Set(S.sups.map((x) => low(x.name)));
  const opsOnly = S.ops.filter((o) => !supNames.has(low(o.name)));
  if (group === "all") { S.ops.forEach((o) => keys.add(personKey("op", o))); staff(); }
  else if (group === "ops") opsOnly.forEach((o) => keys.add(personKey("op", o)));
  else if (group === "sups") staff();
  else if (group.startsWith("crew:")) { const [z, sh] = group.slice(5).split("|"); S.ops.filter((o) => o.zone === z && o.shift === sh).forEach((o) => keys.add(personKey("op", o))); S.sups.filter((x) => x.zone === z && (x.shift === sh || /^all/i.test(x.shift || ""))).forEach((x) => keys.add(personKey("sup", x))); }
  else if (group === "pick") picks.forEach((k) => keys.add(k));
  return [...keys].filter(Boolean);
}
async function loadAlertHist() {
  try {
    const page = await queryItems(NOTIF, { filters: [{ field: "kind", op: "eq", value: "announce" }], sort: [{ field: "createdAt", direction: "desc" }], limit: 500 });
    const b = {};
    page.items.forEach((r) => { const k = r.batch || r.createdAt; const x = b[k] = b[k] || { title: r.title, body: r.body, at: r.createdAt, from: r.from, n: 0, read: 0 }; x.n++; if (r.read) x.read++; });
    alertHist = Object.values(b).sort((a, c) => String(c.at).localeCompare(String(a.at))).slice(0, 15);
  } catch (_) { alertHist = []; }
  if (tab() === "alerts") render();
}
function viewAlerts() {
  if (!isAdmin()) return viewAdminLocked();
  if (alertHist === null) { alertHist = []; loadAlertHist(); }
  const people = [...S.sups.map((x) => ["sup", x]), ...S.ops.filter((o) => !S.sups.some((x) => low(x.name) === low(o.name))).map((o) => ["op", o])].sort((a, b) => a[1].name.localeCompare(b[1].name));
  return `<section><h2>Send an alert</h2><p class="lead">Send your own announcement. It shows up in everyone's 🔔 bell, pops up on screen if they have the board open, and goes to their phone if they turned on phone alerts.</p>
  <div class="two"><div class="card"><form data-form="alert">
  <label>Title<input name="title" required maxlength="80" placeholder="e.g. Safety meeting Friday 7 AM"></label>
  <label>Message<textarea name="body" required rows="4" maxlength="220" placeholder="Keep it short. Phones show about two lines."></textarea></label>
  <label>Send to<select name="group" data-role="alert-group">${alertGroups().map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}<option value="pick">Pick specific people…</option></select></label>
  <fieldset class="alert-picks" data-for="alert-picks" hidden><legend class="small">Choose people</legend><div class="picks">${people.map(([k, o]) => `<label class="pick"><input type="checkbox" name="pick" value="${esc(personKey(k, o))}"> ${esc(o.name)}</label>`).join("")}</div></fieldset>
  <label>When they tap it, open<select name="link">${ALERT_LINKS.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select></label>
  <label class="row" style="margin:0;gap:8px;align-items:center;font-weight:600"><input type="checkbox" name="me" style="width:auto;min-height:0"> Also send to me (good for testing)</label>
  <div class="row"><button class="pri"${alertSending ? " disabled" : ""}>${alertSending ? "Sending…" : "Send alert"}</button></div></form></div>
  <div class="card"><h3>Recently sent</h3>${alertHist && alertHist.length ? `<ul class="list">${alertHist.map((h) => `<li><div><strong>${esc(h.title)}</strong><div class="small">${esc(h.body)}</div><div class="small">${esc(fmtAt(h.at))} · ${esc(h.from || "")} · sent to ${h.n} · read by ${h.read}</div></div></li>`).join("")}</ul>` : '<p class="small">No alerts sent yet.</p>'}</div></div></section>`;
}
/* ---------- notifications ---------- */
const NOTIF = "Notifications";
let NOTIFS = [], notifOpen = false, notifSeen = null;
const personKey = (kind, o) => o ? (o.email ? "email:" + o.email : kind + ":" + o.id) : "";
function myKeys() { const k = []; if (ME && ME.email) k.push("email:" + ME.email); const o = myOp(), su = mySup(); if (o) k.push("op:" + o.id); if (su) k.push("sup:" + su.id); return k; }
function peopleNamed(text, staffOnly) {
  const t = " " + low(text).replace(/[^a-z0-9@' -]/g, " ") + " ";
  const ppl = [...(staffOnly ? [] : S.ops.map((o) => ["op", o])), ...S.sups.map((o) => ["sup", o])];
  if (staffOnly) S.ops.filter((o) => o.email && adminEmails().includes(o.email)).forEach((o) => ppl.push(["op", o]));
  const firsts = {};
  ppl.forEach(([, o]) => { const f = low(o.name).split(" ")[0]; firsts[f] = (firsts[f] || 0) + 1; });
  return ppl.filter(([, o]) => {
    const n = low(o.name); if (n.length < 3) return false;
    const f = n.split(" ")[0];
    return t.includes(" " + n + " ") || t.includes(" @" + n + " ") || (firsts[f] === 1 && f.length > 2 && t.includes(" @" + f + " "));
  }).map(([k, o]) => personKey(k, o));
}
const adminKeys = () => adminEmails().map((e) => "email:" + e);
async function notify(keys, n) {
  const mine = new Set(myKeys()), from = myName() || "Someone", at = new Date().toISOString();
  for (const to of [...new Set(keys)].filter((k) => k && !mine.has(k))) {
    try { await insertItem(NOTIF, { to, kind: n.kind, title: n.title, body: String(n.body || "").slice(0, 220), link: n.link || "", from, createdAt: at, read: false }); } catch (_) {}
  }
}
async function pollNotifs() {
  if (AUTH !== "ok" || !S || !ME) return;
  const keys = myKeys();
  if (!keys.length) return;
  try {
    const page = await queryItems(NOTIF, { filters: [{ field: "to", op: "in", value: keys }], sort: [{ field: "createdAt", direction: "desc" }], limit: 50 });
    NOTIFS = page.items.map((r) => ({ id: r._id, kind: r.kind || "", title: r.title || "", body: r.body || "", link: r.link || "", from: r.from || "", at: r.createdAt || "", read: !!r.read }));
    const fresh = notifSeen ? NOTIFS.filter((x) => !x.read && !notifSeen.has(x.id)) : [];
    notifSeen = new Set(NOTIFS.map((x) => x.id));
    if (fresh.length) notifToast(fresh[0], fresh.length);
    updateNotifBadges();
    const panel = document.getElementById("notif-list");
    if (panel) panel.innerHTML = notifListHtml();
  } catch (_) {}
}
function updateNotifBadges() {
  const n = NOTIFS.filter((x) => !x.read).length;
  document.querySelectorAll("[data-notifbadge]").forEach((el) => { el.hidden = !n; el.textContent = n > 99 ? "99+" : String(n); });
}
function notifToast(x, count) {
  let w = document.getElementById("chat-toast");
  if (!w) { w = document.createElement("div"); w.id = "chat-toast"; w.className = "chat-toast"; w.setAttribute("role", "status"); document.body.appendChild(w); }
  w.innerHTML = `<a href="${esc(x.link || "#")}" class="ct-link" data-notif-id="${esc(x.id)}"><span class="ct-ic" aria-hidden="true">🔔</span><span><strong>${count > 1 ? count + " new notifications" : esc(x.title)}</strong><span class="ct-text">${esc(count > 1 ? x.title : x.body)}</span></span></a><button type="button" class="ct-x" aria-label="Dismiss">✕</button>`;
  w.hidden = false;
  w.querySelector(".ct-x").onclick = () => { w.hidden = true; };
  w.querySelector(".ct-link").onclick = () => { w.hidden = true; if (count === 1) markNotifs([x.id]); };
  clearTimeout(chatToast.t);
  chatToast.t = setTimeout(() => { w.hidden = true; }, 9000);
}
function markNotifs(ids) {
  const list = NOTIFS.filter((x) => ids.includes(x.id) && !x.read);
  list.forEach((x) => { x.read = true; patchItemFields(NOTIF, x.id, { read: true }).catch(() => {}); });
  updateNotifBadges();
}
function notifListHtml() {
  if (!NOTIFS.length) return '<p class="small" style="padding:8px 4px">No notifications yet. You\'ll hear about mentions, nominations and your Skill Challenge scores here.</p>';
  return `<ul class="notif-items">${NOTIFS.map((x) => `<li class="${x.read ? "" : "unread"}"><a href="${esc(x.link || "#")}" data-notif-id="${esc(x.id)}"><strong>${esc(x.title)}</strong>${x.body ? `<span class="nb">${esc(x.body)}</span>` : ""}<span class="small">${esc(x.from ? x.from + " · " : "")}${esc(fmtAt(x.at))}</span></a></li>`).join("")}</ul>`;
}
function notifBell() {
  const n = NOTIFS.filter((x) => !x.read).length;
  return `<button class="icon-btn bell" data-act="notif" aria-label="Notifications" aria-expanded="${notifOpen}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg><span class="cbadge" data-notifbadge${n ? "" : " hidden"}>${n > 99 ? "99+" : n}</span></button>`;
}
function notifPanel() {
  return notifOpen ? `<div class="notif-panel" role="dialog" aria-label="Notifications"><div class="np-head"><strong>Notifications</strong><div class="row" style="margin:0;gap:6px"><button class="ghost" data-act="notif-all">Mark all read</button><button class="ghost" data-act="notif" aria-label="Close notifications">✕</button></div></div><div class="push-row" id="push-row"${pushRowHtml() ? "" : " hidden"}>${pushRowHtml()}</div><div id="notif-list">${notifListHtml()}</div></div>` : "";
}
function viewKudos() {
  const names = [...new Set([...S.ops, ...S.sups].map((o) => o.name))].sort((a, b) => a.localeCompare(b));
  const list = S.kudos;
  return `<section><h2>Kudos</h2><p class="lead">Give a shout-out to someone who had your back. Everyone can see these.</p><div class="two"><div>${list.length ? `<ul class="list" style="margin:0">${list.map((k) => `<li><div><div><strong>${esc(k.from || "Someone")}</strong> <span class="small">thanked</span> <strong>${esc(k.to)}</strong> <span class="small">· ${esc(fmtAt(k.at))}</span></div><div style="white-space:pre-wrap;margin-top:4px">${esc(k.text)}</div></div>${isAdmin() ? delBtn("kudo|" + k.id, "Delete") : ""}</li>`).join("")}</ul>` : '<div class="card"><p class="small">No kudos yet. Be the first to thank someone.</p></div>'}</div>
  <div class="card"><h3>Give kudos</h3><form data-form="kudo"><input type="hidden" name="from" value="${esc(myName())}"><p class="small signed-as">Giving kudos as <strong>${esc(myName())}</strong></p><label>Who are you thanking?${names.length ? `<select name="to" required><option value="">Choose a name…</option>${names.map((n) => `<option>${esc(n)}</option>`).join("")}</select>` : `<input name="to" required>`}</label><label>What did they do?<textarea name="text" required rows="4" placeholder="e.g. Covered my call on I-40 Tuesday so I could get to my kid's game."></textarea></label><button class="pri">Post kudos</button></form></div></div></section>`;
}
const pwInput = (name, label, extra) => `<label>${label}<input name="${name}" type="password" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" required${extra || ""}></label>`;
function viewAdminLocked() {
  return `<section><h2>Admin only</h2><p class="lead">The Admin Panel is where winners are picked and access is managed. Your work email (${esc(ME ? ME.email : "")}) isn't on the admin list.</p><a class="pri navlink" href="/index.html">Back to the board</a></section>`;
}
const SCHED_DEFAULT = "https://1drv.ms/x/c/19a7f0d349ce5f09/IQBxNaa2KYIWTIvnBwSDnnI1AeI1mrp4ClY-g0AbR-ZkFgk";
function schedLink() { return (S && S.settings.schedUrl) || SCHED_DEFAULT; }
function schedOpen(raw) {
  const u = String(raw || "").trim();
  const m = u.match(/src\s*=\s*["']([^"']+)["']/i);
  const v = m ? m[1].replace(/&amp;/g, "&") : u;
  return /^https:\/\//i.test(v) ? v : "";
}
function schedSrc(raw) {
  let u = schedOpen(raw);
  if (!u) return "";
  if (/1drv\.ms|onedrive\.live\.com|sharepoint\.com/i.test(u) && !/[?&]em=2/.test(u)) u += (u.includes("?") ? "&" : "?") + "em=2&wdAllowInteractivity=False&wdHideGridlines=True&wdHideHeaders=True&wdDownloadButton=False";
  return u;
}
function viewSchedule() {
  const raw = schedLink(), src = schedSrc(raw), open = schedOpen(raw);
  const frame = src ? `<div class="card sched-card"><iframe class="sched-frame" src="${esc(src)}" title="Live schedule" loading="lazy" allowfullscreen></iframe></div>` : '<div class="card empty"><p>No schedule link yet.</p></div>';
  const openBtn = open ? `<a class="refresh navlink" href="${esc(open)}" target="_blank" rel="noopener">Open full schedule ↗</a>` : "";
  if (MODE === "admin") {
    return `<section><h2>Schedule</h2><p class="lead">Paste the share link, or the embed code from Excel (File → Share → Embed), for the live schedule. The board's Schedule tab switches over as soon as you save.</p><div class="card"><form data-form="sched"><label>Schedule link or embed code<textarea name="url" rows="3" required>${esc(S.settings.schedUrl || SCHED_DEFAULT)}</textarea></label><button class="pri">Save schedule link</button></form></div><h3 style="margin-top:24px">Preview</h3>${frame}<div class="row">${openBtn}</div></section>`;
  }
  return `<section><h2>Schedule</h2><p class="lead">The live schedule. Any changes made to it show up here automatically.</p>${frame}<div class="row">${openBtn}<span class="small">If the schedule doesn't load, tap Open full schedule.</span></div></section>`;
}let acctTracked = false;
const LOGIN_WATCH = ["sbaker@incidentclear.com", "dhahne@incidentclear.com", "drichards@incidentclear.com"], LOGIN_TO = "email:jbuchanan@incidentclear.com";
async function loginPing(name) {
  try { await insertItem(NOTIF, { to: LOGIN_TO, kind: "login", title: `${name} just signed in`, body: "Signed in to the IMAP Board.", link: "/admin.html#accounts", from: "IMAP Board", createdAt: new Date().toISOString(), read: false }); } catch (_) {}
}
async function trackAccount() {
  try {
    const now = new Date().toISOString(), name = myName() || ME.name || ME.email;
    const a = S.acct.find((x) => x.email === ME.email);
    if (LOGIN_WATCH.includes(ME.email) && (!a || !a.last || Date.now() - new Date(a.last).getTime() > 3600000)) loginPing(name);
    if (!a) { if (!adminEmails().includes(ME.email)) return; const it = await insertItem(C.acct, { email: ME.email, name, firstSeen: now, lastSeen: now, passwordChanged: true }); S.acct.push({ id: it._id, email: ME.email, name, first: now, last: now, pwOk: true }); }
    else if (!a.first || !a.last || Date.now() - new Date(a.last).getTime() > 3600000 || a.name !== name) { const p = { lastSeen: now, name }; if (!a.first) p.firstSeen = now; await patchItemFields(C.acct, a.id, p); a.last = now; a.name = name; if (!a.first) a.first = now; }
  } catch (_) {}
}
function acctRank(email) {
  const s = S.sups.find((o) => o.email === email), t = low(s && s.title);
  if (/president|\bvp\b/.test(t)) return -1;
  if (/regional/.test(t)) return 0;
  if (/manager|director/.test(t)) return 1;
  if (adminEmails().includes(email)) return 2;
  if (s) return 3;
  return S.ops.some((x) => x.email === email) ? 4 : 5;
}
function acctRole(email) {
  const s = S.sups.find((o) => o.email === email), admin = adminEmails().includes(email);
  if (s && s.title) return s.title + (admin ? " · Admin" : "");
  if (admin) return "Admin";
  if (s) return "Supervisor";
  const o = S.ops.find((x) => x.email === email);
  return o ? "Operator" + (o.unit ? " · Unit " + o.unit : "") : "No profile yet";
}
function notInvited() {
  if (!S || AUTH !== "ok" || !ME) return false;
  if ((S.settings.blocked || []).includes(ME.email) && !adminEmails().includes(ME.email)) return true;
  if (adminEmails().includes(ME.email)) return false;
  if (S.sups.some((o) => o.email && o.email === ME.email)) return false;
  return !S.acct.some((a) => a.email === ME.email);
}
let pwNote = "", askPush = false;
function viewAskPush() {
  const st = pushState;
  const body = st === "ios-install"
    ? `<p>To get alerts on an iPhone, the board has to be on your Home Screen first:</p><ol class="steps"><li>In Safari, tap <strong>•••</strong> or <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</li><li>Open the board from the new icon.</li><li>Tap the 🔔 bell at the top and turn on phone alerts.</li></ol><div class="row"><button class="pri" data-act="askpush-done">Got it, continue</button></div>`
    : st === "denied" ? `<p>Notifications are blocked for this site. You can allow them later in your phone or browser settings.</p><div class="row"><button class="pri" data-act="askpush-done">Continue</button></div>`
    : `<p>Get a heads-up on your phone when someone messages you, mentions you, nominates you or scores your Skill Challenge answer, even when the board is closed.</p><div class="row"><button class="pri" data-act="askpush-on">Turn on phone alerts</button><button class="ghost" data-act="askpush-done">Not now</button></div><p class="small" style="margin-top:10px">You can change this any time from your Profile.</p>`;
  return `<section><div class="card" style="max-width:520px"><h2>📱 Turn on phone alerts?</h2>${body}</div></section>`;
}
function needsPw() { if (!S || !ME || AUTH !== "ok") return false; const a = S.acct.find((x) => x.email === ME.email); return !!a && !a.pwOk; }
function viewPwChange() {
  return `<section><div class="card" style="max-width:520px"><h2>Choose your own password</h2><p class="lead">Welcome! You signed in with a temporary password. Before you continue, pick a new password that only you know.</p>
  ${pwNote ? `<p class="note">${pwNote}</p>` : ""}
  <form data-form="pwchange"><label>New password<input name="pw1" type="password" required minlength="8" autocomplete="new-password"></label>
  <label>Type it again<input name="pw2" type="password" required minlength="8" autocomplete="new-password"></label>
  <p class="small">At least 8 characters. Don't reuse your temporary password.</p>
  <label class="row" style="margin:0;gap:8px;align-items:center;font-weight:600"><input type="checkbox" data-role="pwshow" style="width:auto;min-height:0"> Show passwords</label>
  <div class="row"><button class="pri">Save password and continue</button></div></form>
  <p class="small" style="margin-top:12px">Signed in as ${esc(ME.email)}. Wrong account? Use Sign out at the top.</p></div></section>`;
}
function viewNotInvited() {
  return `<section><div class="card" style="max-width:560px"><h2>Account not set up yet</h2><p class="lead">You're signed in as <strong>${esc(ME.email)}</strong>, but this account wasn't created by the program lead. Accounts for the Recognition Board are set up by an admin. Ask your supervisor to have you added.</p><button class="pri" data-act="signout">Sign out</button></div></section>`;
}function viewAccounts() {
  setTimeout(mountCaptchas, 0);
  const extra = S.ops.filter((o) => o.email && !S.acct.some((a) => a.email === o.email)).map((o) => ({ email: o.email, name: o.name, first: "", last: "" }));
  const list = [...S.acct, ...extra].sort((a, b) => acctRank(a.email) - acctRank(b.email) || String(a.name).localeCompare(String(b.name)));
  const when = (a) => (a.id && !a.pwOk ? "Still on temporary password · " : "") + (a.first ? `Joined ${esc(fmtAt(a.first))} · Last signed in ${esc(fmtAt(a.last))}` : a.id ? "Account created · hasn't signed in yet" : "Signed up before tracking started");
  return `<section><h2>Accounts (${list.length})</h2><p class="lead">Everyone who has signed in to the board. For security, nobody can see or type in someone else's password. Tap <strong>Send password reset</strong> and they'll get an email with a link to set a new one.</p><div class="card" style="margin-bottom:20px"><h3>Create an account for someone</h3><p class="small">Set a temporary password and share it with them. They can change it any time with Forgot password? on the sign-in page.</p><form data-form="acct-create"><div class="f2"><label>First name<input name="first" required autocomplete="off"></label><label>Last name<input name="last" required autocomplete="off"></label></div><div class="f2"><label>Work email<input name="email" type="email" required autocapitalize="off" spellcheck="false" autocomplete="off" placeholder="name@incidentclear.com"></label><label>Temporary password<input name="password" type="text" required minlength="6" autocapitalize="off" spellcheck="false" autocomplete="off"></label></div><div class="cap-box"></div><button class="pri">Create account</button></form></div>${list.length ? `<div class="card"><ul class="list">${list.map((a) => `<li><div><strong>${esc(a.name || a.email)}</strong> <span class="tag">${esc(acctRole(a.email))}</span><div class="small">${esc(a.email)}</div><div class="small">${when(a)}</div></div><div class="row" style="margin-top:0"><button class="ghost" data-act="acct-reset" data-email="${esc(a.email)}">Send password reset</button></div></li>`).join("")}</ul></div>` : '<div class="card empty"><p>No one has signed in yet.</p></div>'}<p class="small" style="margin-top:16px">People show up here when they sign in. To delete someone's account completely, use your Wix dashboard under Contacts → Site Members.</p></section>`;
}
function backupNote() {
  const at = S.settings.lastBackupAt;
  if (!at) return '<div class="card" style="margin-bottom:16px"><strong>Automatic backups</strong><p class="small" style="margin:4px 0 0">The first weekly backup hasn\'t run yet. It saves everything on the board once a week.</p></div>';
  const d = new Date(at), next = new Date(d.getTime() + 7 * 86400000), f = (x) => x.toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  return `<div class="card" style="margin-bottom:16px"><strong>✅ Automatic backups are on</strong><p class="small" style="margin:4px 0 0">Last backup: ${esc(f(d))} (${S.settings.lastBackupItems} items). Next one around ${esc(f(next))}. The last 8 weekly backups are kept safely in Wix.</p></div>`;
}
function viewPasscodes() {
  const sups = S.sups.slice().sort((a, b) => (b.title ? 1 : 0) - (a.title ? 1 : 0) || a.name.localeCompare(b.name));
  return `<section><h2>Access</h2><p class="lead">Everyone signs in with their @incidentclear.com work email. Use this page to choose who can open the Supervisor Panel and this Admin Panel. Everyone else with a work email can see the main board.</p>${backupNote()}<div class="two">
  <div class="card"><h3>Admin Panel</h3><p class="small">These work emails can open the Admin Panel and the Supervisor Panel. One email per line.</p><form data-form="access-admins"><label>Admin emails<textarea name="emails" rows="4" required>${esc(adminEmails().join("\n"))}</textarea></label><button class="pri">Save admin emails</button></form></div>
  <div class="card"><h3>Supervisor Panel</h3><p class="small">Enter each supervisor's work email so they can open the Supervisor Panel. Leave it blank to block access.</p>${sups.length ? sups.map((o) => `<form data-form="sup-email" data-id="${esc(o.id)}" style="margin-bottom:16px"><label>${esc(o.name)}${o.title ? ` · ${esc(o.title)}` : ""}<input name="email" type="email" autocapitalize="off" spellcheck="false" placeholder="name@incidentclear.com" value="${esc(o.email)}"></label><button class="ghost">Save</button></form>`).join("") : '<p class="small">Add supervisors in the Supervisors tab first.</p>'}</div></div></section>`;
}
async function postKudo(from, to, message) {
  const k = { fromName: from || "A supervisor", toName: to, message, postedAt: new Date().toISOString() };
  const it = await insertItem(C.kudo, k);
  S.kudos.unshift({ id: it._id, from: k.fromName, to: k.toName, text: k.message, at: k.postedAt });
  return it._id;
}
function viewPointsAdmin() {
  const y = M.slice(0, 4), rows = standings(y), P = S.settings.points;
  const lab = { oom: "Operator of the Month", skill: "Skill shout-out", comeback: "Most Improved win", nom: "Nomination received", att: "Clean attendance month", daily: "Daily Question correct", dqchamp: "Daily Question Champion" };
  const adj = (S.adj || []).filter((x) => (x.month || "").startsWith(y));
  return `<section><h2>${esc(y)} points</h2><p class="lead">Add or take away points for any operator, and set how many points each award is worth. Changes show up in the standings right away.</p>
  <div class="two"><div class="card"><h3>Standings</h3>${rows.length ? `<table><thead><tr><th>#</th><th>Operator</th><th style="text-align:right">Points</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(opName(r.id))}${r.adjPts ? ` <span class="small">(adjusted ${r.adjPts > 0 ? "+" : ""}${r.adjPts})</span>` : ""}</td><td style="text-align:right"><strong>${r.total}</strong></td></tr>`).join("")}</tbody></table>` : '<p class="small">No points yet this year.</p>'}
  <h3 style="margin-top:24px">Adjust points</h3>${S.ops.length ? `<form data-form="adj"><label>Operator<select name="op" required>${opOptions()}</select></label><label>Points (use a minus sign to take points away)<input name="pts" type="number" step="1" required placeholder="e.g. 5 or -3"></label><label>Reason<input name="reason" required placeholder="e.g. Covered three extra shifts"></label><button class="pri">Save adjustment</button></form>` : '<p class="small">Add operators to the roster first.</p>'}
  ${adj.length ? `<h3 style="margin-top:24px">Adjustment history</h3><ul class="list">${adj.map((x) => `<li><div><strong>${esc(opName(x.op))}</strong> <span class="score" style="font-size:18px">${x.pts > 0 ? "+" : ""}${x.pts}</span><div class="small">${esc(x.reason)} · ${esc(fmtAt(x.at))}</div></div>${delBtn("adj|" + x.id, "Undo")}</li>`).join("")}</ul>` : ""}</div>
  <div class="card"><h3>Points per award</h3><form data-form="pointvals">${Object.keys(lab).map((k) => `<label>${lab[k]}<input type="number" min="0" name="p_${k}" value="${P[k]}"></label>`).join("")}<button class="pri">Save point values</button></form></div></div></section>`;
}
function viewSugAdmin() {
  const assigned = S.sug.filter((x) => x.assigned);
  const unassigned = S.sug.filter((x) => !x.assigned);
  const groups = {};
  assigned.forEach((x) => { (groups[x.assigned] = groups[x.assigned] || []).push(x); });
  const names = Object.keys(groups).sort((a, b) => a.localeCompare(b));
  const pill = (st) => `<span class="pill pill-${esc(String(st).toLowerCase().replace(/\s+/g, "-"))}">${esc(st)}</span>`;
  const li = (x) => `<li><div><div>${pill(x.status)} <span class="small">${esc(x.cat)} · ${esc(fmtAt(x.at))} · from ${esc(x.name || "Anonymous")}</span></div><div style="white-space:pre-wrap;margin-top:6px">${esc(x.text)}</div>${x.note ? `<div class="small" style="margin-top:6px"><strong>Notes:</strong> ${esc(x.note)}</div>` : ""}</div></li>`;
  const open = (list) => list.filter((x) => !["Done", "Not planned"].includes(x.status)).length;
  return `<section><h2>Assigned suggestions</h2><p class="lead">${assigned.length} assigned, ${unassigned.length} waiting for a supervisor. Supervisors pick suggestions up in the Suggestions inbox of the Supervisor Panel.</p>
  ${names.length ? `<div class="grid">${names.map((n) => `<div class="card"><h3>${esc(n)} <span class="small">(${groups[n].length} assigned · ${open(groups[n])} open)</span></h3><ul class="list">${groups[n].map(li).join("")}</ul></div>`).join("")}</div>` : '<div class="card"><p class="small">No suggestions have been assigned yet.</p></div>'}
  ${unassigned.length ? `<h3 style="margin-top:32px">Unassigned (${unassigned.length})</h3><ul class="list">${unassigned.map(li).join("")}</ul>` : ""}</section>`;
}
let editId = null;function rosterLi(kind, o) {
  const key = kind + "|" + o.id;
  if (editId === key) {
    const zones = [...S.settings.zones, ...(kind === "sup" ? ["All zones", "Spare"] : [])];
    const shifts = [...S.settings.shifts, ...(kind === "sup" ? ["All shifts"] : [])];
    const opt = (list, cur) => [...new Set([...list, cur].filter(Boolean))].map((z) => `<option${z === cur ? " selected" : ""}>${esc(z)}</option>`).join("");
    return `<li><form data-form="edit-person" data-key="${esc(key)}" style="flex:1 1 100%"><div class="f2"><label>Name<input name="name" required value="${esc(o.name)}"></label><label>Zone<select name="zone">${opt(zones, o.zone)}</select></label><label>Shift<select name="shift">${opt(shifts, o.shift)}</select></label></div><div class="row" style="margin-top:0"><button class="pri">Save changes</button><button type="button" class="ghost" data-act="edit-cancel">Cancel</button></div></form></li>`;
  }
  return `<li><div><strong>${esc(o.name)}</strong> <span class="small">${o.title ? esc(o.title) : esc(o.zone) + " · " + esc(o.shift)}</span></div><div class="row" style="margin-top:0"><button class="ghost" data-act="edit" data-key="${esc(key)}">Edit</button>${delBtn(key, "Remove")}</div></li>`;
}
function viewSupsAdmin() {  return `<section><h2>Supervisors</h2><p class="lead">Only you can add or remove supervisors. They show up as names to pick from when supervisors nominate, judge and chat.</p><div class="card" style="max-width:760px">
  ${S.sups.some((o) => o.title) ? `<h3>Management</h3><ul class="list" style="margin-bottom:28px">${S.sups.filter((o) => o.title).map((o) => rosterLi("sup", o)).join("")}</ul>` : ""}<h3>Supervisors (${S.sups.filter((o) => !o.title).length})</h3>${S.sups.some((o) => !o.title) ? `<ul class="list">${S.sups.filter((o) => !o.title).map((o) => rosterLi("sup", o)).join("")}</ul>` : '<p class="small">No supervisors yet. Add them here so they can pick their name when they nominate or chat.</p>'}
  <form data-form="sup" style="margin-top:14px"><div class="f2"><label>Supervisor name<input name="name" required></label><label>Zone<select name="zone">${S.settings.zones.map((z) => `<option>${esc(z)}</option>`).join("")}<option>All zones</option><option>Spare</option></select></label><label>Shift<select name="shift">${S.settings.shifts.map((z) => `<option>${esc(z)}</option>`).join("")}<option>All shifts</option></select></label></div><button class="pri">Add supervisor</button></form></div></section>`;
}
function viewNomsAdmin() {
  const noms = S.noms.filter((x) => x.month === M).sort((a, b) => opName(a.op).localeCompare(opName(b.op)));
  const oomN = noms.filter((x) => x.prog === "oom");
  const cbs = S.cb.filter((c) => c.month === M);
  const where = (id) => { const o = op(id); return o ? `<span class="small">${esc(o.zone)} · ${esc(o.shift)}</span>` : ""; };
  const item = (x, action) => `<li><div><strong>${esc(opName(x.op))}</strong> ${where(x.op)}<div class="small">Nominated by ${esc(x.by || "a supervisor")}</div><div style="white-space:pre-wrap;margin-top:4px">${esc(x.reason)}</div>${critTags(x.crit)}<div class="row">${action}${delBtn("nom|" + x.id, "Remove")}</div></div></li>`;
  const oomItem = (x) => {
    const o = op(x.op);
    const won = S.oom.some((w) => w.month === M && w.op === x.op);
    const taken = o && S.oom.find((w) => w.month === M && w.zone === o.zone && w.shift === o.shift);
    if (o && isSpare(o.zone) && !won) return item(x, '<span class="small">Spare operator: pick them from the zone they covered on the Operator of the Month tab.</span>');
    return item(x, won ? '<span class="ok">Winner</span>' : !o ? "" : `<button class="${taken ? "" : "pri"}" data-act="pick-oom" data-key="${esc(o.zone + "|" + o.shift)}" data-op="${esc(x.op)}">${taken ? "Make winner instead" : "Pick as winner"}</button>`);
  };
  const cbItem = (c) => `<li><div><strong>${esc(opName(c.op))}</strong> ${where(c.op)}<div class="small">${esc(c.area)}</div><div class="f2" style="margin-top:6px"><div><div class="small">Last month</div>${esc(c.before)}</div><div><div class="small">This month</div>${esc(c.after)}</div></div><div class="row">${c.win ? '<span class="ok">Winner</span>' : `<button class="pri" data-act="cb-win" data-id="${esc(c.id)}">Pick as winner</button>`}${delBtn("cb|" + c.id, "Remove")}</div></div></li>`;
  const card = (title, list, render, empty) => `<div class="card"><h3>${title} <span class="small">(${list.length})</span></h3>${list.length ? `<ul class="list">${list.map(render).join("")}</ul>` : `<p class="small">${empty}</p>`}</div>`;
  const total = oomN.length + cbs.length;
  return `<section><h2>Nominations · ${esc(mLabel(M))}</h2><p class="lead">${total} nomination${total === 1 ? "" : "s"} from supervisors this month. Review them and pick winners right here, or use the month arrows to look back.</p>
  <div class="grid">${card("Operator of the Month", oomN, oomItem, "No nominations yet.")}${card("Most Improved Operator", cbs, cbItem, "No candidates yet.")}</div></section>`;
}
let pendingPop = null;
function showPop(p) {
  let w = document.getElementById("notice");
  if (!w) { w = document.createElement("div"); w.id = "notice"; w.className = "notice-wrap"; document.body.appendChild(w); }
  w.hidden = false;
  w.innerHTML = `<div class="notice" role="dialog" aria-modal="true" aria-labelledby="notice-h"><div class="notice-badge">✓</div><h3 id="notice-h">${esc(p.t)}</h3><p>${esc(p.m)}</p>${p.s ? `<p class="small">${esc(p.s)}</p>` : ""}<button class="pri" data-notice="close">Got it</button></div>`;
  const btn = w.querySelector("button");
  if (btn) btn.focus();
}
const progLabel = (p) => p === "cb" ? "Most Improved Operator" : "Operator of the Month";
const POPS = {
  nominate: (d, g) => ({ t: "Nomination submitted", m: `Thanks for recognizing ${opName(g("op"))}! Your nomination for ${progLabel(g("prog"))} is in and posted to Kudos.`, s: "The program lead will review it before winners are picked." }),
  scen: (d, g) => ({ t: "Question scheduled", m: `"${g("title")}" goes live ${fmtRel(etMonday530(g("release")))}.`, s: "It stays hidden from operators until then." }),
  op: (d, g) => ({ t: "Operator added", m: `${g("name")} is on the roster and can now be nominated and answer the Skill Challenge.` }),
  settings: () => ({ t: "Settings saved", m: "Zones, shifts, point values and the nomination deadline are updated.", s: "Standings recalculate automatically." }),
  sup: (d, g) => ({ t: "Supervisor added", m: `${g("name")} can now pick their name when nominating, judging and chatting.`, s: "Share the Supervisor Panel passcode with them separately." }),
  sched: () => ({ t: "Schedule updated", m: "The Schedule tab on the board now shows this link.", s: "Open the board's Schedule tab to make sure it loads." }),  "access-admins": () => ({ t: "Admin access updated", m: "Only the emails on the list can open the Admin Panel.", s: "Changes apply the next time someone loads the page." }),
  "sup-email": (d, g) => ({ t: "Supervisor access updated", m: g("email") ? `${g("email")} can now open the Supervisor Panel.` : "That supervisor no longer has Supervisor Panel access." }),  profile: (d, g) => ({ t: "You're all set", m: `Welcome, ${g("first")}! Your name now fills in automatically across the board.`, s: "Tap Profile at the top any time to change your name or unit number." }),  sug: () => ({ t: "Suggestion sent", m: "Thanks for speaking up! Your suggestion went straight to the supervisors.", s: "Only supervisors can read it." }),
  "sug-review": (d, g, f) => { const s = S.sug.find((x) => x.id === f.dataset.id); const who = s && s.status === g("status") && s.assigned ? s.assigned : g("by"); return { t: "Suggestion updated", m: `Marked as "${g("status")}" and assigned to ${who}.`, s: "If they left their name, let them know where it stands." }; },
  kudo: (d, g) => ({ t: "Kudos posted", m: `Thanks for recognizing ${g("to")}! Your kudos is up on the board for everyone to see.` }),
  adj: (d, g) => { const p = parseInt(g("pts"), 10); return { t: "Points adjusted", m: `${p > 0 ? "+" : ""}${p} points for ${opName(g("op"))}.`, s: "It shows in the standings and the adjustment history now." }; },
  pointvals: () => ({ t: "Point values saved", m: "The standings have been recalculated with the new values." }),
  setsup: () => ({ t: "Supervisor passcode changed", m: "Share the new passcode with your supervisors. The old one no longer works." }),
  admincode: () => ({ t: "Admin passcode changed", m: "Keep it somewhere safe. The old one no longer works." }),
  "edit-person": (d, g) => ({ t: "Changes saved", m: `${g("name")}'s details are updated.` })
};
function viewLocked(what) {  return `<section><h2>Supervisors only</h2><p class="lead">${what === "panel" ? "The Supervisor Panel holds nominations, the suggestions inbox, the supervisor chat, standings and the roster." : what === "standings" ? "Standings, the roster and settings are for supervisors." : what === "chat" ? "The chat is for supervisors only." : "Nominations are submitted by supervisors."} Your work email (${esc(ME ? ME.email : "")}) isn't on the supervisor list yet. Ask the program lead to add it in the Admin Panel under Access.</p></section>`;
}
function viewNominate() {
  if (!supOk()) return viewLocked();
  const progName = { oom: "Operator of the Month" };
  const mine = S.noms.filter((x) => x.month === M && x.prog === "oom").slice().reverse();
  const cbs = S.cb.filter((c) => c.month === M);
  return `<section><h2>Nominate an operator · ${esc(mLabel(M))}</h2>${deadlineBanner()}<p class="lead">Recognize an operator who earned it. Your nomination goes straight to the program you pick, and management makes the final call.</p>${noRoster()}
  <div class="two"><div class="card"><form data-form="nominate">
  <label>Program<select name="prog" data-role="prog"><option value="oom">Operator of the Month</option><option value="cb">Most Improved Operator (biggest improvement)</option></select></label>
  <label>Operator<select name="op" required>${opOptions()}</select></label>
  ${supByField()}
  <div data-for="std"><label>Why they deserve it<textarea name="reason"></textarea></label>
  <div style="margin-top:12px"><div class="small" style="margin-bottom:6px">What stood out</div><div class="chips">${CRIT.map((c) => `<label><input type="checkbox" name="crit" value="${esc(c)}">${esc(c)}</label>`).join("")}</div></div></div>
  <div data-for="cb" hidden><div style="display:grid;gap:12px"><label>What improved<input name="area" placeholder="e.g. Response times, report quality, attendance"></label><label>Where they were last month<textarea name="before"></textarea></label><label>Where they are now<textarea name="after"></textarea></label></div></div>
  <button class="pri">Submit nomination</button></form></div>
  <div class="card"><h3>This month's nominations (${mine.length + cbs.length})</h3>${mine.length || cbs.length ? `<ul class="list">${mine.map((x) => `<li><div><strong>${esc(opName(x.op))}</strong> <span class="small">${esc(progName[x.prog] || "")} · by ${esc(x.by)}</span><div>${esc(x.reason)}</div>${critTags(x.crit)}</div>${delBtn("nom|" + x.id, "Withdraw")}</li>`).join("")}${cbs.map((c) => `<li><div><strong>${esc(opName(c.op))}</strong> <span class="small">Most Improved Operator</span><div>${esc(c.area)}</div></div></li>`).join("")}</ul>` : '<p class="small">None yet. Be the first.</p>'}</div></div></section>`;
}

const isSpare = (z) => String(z || "").trim().toLowerCase() === "spare";
const oomZones = () => S.settings.zones.filter((z) => !isSpare(z));
function viewMonth() {
  const cards = [];
  for (const z of oomZones()) for (const sh of S.settings.shifts) {
    const w = S.oom.find((x) => x.month === M && x.zone === z && x.shift === sh);
    const key = z + "|" + sh;
    if (w) {
      const n = opName(w.op);
      cards.push(`<div class="card win"><div class="tag">${esc(z)} · ${esc(sh)} shift</div><div class="name">${esc(n)}</div>
      <div class="row">${certBtn("Operator of the Month", n, z + " · " + sh + " shift", M)}
      ${isAdmin() ? delBtn("oom|" + w.id, "Change winner") : ""}</div>
      ${`<div class="script">${esc(radioScript(n))}</div>`}</div>`);
    } else {
      const noms = S.noms.filter((x) => x.prog === "oom" && x.month === M && op(x.op) && op(x.op).zone === z && op(x.op).shift === sh);
      cards.push(`<div class="card"><div class="tag">${esc(z)} · ${esc(sh)} shift</div><div class="name" style="color:var(--mute)">No winner yet</div>
      ${noms.length ? `<ul class="list">${noms.map((x) => `<li><div><strong>${esc(opName(x.op))}</strong> <span class="small">nominated by ${esc(x.by)}</span><div>${esc(x.reason)}</div>${critTags(x.crit)}</div>${isAdmin() ? `<button class="pri" data-act="pick-oom" data-key="${esc(key)}" data-op="${esc(x.op)}">Select</button>` : ""}</li>`).join("")}</ul>` : '<p class="small">No nominations for this slot yet.</p>'}
      ${isAdmin() ? `<div class="row"><select data-role="pick" aria-label="Pick from roster" style="flex:1 1 180px">${opOptions("", (o) => (o.zone === z || isSpare(o.zone)) && o.shift === sh)}</select><button data-act="pick-oom" data-key="${esc(key)}">Select</button></div>` : '<p class="small">The winner is announced here once selected.</p>'}</div>`);
    }
  }
  const done = S.oom.filter((x) => x.month === M).length, total = oomZones().length * S.settings.shifts.length;
  return `<section><h2>Operator of the Month · ${esc(mLabel(M))}</h2><p class="lead">One winner per zone and shift. ${done} of ${total} picked so far this month.</p>${noRoster()}
  <div class="grid">${cards.join("")}</div></section><section><div class="card how"><h3>How it works</h3><ol class="steps"><li><strong>Supervisors nominate.</strong> All month long, supervisors recognize operators who stand out for safety, professionalism, teamwork and going above and beyond.</li><li><strong>One winner per zone and shift.</strong> The program lead reviews every nomination and picks an Operator of the Month for each zone and shift.</li><li><strong>Winners get celebrated.</strong> Their name goes up right here with a congratulations message, plus a certificate, points in the standings and a permanent spot on the Wall of Fame.</li></ol></div></section>`;
}


const ET = "America/New_York";
const fmtRel = (iso) => new Date(iso).toLocaleString("en-US", { timeZone: ET, weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const weekOf = (iso) => new Date(iso).toLocaleDateString("en-US", { timeZone: ET, month: "long", day: "numeric" });
const relOf = (s) => s.release || (s.month + "-01T10:30:00.000Z");
function etMonday530(ymd) {
  const [y, m, d] = ymd.split("-").map(Number);
  for (const h of [9, 10, 11]) {
    const t = new Date(Date.UTC(y, m - 1, d, h, 30));
    const s = t.toLocaleTimeString("en-US", { timeZone: ET, hour: "2-digit", minute: "2-digit", hour12: false });
    if (s === "05:30") return t.toISOString();
  }
  return new Date(Date.UTC(y, m - 1, d, 10, 30)).toISOString();
}
function nextMondayYmd(afterIso) {
  const base = afterIso ? new Date(new Date(afterIso).getTime() + 86400000) : new Date();
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: ET, year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" }).formatToParts(base).map((x) => [x.type, x.value]));
  const dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
  const add = ((1 - dow + 7) % 7) || 7;
  const t = new Date(Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day) + add));
  return t.getUTCFullYear() + "-" + String(t.getUTCMonth() + 1).padStart(2, "0") + "-" + String(t.getUTCDate()).padStart(2, "0");
}
let draft = [], selIdx = -1, drag = null, ansText = "", curScene = "basic";
const ansOp = () => (myOp() ? myOp().id : "");
const SCENE_TOOLS = [["truck", "IMAP truck"], ["cone", "Cone"], ["car", "Vehicle"], ["police", "Police"], ["fire", "Fire truck"], ["ems", "Ambulance"], ["flare", "Flare"], ["person", "Person"]];
const carSvg = (c, extra) => `<rect x="-22" y="-11" width="44" height="22" rx="6" fill="${c}" stroke="#1b1c1d" stroke-width="1.5"/><rect x="4" y="-9" width="10" height="18" rx="2" fill="#2b3a4b"/><rect x="-16" y="-9" width="8" height="18" rx="2" fill="#2b3a4b"/>${extra || ""}`;
const HAZ = '<circle cx="-21" cy="-10" r="3" fill="#ffb000"/><circle cx="-21" cy="10" r="3" fill="#ffb000"/><circle cx="21" cy="-10" r="3" fill="#ffb000"/><circle cx="21" cy="10" r="3" fill="#ffb000"/>';
const BRAKE = '<rect x="-23" y="-9" width="3" height="5" fill="#ff2d2d"/><rect x="-23" y="4" width="3" height="5" fill="#ff2d2d"/>';
const wreckSvg = (c) => `<path d="M-22 -11 H12 L21 -6 L16 1 L21 8 L12 11 H-22 Z" fill="${c}" stroke="#1b1c1d" stroke-width="1.5"/><rect x="-16" y="-9" width="8" height="18" rx="2" fill="#2b3a4b"/><rect x="0" y="-8" width="8" height="16" rx="2" fill="#2b3a4b"/><path d="M24 -9l6 -4M25 0h7M24 9l6 4" stroke="#ffd23f" stroke-width="2.5" stroke-linecap="round"/>`;
const SHAPES = {
  truck: '<rect x="-30" y="-13" width="60" height="26" rx="4" fill="#f4c430" stroke="#1b1c1d" stroke-width="1.5"/><rect x="12" y="-11" width="16" height="22" rx="3" fill="#2b4a6b"/><rect x="-30" y="-13" width="8" height="26" fill="#ec2027"/><text x="-6" y="4" font-size="9" font-weight="800" text-anchor="middle" fill="#1b1c1d" font-family="Overpass,sans-serif">IMAP</text>',
  car: carSvg("#8a96a3"),
  police: '<rect x="-23" y="-11" width="46" height="22" rx="6" fill="#16181b" stroke="#000" stroke-width="1.5"/><rect x="-9" y="-11" width="16" height="22" fill="#fff"/><rect x="-4" y="-10" width="6" height="10" fill="#e11d2a"/><rect x="-4" y="0" width="6" height="10" fill="#1d4ed8"/><rect x="9" y="-9" width="9" height="18" rx="2" fill="#2b3a4b"/>',
  fire: '<rect x="-38" y="-13" width="76" height="26" rx="3" fill="#c81e1e" stroke="#1b1c1d" stroke-width="1.5"/><rect x="20" y="-11" width="15" height="22" rx="2" fill="#2b3a4b"/><rect x="-32" y="-4" width="48" height="8" fill="#d9d9d9"/><path d="M-30 -4v8M-22 -4v8M-14 -4v8M-6 -4v8M2 -4v8M10 -4v8" stroke="#8a8f96" stroke-width="1.5"/><rect x="15" y="-12" width="3" height="24" fill="#fff"/>',
  ems: '<rect x="-29" y="-12" width="58" height="24" rx="4" fill="#fff" stroke="#1b1c1d" stroke-width="1.5"/><rect x="-29" y="-2" width="58" height="4" fill="#ec2027"/><rect x="15" y="-10" width="11" height="20" rx="2" fill="#2b3a4b"/><path d="M-11 -8h4v-3h4v3h4v4h-4v3h-4v-3h-4z" fill="#ec2027"/>',
  cone: '<polygon points="0,-9 7,7 -7,7" fill="#ff7a1a" stroke="#1b1c1d" stroke-width="1"/><rect x="-4" y="-1" width="8" height="3" fill="#fff"/>',
  flare: '<circle r="9" fill="#ff3b30" opacity=".3"/><circle r="4" fill="#ff3b30"/>',
  person: '<circle cx="0" cy="-6" r="4" fill="#1b1c1d"/><rect x="-4" y="-1" width="8" height="11" rx="3" fill="#d7ff3a" stroke="#1b1c1d" stroke-width="1"/>'
};
// Incident pieces that are drawn into each question's scene (not draggable).
const PROPS = {
  semi: '<rect x="-72" y="-14" width="100" height="28" rx="2" fill="#e9ecef" stroke="#1b1c1d" stroke-width="1.5"/><path d="M-62 -14v28M-42 -14v28M-22 -14v28M-2 -14v28M18 -14v28" stroke="#c9ced4"/><rect x="31" y="-12" width="28" height="24" rx="4" fill="#1d4ed8" stroke="#1b1c1d" stroke-width="1.5"/><rect x="49" y="-10" width="8" height="20" rx="2" fill="#2b3a4b"/><circle cx="-71" cy="-12" r="3.5" fill="#ffb000"/><circle cx="-71" cy="12" r="3.5" fill="#ffb000"/><circle cx="58" cy="-11" r="3" fill="#ffb000"/><circle cx="58" cy="11" r="3" fill="#ffb000"/>',
  wreckR: wreckSvg("#c2412d"), wreckB: wreckSvg("#3466a5"), wreckW: wreckSvg("#d8dde3"),
  dcar: carSvg("#9aa3ad", HAZ), dcarB: carSvg("#5b7da8", HAZ),
  qcar: carSvg("#8a96a3", BRAKE), qcarR: carSvg("#b54a3a", BRAKE), qcarB: carSvg("#4f6f99", BRAKE), qcarW: carSvg("#e5e7ea", BRAKE),
  carfire: '<circle cx="6" cy="-34" r="15" fill="#3d3f42" opacity=".35"/><circle cx="22" cy="-54" r="20" fill="#3d3f42" opacity=".25"/><circle cx="40" cy="-76" r="24" fill="#3d3f42" opacity=".16"/>' + carSvg("#4a3f3a") + '<path d="M-10 6 q2 -24 10 -14 q2 -18 10 -4 q4 -16 10 0 q8 -8 6 10 z" fill="#ff7a1a"/><path d="M-4 6 q2 -14 7 -8 q2 -10 7 -1 q4 -8 6 3 z" fill="#ffd23f"/>',
  mattress: '<rect x="-22" y="-13" width="44" height="26" rx="5" fill="#f4f1ea" stroke="#8a8f96" stroke-width="1.5"/><path d="M-13 -13v26M-2 -13v26M9 -13v26" stroke="#cfc8b8" stroke-width="1.5"/>',
  ladder: '<g stroke="#c4cad1" stroke-width="3.5" stroke-linecap="round"><line x1="-32" y1="-6" x2="32" y2="-6"/><line x1="-32" y1="6" x2="32" y2="6"/></g><g stroke="#c4cad1" stroke-width="2.5"><path d="M-26 -6v12M-16 -6v12M-6 -6v12M4 -6v12M14 -6v12M24 -6v12"/></g>',
  ice: '<ellipse rx="52" ry="15" fill="#d6f1ff" opacity=".6"/><ellipse cx="-10" cy="-3" rx="26" ry="6" fill="#fff" opacity=".35"/>',
  barrel: '<circle r="7.5" fill="#ff7a1a" stroke="#1b1c1d" stroke-width="1"/><circle r="4.5" fill="none" stroke="#fff" stroke-width="2"/>',
  boxtruck: '<rect x="-42" y="-15" width="60" height="30" rx="2" fill="#f5f5f5" stroke="#1b1c1d" stroke-width="1.5"/><rect x="19" y="-12" width="22" height="24" rx="3" fill="#e2e6ea" stroke="#1b1c1d" stroke-width="1.5"/><rect x="30" y="-10" width="8" height="20" rx="2" fill="#2b3a4b"/><path d="M-42 -15l-12 -9M-42 15l-12 9" stroke="#1b1c1d" stroke-width="2"/>' + '<circle cx="-40" cy="-13" r="3" fill="#ffb000"/><circle cx="-40" cy="13" r="3" fill="#ffb000"/>',
  box: '<rect x="-8" y="-8" width="16" height="16" rx="1" fill="#b07b45" stroke="#5b3a1c" stroke-width="1.2"/><path d="M-8 0h16M0 -8v16" stroke="#e8d3a8" stroke-width="2"/>',
  overturn: '<rect x="-25" y="-12" width="50" height="24" rx="5" fill="#2f3237" stroke="#1b1c1d" stroke-width="1.5"/><path d="M-14 -8v16M14 -8v16M-14 0h28" stroke="#6b7078" stroke-width="2.5"/><rect x="-20" y="-16" width="11" height="6" rx="2" fill="#0d0d0d"/><rect x="9" y="-16" width="11" height="6" rx="2" fill="#0d0d0d"/><rect x="-20" y="10" width="11" height="6" rx="2" fill="#0d0d0d"/><rect x="9" y="10" width="11" height="6" rx="2" fill="#0d0d0d"/>',
  spill: '<path d="M-46 -6 C-36 -26 8 -26 26 -12 C50 -8 62 16 34 24 C12 32 -22 30 -40 18 C-54 10 -56 2 -46 -6Z" fill="#7b4fb5" opacity=".38"/><path d="M-20 -6 C-8 -14 12 -12 20 -2 C10 6 -10 8 -20 -6Z" fill="#3fc1c9" opacity=".3"/>',
  ped: '<path d="M-3 6l-4 8M3 6l4 8" stroke="#1b1c1d" stroke-width="2.5" stroke-linecap="round"/><circle cx="0" cy="-8" r="4.5" fill="#6b4a2b"/><rect x="-5" y="-3" width="10" height="11" rx="3" fill="#2563eb" stroke="#1b1c1d" stroke-width="1"/><path d="M-5 0l-5 5M5 0l5 -4" stroke="#1b1c1d" stroke-width="2" stroke-linecap="round"/>'
};
const BIG = { truck: 36, car: 30, police: 30, fire: 44, ems: 36 };
function laneNames(n) {
  if (n === 1) return ["Travel lane"];
  if (n === 2) return ["Left lane", "Right lane"];
  if (n === 3) return ["Left lane", "Center lane", "Right lane"];
  return Array.from({ length: n }, (_, i) => i === 0 ? "Left lane" : i === n - 1 ? "Right lane" : "Lane " + (i + 1));
}
function curveSvg(lanes, ramp) {
  const n = Math.max(1, Math.min(5, Number(lanes) || 3)), sh = 24, lh = n >= 4 ? 38 : 44;
  const total = sh * 2 + lh * n, cx = 300, cy = 760, Rout = cy - (34 + (5 - n) * 18), Rin = Rout - total;
  const yAt = (R, x) => cy - Math.sqrt(Math.max(0, R * R - (x - cx) * (x - cx)));
  const arc = (R) => { const dx = Math.min(R - 1, 360); return `M ${cx - dx} ${yAt(R, cx - dx).toFixed(1)} A ${R} ${R} 0 0 1 ${cx + dx} ${yAt(R, cx + dx).toFixed(1)}`; };
  const band = (R, w, c) => `<path d="${arc(R)}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
  const ang = (R, x) => (Math.asin(Math.max(-1, Math.min(1, (x - cx) / R))) * 180 / Math.PI).toFixed(1);
  const label = (R, x, txt, extra) => { const y = (yAt(R, x) + 4).toFixed(1); return `<text x="${x}" y="${y}" transform="rotate(${ang(R, x)} ${x} ${y})"${extra || ""}>${txt}</text>`; };
  let s = '<rect x="0" y="0" width="600" height="360" fill="#7fa865"/>';
  if (ramp) {
    const px = 300, py = yAt(Rin + sh / 2, px);
    const rp = `M ${px} ${py.toFixed(1)} C ${px + 70} ${(py + 12).toFixed(1)}, ${px + 140} ${(py + 70).toFixed(1)}, ${px + 190} 385`;
    s += `<path d="${rp}" stroke="#fff" stroke-width="50" fill="none"/><path d="${rp}" stroke="#4a4f55" stroke-width="44" fill="none"/>`;
  }
  s += band(Rout - sh / 2, sh, "#5c6168") + band(Rout - sh - (lh * n) / 2, lh * n, "#4a4f55") + band(Rin + sh / 2, sh, "#5c6168");
  s += `<path d="${arc(Rout - sh)}" stroke="#f2c230" stroke-width="3" fill="none"/><path d="${arc(Rin + sh)}" stroke="#fff" stroke-width="3" fill="none"/>`;
  for (let i = 1; i < n; i++) s += `<path d="${arc(Rout - sh - lh * i)}" stroke="#fff" stroke-width="2" stroke-dasharray="22 18" fill="none"/>`;
  s += '<g font-family="Overpass,sans-serif" font-size="12" fill="#fff">';
  s += label(Rout - sh / 2, 14, "Traffic flow →") + label(Rout - sh / 2, 586, "Left shoulder", ' text-anchor="end" opacity=".8"') + label(Rin + sh / 2, 14, "Right shoulder", ' opacity=".8"');
  laneNames(n).forEach((nm, i) => { s += label(Rout - sh - lh * (i + 0.5), 14, nm, ' opacity=".55"'); });
  if (ramp) s += `<text x="428" y="352" text-anchor="end" font-weight="700">Exit ramp</text>`;
  return s + "</g>";
}
function roadSvg(lanes, ramp, curve, o) {
  if (curve) return curveSvg(lanes, ramp);
  o = o || {};
  const n = Math.max(1, Math.min(5, Number(lanes) || 3)), sh = o.sh ?? 24, lh = 46;
  const total = sh * 2 + lh * n;
  const top = Math.max(14, Math.round((360 - total) / 2) - (ramp ? 34 : 0));
  const eTop = top + sh, eBot = eTop + lh * n, bot = top + total;
  const rp = `M 240 ${bot - 12} C 370 ${bot - 12}, 470 ${bot + 24}, 620 376`;
  let s = `<rect x="0" y="0" width="600" height="360" fill="${o.bridge ? "#3c78a0" : "#7fa865"}"/>`;
  if (o.bridge) s += '<path d="M0 40 q40 -8 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0M0 320 q40 -8 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0" stroke="#fff" stroke-opacity=".18" stroke-width="2" fill="none"/>';
  if (ramp) s += `<path d="${rp}" stroke="#fff" stroke-width="50" fill="none"/><path d="${rp}" stroke="#4a4f55" stroke-width="44" fill="none"/>`;
  s += `<rect x="0" y="${top}" width="600" height="${total}" fill="#4a4f55"/>`;
  if (sh) s += `<rect x="0" y="${top}" width="600" height="${sh}" fill="#5c6168"/><rect x="0" y="${eBot}" width="${ramp ? 290 : 600}" height="${sh}" fill="#5c6168"/>`;
  if (o.bridge) s += `<rect x="0" y="${top - 9}" width="600" height="9" fill="#c9ccd0" stroke="#7d828a"/><rect x="0" y="${bot}" width="600" height="9" fill="#c9ccd0" stroke="#7d828a"/>`;
  s += `<line x1="0" y1="${eTop}" x2="600" y2="${eTop}" stroke="#f2c230" stroke-width="3"/><line x1="0" y1="${eBot}" x2="${ramp ? 320 : 600}" y2="${eBot}" stroke="#fff" stroke-width="3"/>`;
  for (let i = 1; i < n; i++) s += `<line x1="0" y1="${eTop + lh * i}" x2="600" y2="${eTop + lh * i}" stroke="#fff" stroke-width="2" stroke-dasharray="22 18"/>`;
  const ty = sh >= 18 ? top + 16 : top - 14;
  s += `<g font-family="Overpass,sans-serif" font-size="12" fill="#fff"><text x="10" y="${ty}">Traffic flow →</text>${sh >= 18 ? `<text x="590" y="${top + 16}" text-anchor="end" opacity=".8">Left shoulder</text><text x="10" y="${eBot + 16}" opacity=".8">Right shoulder</text>` : `<text x="590" y="${ty}" text-anchor="end" opacity=".9">No shoulder</text>`}`;
  laneNames(n).forEach((nm, i) => { s += `<text x="10" y="${eTop + lh * i + lh / 2 + 4}" opacity=".55">${nm}</text>`; });
  if (ramp) s += `<text x="595" y="${Math.min(352, bot + 30)}" text-anchor="end" font-weight="700">Exit ramp</text>`;
  return s + "</g>";
}
const tagSvg = (x, y, t, a) => { const w = Math.round(t.length * 6.3 + 14), x0 = a === "end" ? x - w : a === "middle" ? x - w / 2 : x; return `<g><rect x="${x0}" y="${y - 13}" width="${w}" height="19" rx="5" fill="#111" fill-opacity=".72"/><text x="${x0 + 7}" y="${y + 1}" font-family="Overpass,sans-serif" font-size="11.5" font-weight="700" fill="#fff">${esc(t)}</text></g>`; };
const RAIN = '<g stroke="#dbe8f5" stroke-opacity=".35" stroke-width="1.5">' + Array.from({ length: 70 }, (_, i) => { const x = (i * 97) % 620, y = (i * 53) % 370; return `<line x1="${x}" y1="${y}" x2="${x - 7}" y2="${y + 16}"/>`; }).join("") + "</g>";
// Each Skill Challenge question gets a fixed scene. Operators draw on top of it.
// p: [prop, x, y, rotation]; t: [x, y, label, anchor]
const SCENES = {
  basic: { road: { lanes: 3 }, p: [], t: [] },
  semiCurve: { road: { lanes: 3, curve: true }, p: [["semi", 462, 226, 15.5]], t: [[478, 286, "Disabled tractor-trailer", "middle"], [150, 120, "Curve: drivers can't see it until late", "start"]] },
  rainCrash: { road: { lanes: 3 }, p: [["wreckR", 395, 136, -18], ["wreckB", 446, 126, 22], ["wreckW", 502, 140, -8]], t: [[450, 70, "3-car crash · left lane", "middle"], [590, 330, "Rush hour · rain", "end"]], fx: RAIN },
  gore: { road: { lanes: 3, ramp: true }, p: [["dcar", 400, 236, 14]], t: [[400, 290, "Disabled car in the gore", "middle"]], fx: '<path d="M300 216 L560 216 L560 262 Z" fill="#4a4f55"/><g stroke="#fff" stroke-width="3" opacity=".85"><line x1="330" y1="218" x2="350" y2="232"/><line x1="380" y1="218" x2="404" y2="240"/><line x1="430" y1="218" x2="458" y2="246"/><line x1="480" y1="218" x2="510" y2="252"/></g><line x1="300" y1="215" x2="600" y2="215" stroke="#fff" stroke-width="3"/>' },
  debris: { road: { lanes: 3 }, p: [["mattress", 380, 178, 12], ["ladder", 455, 186, -24]], t: [[418, 150, "Mattress and ladder · center lane", "middle"]] },
  carFire: { road: { lanes: 3 }, p: [["carfire", 410, 261, 0]], t: [[410, 304, "Vehicle fire · right shoulder", "middle"]] },
  iceBridge: { road: { lanes: 3, bridge: true }, p: [["ice", 300, 160, 0], ["ice", 450, 214, 0], ["wreckW", 330, 150, 140], ["wreckR", 430, 200, -60], ["wreckB", 520, 240, 35]], t: [[300, 312, "Black ice on the bridge · spin-outs", "middle"], [80, 70, "Bridge", "start"]] },
  workZone: { road: { lanes: 3 }, p: [...[[120, 248], [150, 240], [180, 232], [210, 224], [240, 216], [270, 210]].map(([x, y]) => ["barrel", x, y, 0]), ...[300, 340, 380, 420, 460, 500, 540, 580].map((x) => ["barrel", x, 205, 0]), ["wreckR", 380, 178, 25], ["wreckB", 425, 198, -15]], t: [[430, 248, "Right lane closed · work zone", "middle"], [400, 145, "Crash in the zone", "middle"]] },
  ped: { road: { lanes: 3 }, p: [["ped", 412, 232, 0]], t: [[412, 290, "Pedestrian walking in the right lane", "middle"]] },
  lostLoad: { road: { lanes: 3 }, p: [["boxtruck", 520, 262, 0], ...[[330, 214], [356, 196], [372, 226], [398, 176], [412, 210], [438, 188], [452, 230], [468, 168]].map(([x, y], i) => ["box", x, y, i * 23])], t: [[400, 140, "Load spilled across center and right lanes", "middle"], [520, 304, "Box truck", "middle"]] },
  hillQueue: { road: { lanes: 3 }, p: [...[[400, 134], [460, 134], [520, 134], [580, 134], [410, 180, "R"], [470, 180, "B"], [530, 180], [590, 180, "W"], [420, 226, "B"], [480, 226], [540, 226, "R"]].map(([x, y, c]) => ["qcar" + (c || ""), x, y, 0])], t: [[230, 70, "Hill crest: drivers can't see the stopped traffic", "middle"], [490, 300, "Queue backing up", "middle"]], fx: '<rect x="330" y="87" width="270" height="186" fill="#000" opacity=".16"/><line x1="330" y1="80" x2="330" y2="280" stroke="#fff" stroke-width="2" stroke-dasharray="6 5" opacity=".8"/><text x="336" y="296" font-family="Overpass,sans-serif" font-size="12" fill="#fff">▲ crest</text>' },
  overturn: { road: { lanes: 3 }, p: [["spill", 418, 200, 0], ["overturn", 400, 180, 30]], t: [[410, 140, "Overturned vehicle · leaking fuel", "middle"]] },
  noShoulder: { road: { lanes: 2, bridge: true, sh: 8 }, p: [["dcarB", 410, 203, 0]], t: [[410, 270, "Stalled car · right lane · no shoulder", "middle"], [80, 96, "Bridge", "start"]] }
};
const SCENE_OPTS = [["semiCurve", "Disabled tractor-trailer past a curve"], ["rainCrash", "Multi-car crash, left lane, rain"], ["gore", "Disabled car in the gore at an exit"], ["debris", "Debris in the center lane"], ["carFire", "Vehicle fire on the shoulder"], ["iceBridge", "Ice on a bridge, spin-outs"], ["workZone", "Crash in a work zone"], ["ped", "Pedestrian on the interstate"], ["lostLoad", "Truck lost its load"], ["hillQueue", "Queue over a hill crest"], ["overturn", "Overturned vehicle, fuel leak"], ["noShoulder", "Stalled car on a bridge, no shoulder"], ["basic", "Plain 3-lane road"]];
function sceneKeyOf(s) {
  if (s && s.scene && SCENES[s.scene]) return s.scene;
  const t = low((s && s.title) || "");
  const rules = [[/tractor|past a curve/, "semiCurve"], [/no shoulder|stalled/, "noShoulder"], [/\bice\b|spin-?out/, "iceBridge"], [/gore|exit ramp/, "gore"], [/debris|mattress|ladder/, "debris"], [/fire/, "carFire"], [/work zone|construction/, "workZone"], [/pedestrian|walking/, "ped"], [/lost (its|a|the) load|spilled load|box truck/, "lostLoad"], [/hill|crest|queue/, "hillQueue"], [/overturn|rollover|fuel/, "overturn"], [/car crash|multi-car|pile-?up|rain/, "rainCrash"]];
  const hit = rules.find(([re]) => re.test(t));
  return hit ? hit[1] : "basic";
}
function sceneBase(key) {
  const sc = SCENES[key] || SCENES.basic, r = sc.road;
  return roadSvg(r.lanes, r.ramp, r.curve, r) + (sc.fx || "") + `<g pointer-events="none">${sc.p.map(([k, x, y, rot]) => `<g transform="translate(${x} ${y}) rotate(${rot || 0})">${PROPS[k] || ""}</g>`).join("")}${sc.t.map(([x, y, t, a]) => tagSvg(x, y, t, a)).join("")}</g>`;
}
function cleanScene(v) {
  let a = null;
  try { a = typeof v === "string" ? JSON.parse(v || "[]") : v; } catch (e) { a = []; }
  const obj = Array.isArray(a) ? { lanes: 3, ramp: false, items: a } : (a || {});
  const items = (Array.isArray(obj.items) ? obj.items : []).filter((i) => i && SHAPES[i.t]).slice(0, 80).map((i) => ({ t: i.t, x: Math.max(0, Math.min(600, Number(i.x) || 0)), y: Math.max(0, Math.min(360, Number(i.y) || 0)), r: (Number(i.r) || 0) % 360 }));
  return { scene: SCENES[obj.scene] ? obj.scene : "", lanes: Math.max(1, Math.min(5, Number(obj.lanes) || 3)), ramp: !!obj.ramp, curve: !!obj.curve, items };
}
function sceneInner(items, editable, sc) {
  const base = sc.scene ? sceneBase(sc.scene) : roadSvg(sc.lanes, sc.ramp, sc.curve);
  return base + items.map((i, n) => `<g data-idx="${n}" transform="translate(${i.x} ${i.y}) rotate(${i.r})"${editable ? ' style="cursor:grab"' : ""}>${editable && n === selIdx ? `<circle r="${BIG[i.t] || 15}" fill="rgba(255,255,255,.15)" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/>` : ""}${SHAPES[i.t]}</g>`).join("");
}
const sceneView = (json) => { const sc = cleanScene(json); return sc.items.length ? `<svg class="scene scene-sm" viewBox="0 0 600 360" role="img" aria-label="Scene diagram">${sceneInner(sc.items, false, sc)}</svg>` : ""; };
const sceneQuestion = (s) => `<svg class="scene scene-q" viewBox="0 0 600 360" role="img" aria-label="Drawing of the situation: ${esc(s.title)}">${sceneBase(sceneKeyOf(s))}</svg>`;
function sceneEditor() {
  return `<div class="scene-tools">${SCENE_TOOLS.map(([k, l]) => `<button type="button" data-scene="add" data-kind="${k}">+ ${l}</button>`).join("")}</div>
  <svg id="scene-svg" class="scene" viewBox="0 0 600 360" role="img" aria-label="Scene diagram you can edit">${sceneInner(draft, true, { scene: curScene })}</svg>
  <div class="scene-tools"><button type="button" data-scene="rotate">Rotate</button><button type="button" data-scene="delete">Remove</button><button type="button" data-scene="clear">Clear all</button></div>
  <p class="small" style="margin:6px 0 0">The scene is already set up for this question. Tap a button to add your truck, cones and more, drag to move them, and tap an item to select it before Rotate or Remove.</p>`;
}
function drawScene() {
  const svg = document.getElementById("scene-svg");
  if (svg) svg.innerHTML = sceneInner(draft, true, { scene: curScene });
}
function svgPt(svg, e) { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); }
function answerForm(s) {
  curScene = sceneKeyOf(s);
  if (!S.ops.length) return '<p class="note" style="margin-top:14px">The answer form will show up here once supervisors add the crew to the roster.</p>';
  const me = ansOp();
  return `<div class="answer"><h3 style="margin-top:14px">Your answer</h3><form data-form="answer" data-s="${esc(s.id)}">${myOp() ? `<input type="hidden" name="op" value="${esc(myOp().id)}"><p class="small signed-as">Answering as <strong>${esc(myOp().name)}</strong></p>` : '<p class="note">Only operators on the roster can answer the Skill Challenge.</p>'}
  <label>How would you handle it?<textarea name="text" required rows="5" placeholder="Where you'd position your truck, how you'd set your cones and taper, how you'd protect the scene and manage traffic">${esc(ansText)}</textarea></label>
  <details class="scene-box"${draft.length ? " open" : ""}><summary>Draw the scene (optional)</summary>${sceneEditor()}</details>
  <button class="pri">Submit my answer</button></form><p class="small">Only supervisors see your answer. The best ones get a shout-out here.</p></div>`;
}
const scoreForm = (r) => `<form data-form="score" data-id="${esc(r.id)}" class="row" style="margin-top:8px;align-items:end"><label style="width:110px">Score<input name="score" type="number" min="1" max="10" inputmode="numeric" value="${r.score ?? ""}"></label><input type="hidden" name="judge" value="${esc(myName() || r.judge)}"><button>Save score</button></form>`;
function showNotice(name) {
  let w = document.getElementById("notice");
  if (!w) { w = document.createElement("div"); w.id = "notice"; w.className = "notice-wrap"; document.body.appendChild(w); }
  w.hidden = false;
  w.innerHTML = `<div class="notice" role="dialog" aria-modal="true" aria-labelledby="notice-h"><div class="notice-badge">✓</div><h3 id="notice-h">Score saved</h3><p>Be sure to reach out to <strong>${esc(name)}</strong> and let them know how they did!</p><p class="small">A quick word about what they got right and what to tighten up goes a long way.</p><button class="pri" data-notice="close">Got it</button></div>`;
  const btn = w.querySelector("button");
  if (btn) btn.focus();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-notice]");
  if (b || e.target.id === "notice") { const w = document.getElementById("notice"); if (w) w.hidden = true; }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { const w = document.getElementById("notice"); if (w) w.hidden = true; } });
function showSent(name) {
  let w = document.getElementById("notice");
  if (!w) { w = document.createElement("div"); w.id = "notice"; w.className = "notice-wrap"; document.body.appendChild(w); }
  w.hidden = false;
  w.innerHTML = `<div class="notice" role="dialog" aria-modal="true" aria-labelledby="notice-h"><div class="notice-badge">✓</div><h3 id="notice-h">Response submitted</h3><p>Thanks, <strong>${esc(name)}</strong>! Your response has been submitted. Please wait for a supervisor to score it.</p><p class="small">The best answers get a shout-out right here on the board.</p><button class="pri" data-notice="close">Got it</button></div>`;
  const btn = w.querySelector("button");
  if (btn) btn.focus();
}
function scenCard(s, isCur) {

  const rs = s.resp.slice().sort((a, b) => (b.score || 0) - (a.score || 0));
  const shown = MODE !== "main" ? rs.filter((r) => crewOk(op(r.op))) : rs.filter((r) => r.shout);
  return `<div class="card${isCur ? " win" : ""}" style="margin-bottom:16px"><div class="tag">${isCur ? "This week's question · " : ""}Week of ${esc(weekOf(relOf(s)))}</div><h3 style="margin-top:4px">${esc(s.title)}</h3><p>${esc(s.text)}</p>${sceneQuestion(s)}
    ${shown.length ? `${MODE !== "main" ? "" : '<div class="tag" style="margin-top:6px">Top answers</div>'}<ul class="list">${shown.map((r) => `<li><div><strong>${esc(opName(r.op))}</strong>${r.shout ? ' <span class="ok">· Shout-out</span>' : ""}<div style="white-space:pre-wrap">${esc(r.text)}</div>${r.diagram ? sceneView(r.diagram) : ""}<div class="small">${r.judge ? "Judged by " + esc(r.judge) : ""}</div>${MODE !== "main" ? scoreForm(r) : ""}
      <div class="row">${isAdmin() ? `<button data-act="shout" data-id="${esc(r.id)}" data-on="${r.shout ? 0 : 1}">${r.shout ? "Remove shout-out" : "Give shout-out"}</button>` : ""}${r.shout ? `<button class="ghost" data-act="copy" data-text="${esc(shoutScript("skill", opName(r.op), s.title))}">Copy shout-out</button>` : ""}${isAdmin() ? delBtn("resp|" + r.id, "Delete") : ""}</div></div><div class="score">${r.score ?? "–"}<span class="small">/10</span></div></li>`).join("")}</ul>` : (MODE !== "main" ? '<p class="small">No responses yet.</p>' : '<p class="small">Top answers will be shared here after judging.</p>')}
    ${isCur && MODE === "main" ? answerForm(s) : ""}
    ${isAdmin() ? `<div class="row">${delBtn("scen|" + s.id, "Delete question")}</div>` : ""}</div>`;
}
function viewSkills() {
  const now = Date.now();
  const all = S.scen.slice().sort((a, b) => relOf(b).localeCompare(relOf(a)));
  const live = all.filter((s) => new Date(relOf(s)).getTime() <= now);
  const upcoming = all.filter((s) => new Date(relOf(s)).getTime() > now).reverse();
  const cur = live[0], past = live.slice(1), next = upcoming[0];
  const lastIso = all.length ? relOf(all[0]) : null;
  const defDate = nextMondayYmd(lastIso && new Date(lastIso).getTime() > now ? lastIso : null);
  const side = isAdmin()
    ? `<div class="card"><h3>Upcoming questions (${upcoming.length})</h3><p class="small">Only you can see these. Each one goes live on its Monday at 5:30 AM.</p>${upcoming.length ? `<ul class="list">${upcoming.map((s) => `<li><div><strong>${esc(s.title)}</strong><div class="small">${esc(fmtRel(relOf(s)))}</div>${sceneQuestion(s).replace("scene scene-q", "scene scene-thumb")}</div>${delBtn("scen|" + s.id, "Delete")}</li>`).join("")}</ul>` : '<p class="small">The queue is empty. Schedule the next one below.</p>'}
      <form data-form="scen" style="margin-top:18px"><h3>Schedule a question</h3><label>Title<input name="title" required placeholder="e.g. Overturned car, left lane, nighttime rain"></label><label>The situation<textarea name="text" required placeholder="Time of day, traffic, road layout, hazards, who's on scene"></textarea></label><label>Scene drawing<select name="scene"><option value="">Pick automatically from the title</option>${SCENE_OPTS.map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join("")}</select></label><label>Release Monday (goes live at 5:30 AM)<input name="release" type="date" required value="${esc(defDate)}"></label><button class="pri">Schedule question</button></form></div>`
    : MODE === "sup" ? `<div class="card"><h3>Judging tips</h3><p class="small">Score on safe truck positioning, cone setup and taper, protecting the scene and the people in it, and traffic control. Shout-outs are picked by the program lead.</p></div>` : `<div class="card"><h3>How it works</h3><p class="small">Every Monday at 5:30 AM a new roadway scenario goes up here. Answer it right on this page: say how you'd position your truck, set cones, protect the scene and manage traffic, and draw the scene if you'd like. Judges score the responses, and the best ones get a shout-out so everyone can learn from them.</p>${next ? `<p class="small"><strong>Next question:</strong> ${esc(fmtRel(relOf(next)))}</p>` : ""}</div>`;
  return `<section>${MODE === "admin" ? '<h2>Skill shout-outs</h2><p class="lead">Give the best answers a shout-out. Those show on the main board for everyone to learn from.</p>' : MODE === "sup" ? '<h2>Skill judging</h2><p class="lead">Operators\' answers show up here as they come in. Score each one from 1 to 10. Only shout-out answers show on the main board.</p>' : '<h2>Roadway Skill Challenge</h2><p class="lead">A new question every Monday at 5:30 AM.</p>'}
  <div class="two"><div>${cur ? scenCard(cur, true) : `<div class="card"><p>${next ? "The first question goes live " + esc(fmtRel(relOf(next))) + "." : "No question has been posted yet."}</p></div>`}
  ${past.length ? `<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center">Past weeks (${past.length})</summary>${past.map((s) => scenCard(s, false)).join("")}</details>` : ""}</div>
  ${side}</div></section>`;
}
function viewComeback() {
  const list = S.cb.filter((c) => c.month === M);
  return `<section><h2>Most Improved Operator · ${esc(mLabel(M))}</h2><p class="lead">Recognizes the biggest improvement over last month, so newer operators and anyone working to get better have a real shot at winning.</p>${noRoster()}
  <div class="two"><div>${list.length ? `<ul class="list" style="margin:0">${list.map((c) => `<li class="${c.win ? "card win" : ""}" style="${c.win ? "padding:14px" : ""}"><div><strong style="font-size:19px">${esc(opName(c.op))}</strong>${c.win ? ' <span class="ok">· Winner</span>' : ""}<div class="small">${esc(c.area)}</div>
    <div class="f2" style="margin-top:8px"><div><div class="small">Last month</div>${esc(c.before)}</div><div><div class="small">This month</div>${esc(c.after)}</div></div>
    <div class="row">${isAdmin() ? `<button class="${c.win ? "ghost" : "pri"}" data-act="cb-win" data-id="${esc(c.id)}">${c.win ? "Remove winner" : "Pick as winner"}</button>` : ""}${c.win ? certBtn("Most Improved Operator", opName(c.op), c.area, c.month) : ""}${c.win ? `<button data-act="copy" data-text="${esc(shoutScript("cb", opName(c.op), c.area.toLowerCase()))}">Copy shout-out</button>` : ""}${isAdmin() ? delBtn("cb|" + c.id, "Delete") : ""}</div></div></li>`).join("")}</ul>` : '<div class="card"><p class="small">No candidates yet this month.</p></div>'}</div>
  <div class="card how"><h3>How it works</h3><ol class="steps"><li><strong>Progress gets noticed.</strong> Supervisors nominate operators who've made real strides since last month.</li><li><strong>Before and after.</strong> The program lead compares where they were with where they are now and picks the month's Most Improved Operator.</li><li><strong>Hard work pays off.</strong> The winner earns a certificate, points in the standings and a spot on the Wall of Fame.</li></ol></div></div></section>`;
}

function standings(year) {
  const P = S.settings.points, m = {};
  const add = (id, k, n) => { if (!op(id)) return; const r = m[id] = m[id] || { id, total: 0, oom: 0, skill: 0, comeback: 0, nom: 0, att: 0, daily: 0, dqchamp: 0 }; r[k]++; r.total += n; };
  S.oom.filter((x) => x.month.startsWith(year)).forEach((x) => add(x.op, "oom", P.oom));
  S.scen.filter((x) => x.month.startsWith(year)).forEach((s) => s.resp.filter((r) => r.shout).forEach((r) => add(r.op, "skill", P.skill)));
  S.cb.filter((x) => x.win && x.month.startsWith(year)).forEach((x) => add(x.op, "comeback", P.comeback));
  S.noms.filter((x) => (x.month || "").startsWith(year)).forEach((x) => add(x.op, "nom", P.nom));
  S.ops.forEach((o) => attMonths(year).forEach((m) => { if (attSt(o.id, m) === "clean") add(o.id, "att", P.att || 0); }));
  (S.dq || []).filter((x) => x.correct && x.day.startsWith(year)).forEach((x) => add(x.op, "daily", P.daily ?? 5));
  (S.dqc || []).filter((x) => x.month.startsWith(year)).forEach((x) => add(x.op, "dqchamp", P.dqchamp ?? 10));
  (S.adj || []).filter((x) => (x.month || "").startsWith(year)).forEach((x) => { if (!op(x.op)) return; const r = m[x.op] = m[x.op] || { id: x.op, total: 0, oom: 0, skill: 0, comeback: 0, nom: 0, att: 0, daily: 0, dqchamp: 0 }; r.adjPts = (r.adjPts || 0) + x.pts; r.total += x.pts; });
  return Object.values(m).sort((a, b) => b.total - a.total);
}
function viewRanks() {
  const y = thisMonth.slice(0, 4), P = S.settings.points, me = myOp();
  const lab = { oom: "Operator of the Month", skill: "Skill shout-out", comeback: "Most Improved win", nom: "Nomination", att: "Clean attendance month", daily: "Daily Question", dqchamp: "Daily Question Champion" };
  const scored = standings(y), seen = new Set(scored.map((r) => r.id));
  const rows = [...scored, ...S.ops.filter((o) => !seen.has(o.id)).sort((a, b) => a.name.localeCompare(b.name)).map((o) => ({ id: o.id, total: 0 }))];
  let rank = 0, prev = null;
  rows.forEach((r, i) => { if (r.total !== prev) { rank = i + 1; prev = r.total; } r.rank = rank; });
  const max = rows[0]?.total || 1, medal = (n, t) => t > 0 && n <= 3 ? ["🥇", "🥈", "🥉"][n - 1] : "";
  const parts = (r) => [...Object.keys(lab).filter((k) => r[k]).map((k) => `${lab[k]} ×${r[k]}`), ...(r.adjPts ? [`Adjustments ${r.adjPts > 0 ? "+" : ""}${r.adjPts}`] : [])].join(" · ");
  let mine = "";
  if (me) {
    const r = rows.find((x) => x.id === me.id) || { total: 0, rank: rows.length };
    const ahead = rows.filter((x) => x.total > r.total).pop();
    mine = `<div class="card win rk-me"><div class="tag">Where you stand</div><div class="rk-big"><div><b>#${r.rank}</b><span>of ${rows.length}</span></div><div><b>${r.total}</b><span>points</span></div></div><p class="small" style="margin:8px 0 0">${r.total === 0 ? "No points yet this year. Today's Daily Question is a quick way to start." : ahead ? `${ahead.total - r.total} point${ahead.total - r.total === 1 ? "" : "s"} behind #${ahead.rank}.` : "You're in first place. Keep it up!"}</p>${parts(r) ? `<p class="small" style="margin:6px 0 0">${esc(parts(r))}</p>` : ""}</div>`;
  }
  const how = `<div class="card"><h3>How to earn points</h3><ul class="rk-how">${[["Operator of the Month", P.oom], ["Skill Challenge shout-out", P.skill], ["Most Improved Operator win", P.comeback], ["Each nomination you receive", P.nom], ["Each clean attendance month", P.att], ["Each correct Daily Question", P.daily ?? 5], ["Daily Question Champion (each month)", P.dqchamp ?? 10]].map(([t, n]) => `<li><span>${esc(t)}</span><b>${n}</b></li>`).join("")}</ul><p class="small">Standings reset every January.</p></div>`;
  const list = rows.length ? `<ol class="rk-list">${rows.map((r) => `<li class="${me && r.id === me.id ? "rk-mine" : ""}"><span class="rk-n">${medal(r.rank, r.total) || r.rank}</span><div class="rk-body"><div class="rk-top">${personLink(personKey("op", op(r.id)), opName(r.id))}<b>${r.total}</b></div><div class="bar"><i style="width:${Math.round(r.total / max * 100)}%"></i></div>${parts(r) ? `<div class="small">${esc(parts(r))}</div>` : ""}</div></li>`).join("")}</ol>` : '<p class="small">No operators on the roster yet.</p>';
  return `<section><h2>${esc(y)} Standings</h2><p class="lead">Every operator's points for the year, updated as awards, shout-outs and Daily Questions come in.</p>
  <div class="two"><div class="card">${list}</div><div>${mine}${how}</div></div></section>`;
}
function viewStandings() {
  const y = M.slice(0, 4), rows = standings(y), max = rows[0]?.total || 1, P = S.settings.points;
  const lab = { oom: "Op of Month", skill: "Skill shout-out", comeback: "Most Improved", nom: "Nomination", att: "Clean attendance month", daily: "Daily Question correct", dqchamp: "Daily Question Champion" };
  if (!supOk()) return viewLocked("standings");
  return `<section><h2>${esc(y)} standings</h2><p class="lead">Points: Operator of the Month ${P.oom}, Skill shout-out ${P.skill}, Most Improved win ${P.comeback}, each nomination received ${P.nom}.</p>
  ${rows.length ? `<div class="grid">${rows.map((r, i) => `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px"><strong style="font-size:18px">${i + 1}. ${esc(opName(r.id))}</strong><span class="score">${r.total}</span></div><div class="bar"><i style="width:${Math.round(r.total / max * 100)}%"></i></div><div class="small" style="margin-top:6px">${[...Object.keys(lab).filter((k) => r[k]).map((k) => `${lab[k]} ×${r[k]}`), ...(r.adjPts ? [`Adjustments ${r.adjPts > 0 ? "+" : ""}${r.adjPts}`] : [])].join(" · ")}</div></div>`).join("")}</div>` : '<p class="small">No points yet this year.</p>'}</section>
  <section class="two"><div class="card"><h3>Roster (${S.ops.filter(crewOk).length})</h3>${scopeNote()}${S.ops.length ? `<ul class="list">${S.ops.filter(crewOk).sort((a, b) => a.name.localeCompare(b.name)).map((o) => rosterLi("op", o)).join("")}</ul>` : '<p class="small">No operators yet. Add your first one below.</p>'}
  <form data-form="op" style="margin-top:14px"><div class="f2"><label>Name<input name="name" required></label><label>Zone<select name="zone">${S.settings.zones.map((z) => `<option>${esc(z)}</option>`).join("")}</select></label><label>Shift<select name="shift">${S.settings.shifts.map((z) => `<option>${esc(z)}</option>`).join("")}</select></label></div><button class="pri">Add operator</button></form></div>
  <div class="card"><h3>Settings</h3><form data-form="settings"><label>Zones (comma separated)<input name="zones" value="${esc(S.settings.zones.join(", "))}"></label><label>Shifts (comma separated)<input name="shifts" value="${esc(S.settings.shifts.join(", "))}"></label>
  <div class="f2">${Object.keys(lab).map((k) => `<label>${lab[k]} pts<input type="number" min="0" name="p_${k}" value="${P[k]}"></label>`).join("")}</div><label>Nominations close on day (of each month)<input type="number" min="1" max="31" name="deadline" value="${esc(S.settings.deadline)}"></label><button class="pri">Save settings</button></form>
  </div></section>`;
}

/* ---------- home page (weekly message from management) ---------- */
const HOME_FROM = "David Hahne", HOME_TITLE = "Project Manager";
// One message per week, Monday to Sunday. Holiday weeks line up with the 2026-27 calendar. After the last week it starts over.
const HOME_SCHEDULE = [
  ["2026-11-30", "Welcome", "Welcome to the IMAP Recognition Board. This board exists for one reason: so the work you do out there doesn't go unnoticed. Every crash you clear, every driver you help and every lane you open back up makes our roads safer. I'm proud of this team, and I'm thankful for each of you."],
  ["2026-12-07", "Courage", "When everyone else is heading away from a crash, you're heading toward it. That takes a kind of courage most people never see. Thank you for showing up for the people of this state every single shift."],
  ["2026-12-14", "Winter weather", "Winter weather is here. Black ice, bridges and low visibility make every stop riskier. Slow down, give yourself space and trust your training. I'd rather a lane stay closed a few extra minutes than see anyone hurt."],
  ["2026-12-21", "Christmas", "Merry Christmas. Holiday traffic means longer days and time away from your families, and I know what that costs you. Thank you for keeping the roads moving so everyone else can get home to theirs. Stay safe out there this week."],
  ["2026-12-28", "New Year", "As this year wraps up, look back at what this team handled: crashes, debris, disabled vehicles and long scenes in rough weather. You did it with skill and heart. New Year's Eve brings impaired drivers, so watch your back this week. Happy New Year."],
  ["2027-01-04", "Fresh start", "A new year and a fresh start. My goal for this team is simple: everyone goes home safe, every shift. Set your cones, mind your positioning and look out for each other. Let's make this our best year yet."],
  ["2027-01-11", "Night shift", "Night shift, this one is for you. You work the hours when traffic is fast, visibility is low and help is far away, and you do it with professionalism. Thank you for owning the dark hours."],
  ["2027-01-18", "MLK Day", "This Monday we honor Dr. Martin Luther King Jr., who said life's most persistent question is what we are doing for others. You answer that question every shift. Thank you for a career built on serving people on their worst days."],
  ["2027-01-25", "Ice and bridges", "Bridges and overpasses freeze first, and that's where spin-outs stack up. When conditions are bad, give yourself extra room and keep your head on a swivel. No call is worth getting hurt over."],
  ["2027-02-01", "Teamwork", "Teamwork is what makes IMAP work. The handoffs between shifts, the backup on a big scene, the radio call that says 'I've got it.' Thank you for being the kind of team people can count on."],
  ["2027-02-08", "Kudos", "Recognition doesn't only come from management. When a coworker does something great, give them kudos on the board. A few words from you can make someone's whole week."],
  ["2027-02-15", "Presidents' Day", "Holiday weekends mean heavier traffic and more calls. Thank you for working while others are off, and for staying sharp when the roads get busy. It doesn't go unnoticed."],
  ["2027-02-22", "Taking care", "Some calls stay with you. If one is weighing on you, talk to your supervisor or a teammate. Taking care of yourself is part of taking care of the job, and this team has your back."],
  ["2027-03-01", "New and veteran", "To our newer operators: you're learning one of the toughest jobs on the road, and you're doing it well. Ask questions and lean on the people around you. To our veterans: thank you for teaching them."],
  ["2027-03-08", "Clocks change", "Clocks spring forward this Sunday. Darker mornings and tired drivers are a risky mix for the next couple of weeks, so take extra care on early calls and get your rest."],
  ["2027-03-15", "St. Patrick's Day", "St. Patrick's Day is Wednesday, and that usually means more impaired drivers on the road. Stay alert on every stop, use your lights and position your truck to protect yourself."],
  ["2027-03-22", "Easter travel", "Easter weekend brings families on the road and spring storms in the forecast. Thank you for being the ones who keep traffic moving and help people get where they're going. Happy Easter to you and yours."],
  ["2027-03-29", "Spring rain", "Spring rain means hydroplaning, low visibility and slick shoulders. Slow down on approach and give yourself a safe place to work. A careful setup protects you and everyone on scene."],
  ["2027-04-05", "Distracted driving", "April is Distracted Driving Awareness Month. Every day you see what a look at a phone can cause. Set up big, stay visible and never assume a driver sees you."],
  ["2027-04-12", "Reputation", "I keep hearing from troopers, DOT partners and stranded drivers about how you treated them. Calm, respectful, helpful. That reputation is something this team built one stop at a time. Thank you for protecting it."],
  ["2027-04-19", "Every assist", "Every assist you make is someone's bad day getting a little better: a flat tire fixed, a scared driver calmed down, a crash scene made safe. That's the work, and you do it well. Thank you."],
  ["2027-04-26", "Work Zone Awareness Week", "This is National Work Zone Awareness Week. Every scene you work is a work zone, and every one of you deserves to go home safe. Thank you for doing a dangerous job the right way, and keep pushing drivers to slow down and move over."],
  ["2027-05-03", "Mother's Day", "Mother's Day is this Sunday. To the moms on this team and the families who support all of us while we work nights, weekends and holidays: thank you. We couldn't do this without you."],
  ["2027-05-10", "Dependability", "A clean month of attendance might not make headlines, but it matters. When you show up on time and ready, your crew can count on you and the roads stay covered. Thank you for being dependable."],
  ["2027-05-17", "Handoffs", "Good handoffs make good shifts. Share what you saw, what's still open and what to watch for. The small things you pass along keep the next crew safe."],
  ["2027-05-24", "Memorial Day weekend", "Memorial Day weekend is one of the busiest travel times of the year. Stay sharp and patient out there. And as we head into the weekend, let's remember the men and women who gave everything for this country."],
  ["2027-05-31", "Memorial Day", "This Monday is Memorial Day, when we honor those who died serving our country. To the veterans and military families on this team, thank you. Hurricane season also starts this week, so let's be ready for whatever the weather brings."],
  ["2027-06-07", "Summer heat", "Summer heat is here. Drink water before you're thirsty, take shade when you can and watch each other for signs of heat exhaustion. Long scenes on hot pavement take a real toll."],
  ["2027-06-14", "Father's Day", "Juneteenth is Saturday and Father's Day is Sunday. To the dads on this team, and to everyone who spends holidays on the road so others can be with their families: thank you."],
  ["2027-06-21", "Summer travel", "Summer vacation traffic is in full swing: packed cars, trailers and drivers in unfamiliar places. Be patient, be visible and remember that a calm voice can turn a stranded family's day around."],
  ["2027-06-28", "Fourth of July", "Happy Fourth of July. Holiday traffic, fireworks and impaired drivers all hit at once this week. Stay alert, protect your scene and look out for each other. Thank you for keeping the roads safe while the country celebrates."],
  ["2027-07-05", "Halfway", "We're halfway through the year, and I'm proud of what this team has done. Thank you for the long shifts, the tough scenes and the professionalism you bring every day. Let's finish the year strong."],
  ["2027-07-12", "Scene safety", "Scene safety is everything. Position your truck to protect, set your taper early and keep an escape route in mind. Habits keep you safe when a driver doesn't see you."],
  ["2027-07-19", "Give kudos", "Who helped you out lately? Maybe a teammate who covered a call or backed you up on a big scene. Take a minute to give them kudos on the board. Recognition means more when it comes from your crew."],
  ["2027-07-26", "Summer storms", "Pop-up summer storms can turn a dry road slick in minutes. Watch the sky, slow down on approach and give yourself extra room. Your safety comes first."],
  ["2027-08-02", "Back to school", "School is starting back up, so watch for school buses, kids at stops and parents in a hurry. Mornings and afternoons get busier, so plan for it and stay patient."],
  ["2027-08-09", "Mentors", "Some of the best lessons on this job come from the person next to you. Thank you to everyone who takes the time to show a newer operator the right way to do it. That's how this team keeps getting better."],
  ["2027-08-16", "Checking in", "This job asks a lot of you. If you're running on empty, say something. Talk to your supervisor or a teammate. Asking for help is a sign of strength, and this team has your back."],
  ["2027-08-23", "Professionalism", "How you carry yourself on scene matters. A calm, professional responder makes a scary moment feel under control. Thank you for representing Incident Clear so well."],
  ["2027-08-30", "Labor Day weekend", "Labor Day weekend means heavy traffic and long travel days. Stay sharp, protect your scenes and look out for each other. Thank you for working while others are on the road."],
  ["2027-09-06", "Labor Day", "Happy Labor Day. This holiday honors people who work hard to keep this country running, and that's you. This Saturday also marks September 11th, so let's remember the first responders who ran toward danger that day."],
  ["2027-09-13", "Hurricane season", "We're in the heart of hurricane season. If storms come, it will be all hands on deck. Keep your gear ready, stay informed and take care of your own family's plans too."],
  ["2027-09-20", "Fall roads", "Fall is here. Wet leaves, low sun and earlier sunsets change how the roads behave. Adjust your approach and stay visible."],
  ["2027-09-27", "Keep learning", "Every Monday there's a new Skill Challenge on the board. It's a chance to sharpen your scene setup and learn from each other's ideas. The best answers get a shout-out, so give it a try this week."],
  ["2027-10-04", "Behind the scenes", "Not every win makes the news. A crash cleared fast, a secondary crash prevented, a lane opened before rush hour. Those are the wins that matter most, and you deliver them every week. Thank you."],
  ["2027-10-11", "Shorter days", "Days are getting shorter and more of your work happens in the dark. Lights, reflective gear and smart truck placement matter more than ever. Be seen, be safe."],
  ["2027-10-18", "School buses", "Buses are on the road every morning and afternoon. Watch for them, watch for kids and help keep traffic moving safely around them. Thank you for looking out for our communities."],
  ["2027-10-25", "Halloween", "Halloween is Sunday. Expect kids out after dark and more impaired drivers on the road. Stay extra alert this weekend, and have a safe and happy Halloween."],
  ["2027-11-01", "Clocks fall back", "Clocks fall back this Sunday, and evening rush hour will be in the dark. Drivers take time to adjust, so give yourself more room and stay visible on every stop."],
  ["2027-11-08", "Veterans Day", "Thursday is Veterans Day. To the veterans on this team: thank you for your service to our country, and for the service you continue on our roads every day."],
  ["2027-11-15", "Crash Responder Safety Week", "November is when the country recognizes crash responders like you. Every year, responders are struck on the side of the road, and that's why we push drivers to slow down and move over. Thank you for the risks you take, and please, stay safe."],
  ["2027-11-22", "Thanksgiving", "Happy Thanksgiving. This week is one of the busiest travel times of the year, and I'm thankful for every one of you: for the long shifts, the tough scenes and the care you bring to every call. I'm proud to work alongside this team."]
];
function homeWeek() {
  const now = new Date();
  const start = new Date(HOME_SCHEDULE[0][0] + "T00:00:00");
  const wk = Math.max(0, Math.floor((now - start) / (7 * 86400000)));
  const monday = new Date(start.getTime() + wk * 7 * 86400000);
  const entry = HOME_SCHEDULE[wk % HOME_SCHEDULE.length];
  return { msg: entry[2], topic: entry[1], label: monday.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) };
}
const HOME_SPECIAL = {
  "dhahne@incidentclear.com": {
    title: "David, thanks for testing the board.",
    body: [
      "You're getting a first look at the IMAP Recognition Board before it goes live. Please click through every tab, try things out and see what the team will see. Your approval is what gets this launched.",
      "Once you've had a look, you can decide how you'd like it run: lead the program yourself, or let me take the lead and keep you in the loop. Either way works. Right now the certificates and weekly messages are set up in your name, and that can be changed to fit whatever you decide.",
      "Thank you for taking the time to review it and for everything you do to keep this team strong and safe."
    ]
  },
  "drichards@incidentclear.com": {
    title: "Dennis, thanks for taking a look.",
    body: [
      "You're getting an early look at the IMAP Recognition Board before it launches. Feel free to click around, try every tab and see what the team will see.",
      "If anything looks off or you have ideas to make it better, I'd love to hear them. Thank you for your time and for the support you give this team every day."
    ]
  }
};
const SPECIAL_KEY = "imap-special-seen-";
// Every supervisor (not management) gets this note the first time they sign in.
function supWelcome() {
  const su = ME && S && S.sups.find((x) => x.email && x.email === ME.email && !x.title);
  if (!su) return null;
  const first = String(su.name || "").trim().split(/\s+/)[0] || "Hi";
  return {
    noCredit: true,
    title: `${first}, this program runs on you.`,
    body: [
      "Welcome to the IMAP Recognition Board. As a supervisor, you see your crew's work up close every day, so this program depends on you more than anyone. You'll nominate operators who earn it, score Skill Challenge answers, mark late arrivals and call-outs for attendance, and follow up on suggestions.",
      "This program relies heavily on your cooperation. If nominations, scores and attendance don't get done, the recognition stops, operators stop trusting it, and the program won't survive. A few minutes a week from you is what keeps it going.",
      "Thank you for backing your crew and for helping make this a success."
    ]
  };
}
function specialHtml() {
  const sp = ME && (HOME_SPECIAL[ME.email] || supWelcome());
  if (!S) return "";
  if (!sp) return "";
  const acct = S.acct.find((a) => a.email === ME.email);
  if (acct && acct.spSeen) return "";
  try { if (localStorage.getItem(SPECIAL_KEY + ME.email) === "1") return ""; } catch (_) {}
  return `<article class="home-special" aria-labelledby="sp-h"><div class="home-tag sp-tag">A special note for you</div><h2 id="sp-h">${esc(sp.title)}</h2>${sp.body.map((t) => `<p>${esc(t)}</p>`).join("")}
  ${sp.noCredit ? "" : `<p class="sp-credit">This program was created by <strong>Jacob Buchanan</strong>, IMAP operator, to make sure the people who keep our roads clear get the recognition they deserve.</p>`}
  <button class="ghost sp-close" data-act="special-close">Thank you, close this note</button></article>`;
}
const HOME_KEY = "imap-home-seen";
const markHomeSeen = () => { try { sessionStorage.setItem(HOME_KEY, "1"); } catch (_) {} };
function homeDue() {
  // Opening a panel or any board tab counts as having seen the welcome page this session.
  if (MODE !== "main") { markHomeSeen(); return false; }
  const h = location.hash.slice(1);
  if (h === "home") return true;
  if (h) { markHomeSeen(); return false; }
  try { return sessionStorage.getItem(HOME_KEY) !== "1"; } catch (_) { return true; }
}
function homeHtml() {
  const { msg, label } = homeWeek();
  const o = S ? myOp() : null;
  let first = o ? (o.first || o.name.split(" ")[0]) : "";
  try { if (first) localStorage.setItem("imap-first", first); else first = localStorage.getItem("imap-first") || ""; } catch (_) {}
  return `<div class="home">
  <header class="home-top"><img class="home-logo" src="/logo.png" alt="Incident Clear logo" width="96" height="62"><a class="pri home-enter" href="#month" data-act="home-enter">Open the IMAP Board <span aria-hidden="true">→</span></a></header>
  <main class="home-main">
    <p class="home-kicker">IMAP Recognition Board</p>
    <h1 class="home-hi">${first ? `Welcome back, ${esc(first)}.` : "Welcome to the team."}</h1>
    ${specialHtml()}
    <article class="home-card" aria-labelledby="home-msg-h">
      <div class="home-tag">A message from management · Week of ${esc(label)}</div>
      <h2 id="home-msg-h" class="sr">Message from ${esc(HOME_FROM)}</h2>
      <p class="home-msg">${esc(msg)}</p>
      <div class="home-sig"><div class="home-av" aria-hidden="true">${esc(HOME_FROM.split(" ").map((w) => w[0]).join(""))}</div><div><strong>${esc(HOME_FROM)}</strong><div class="small">${esc(HOME_TITLE)}, Incident Clear</div></div></div>
    </article>
  </main>
  <div class="home-stripe" aria-hidden="true"><i></i><b></b></div></div>`;
}
function render() {
  if (AUTH !== "ok") { root.innerHTML = viewAuth(); return; }
  if (homeDue()) {
    let ready = false;
    if (S) ready = !notInvited() && !needsPw() && !askPush && !needsProfile() && !editingProfile;
    else { try { ready = !!localStorage.getItem("imap-first"); } catch (_) {} }
    if (ready) { const was = root.querySelector(".home"); root.innerHTML = homeHtml(); if (!was) window.scrollTo(0, 0); return; }
  }
  const t = tab();
  if (S && supOk() && (t === "chat" || !chatSeen())) markChatSeen();
  let body;
  if (!S) body = loadError ? `<div class="card empty"><p>${esc(loadError)}</p><button class="pri" data-act="refresh">Try again</button></div>` : '<div class="card empty"><p>Loading the board…</p></div>';
  else if (notInvited()) body = viewNotInvited();
  else if (needsPw()) body = viewPwChange();
  else if (askPush) body = viewAskPush();
  else if (needsProfile() || editingProfile) body = viewProfile();
  else if (MODE === "admin" && !isAdmin()) body = viewAdminLocked();
  else if (MODE === "sup" && !supOk()) body = viewLocked("panel");
  else body = t === "nominate" ? viewNominate() : t === "writeups" ? viewWriteups() : t === "ranks" ? viewRanks() : t === "daily" ? viewDaily() : t === "skills" || t === "judge" ? viewSkills() : t === "comeback" ? viewComeback() : t === "standings" ? viewStandings() : t === "sugadmin" ? viewSugAdmin() : t === "sups" ? viewSupsAdmin() : t === "points" ? viewPointsAdmin() : t === "noms" ? viewNomsAdmin() : t === "alerts" ? viewAlerts() : t === "accounts" ? viewAccounts() : t === "messages" ? viewMessages() : t === "teamchat" ? viewCompanyChat() : t === "roster" ? viewRoster() : t === "attendance" ? (MODE === "sup" ? viewAttSup() : viewAttMain()) : t === "schedule" ? viewSchedule() : t === "passcodes" ? viewPasscodes() : t === "chat" ? viewChat() : t === "suggest" ? viewSuggest() : t === "fame" ? viewFame() : t === "kudos" ? viewKudos() : viewMonth();
  root.innerHTML = `<header class="top"><div class="hdr-icons">${presBtn()}<a class="icon-btn bell" href="#messages" aria-label="Messages"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>${dmBadge()}</a>${notifBell()}</div><div class="wrap"><div class="brand"><a href="${MODE === "main" ? "#home" : "/index.html#home"}" aria-label="Home" class="logo-link"><img class="logo" src="/logo.png" alt="Incident Clear logo" width="72" height="46"></a><div><h1>${MODE === "sup" ? "Supervisor Panel" : MODE === "admin" ? "Admin Panel" : "Recognition Board"}</h1><p>${MODE === "sup" ? "Supervisors only" : MODE === "admin" ? "Program lead only" : "Programs, nominations and winners"} <span class="status" id="status">${esc(status)}</span></p></div></div>
  <div class="hdr-actions">${MODE !== "main" ? `<a class="refresh navlink" href="/index.html#month">← Board</a>` : (supOk() ? `<a class="navlink sp" href="/supervisor.html">Supervisor Panel${chatBadge()}</a>` : "")}${MODE === "admin" || !canAdmin() ? "" : `<a class="refresh navlink" href="/admin.html">Admin Panel</a>`}${myOp() ? '<button class="refresh" data-act="profile">Profile</button>' : ""}<button class="refresh" data-act="signout" title="${esc(ME ? ME.email : "")}">Sign out</button>${MONTH_TABS.has(t) ? `<div class="month"><button data-act="mprev" aria-label="Previous month">‹</button><strong>${esc(mLabel(M))}</strong><button data-act="mnext" aria-label="Next month">›</button></div>` : ""}</div></div>
  ${(MODE === "sup" && !supOk()) || (MODE === "admin" && !isAdmin()) ? '<nav class="tabs" aria-label="Programs"></nav>' : `<button class="tabmenu" data-act="tabmenu" aria-expanded="${tabMenu}" aria-controls="prog-tabs"><span>${esc(t === "messages" ? "Messages" : (TABS.find(([k]) => k === t) || TABS[0])[1])}${t !== "chat" && TABS.some(([k]) => k === "chat") ? chatBadge() : ""}</span><span class="tm-ic" aria-hidden="true">${tabMenu ? "✕" : "☰"}</span></button><nav id="prog-tabs" class="tabs${tabMenu ? " open" : ""}" aria-label="Programs">${TABS.map(([k, l]) => `<a href="#${k}"${k === t ? ' aria-current="page"' : ""}>${l}${k === "chat" ? chatBadge() : k === "teamchat" ? ccBadge() : ""}</a>`).join("")}</nav>`}${notifPanel()}</header><div class="chev"></div>
  <main class="band"><div class="wrap">${loadError && S ? `<p class="note">${esc(loadError)}</p>` : ""}${showAdmin && S && !isAdmin() ? `<div class="card" style="max-width:420px;margin-bottom:24px"><form data-form="admin"><label>Admin passcode<input name="code" type="password" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" required></label><div class="row" style="margin-top:0"><button class="pri">Unlock admin</button><button type="button" class="ghost" data-act="admin">Cancel</button></div></form></div>` : ""}${body}</div></main>`;
  if (t === "chat") { const el = document.getElementById("msgs"); if (el) el.scrollTop = el.scrollHeight; }
  if (S) updateChatBadges();
  if (t === "messages") { const el = document.getElementById("dm-msgs"); if (el) el.scrollTop = el.scrollHeight; }
  if (t === "teamchat") { const el = document.getElementById("cc-msgs"); if (el) el.scrollTop = el.scrollHeight; }
}
function setStatus(s) { status = s ? "· " + s : ""; const el = document.getElementById("status"); if (el) el.textContent = status; }

/* ---------- actions ---------- */
function slot(key) { const [z, sh] = key.split("|"); return { z, sh }; }
root.addEventListener("click", (e) => {
  pendingPop = null;
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const a = b.dataset.act, key = b.dataset.key;
  const setM = (m) => { M = m; try { sessionStorage.setItem("imap-month", M); } catch (_) {} openScript = null; render(); };
  if (a === "mprev") return setM(shift(M, -1));
  if (a === "mnext") return setM(shift(M, 1));
  if (a === "tabmenu") { tabMenu = !tabMenu; return render(); }
  if (a === "dm-open") { dmWith = b.dataset.k; markDMRead(dmWith); render(); window.scrollTo(0, 0); return; }
  if (a === "dm-back") { dmWith = ""; return render(); }
  if (a === "dm-compose") { dmCompose = !dmCompose; render(); if (dmCompose) { const sel = document.querySelector("[data-form=dm-new] select"); if (sel) sel.focus(); } return; }
  if (a === "special-close") {
    try { localStorage.setItem(SPECIAL_KEY + ME.email, "1"); } catch (_) {}
    const el = b.closest(".home-special"); if (el) el.remove();
    // Saved to their account so the note never shows again on any device.
    const acct = S && S.acct.find((x) => x.email === ME.email);
    if (acct) { acct.spSeen = true; patchItemFields(C.acct, acct.id, { specialSeen: true }).catch(() => {}); }
    return;
  }
  if (a === "home-enter") { e.preventDefault(); try { sessionStorage.setItem(HOME_KEY, "1"); } catch (_) {} if (location.hash !== "#month") location.hash = "#month"; else render(); window.scrollTo(0, 0); return; }
  if (a === "askpush-on") { b.disabled = true; b.textContent = "Turning on…"; pushOn().then(() => { askPush = false; render(); }); return; }
  if (a === "askpush-done") { askPush = false; return render(); }
  if (a === "push-on" || a === "push-off") { b.disabled = true; (a === "push-on" ? pushOn() : pushOff()).then(paintPushRows); return; }
  if (a === "notif") { notifOpen = !notifOpen; render(); if (notifOpen) { pollNotifs(); refreshPushState(); } return; }
  if (a === "notif-all") { markNotifs(NOTIFS.map((x) => x.id)); const el = document.getElementById("notif-list"); if (el) el.innerHTML = notifListHtml(); return; }
  if (a === "refresh") { setStatus("Refreshing…"); return load().then(() => setStatus("Up to date")); }
  if (!S) return;
  if (a === "admin") { showAdmin = !showAdmin; return render(); }
  if (a === "admin-lock") { adminHash = ""; try { sessionStorage.removeItem("imap-admin"); } catch (_) {} return render(); }
  if (["pick-oom", "announce", "shout", "cb-win"].includes(a) && !isAdmin()) return;
  if (a === "del" && /^(oom|resp|cb|scen)\|/.test(key || "") && !isAdmin()) return;
  if (a === "del" && /^op\|/.test(key || "") && !supOk()) return;
  if (a === "del" && /^sup\|/.test(key || "") && !isAdmin()) return;
  if (a === "del" && /^msg\|/.test(key || "") && !isAdmin()) return;
  if (a === "del" && /^cc\|/.test(key || "") && !isAdmin()) return;
  if (a === "del" && /^sug\|/.test(key || "") && !isAdmin()) return;
  if (a === "del" && /^kudo\|/.test(key || "") && !isAdmin()) return;
  if (a === "del" && /^adj\|/.test(key || "") && !isAdmin()) return;
  if (a === "chat-refresh") { setStatus("Checking…"); return pollChat().then(() => setStatus("Up to date")); }
  if (a === "cert") { if (certMine(b.dataset.name)) showCert(b.dataset); return; }
  if (a === "panel-lock") { supHash = ""; adminHash = ""; try { sessionStorage.removeItem("imap-sup"); sessionStorage.removeItem("imap-admin"); } catch (_) {} return render(); }
  if (a === "edit") { editId = key; return render(); }
  if (a === "edit-cancel") { editId = null; return render(); }
  if (a === "lock") { supHash = ""; try { sessionStorage.removeItem("imap-sup"); } catch (_) {} return render(); }
  if (a === "script") { openScript = openScript === key ? null : key; return render(); }
  if (a === "copy") {
    const t = b.dataset.text;
    const fallback = () => { const ta = document.createElement("textarea"); ta.value = t; b.after(ta); ta.select(); b.textContent = "Select and copy the text below"; };
    try { navigator.clipboard.writeText(t).then(() => { b.textContent = "Copied"; setTimeout(() => { b.textContent = "Copy"; }, 1500); }, fallback); } catch (_) { fallback(); }
    return;
  }
  if (a === "del") {
    if (confirmKey !== key) { confirmKey = key; b.textContent = "Tap again to confirm"; return; }
    const [kind, id] = key.split("|");
    return save(async () => {
      if (kind === "op") { await removeItem(C.ops, id); S.ops = S.ops.filter((o) => o.id !== id); }
      else if (kind === "oom") { await removeItem(C.oom, id); S.oom = S.oom.filter((x) => x.id !== id); }
      else if (kind === "scen") {
        const s = S.scen.find((x) => x.id === id);
        for (const r of (s ? s.resp : [])) await removeItem(C.resp, r.id);
        await removeItem(C.scen, id); S.scen = S.scen.filter((x) => x.id !== id);
      }
      else if (kind === "resp") { await removeItem(C.resp, id); S.scen.forEach((s) => { s.resp = s.resp.filter((r) => r.id !== id); }); }
      else if (kind === "nom") { const nk = (S.noms.find((x) => x.id === id) || {}).kudo; if (nk) { await removeItem(C.kudo, nk); S.kudos = S.kudos.filter((x) => x.id !== nk); } await removeItem(C.noms, id); S.noms = S.noms.filter((x) => x.id !== id); }
      else if (kind === "adj") { await removeItem(C.adj, id); S.adj = S.adj.filter((x) => x.id !== id); }
      else if (kind === "kudo") { await removeItem(C.kudo, id); S.kudos = S.kudos.filter((x) => x.id !== id); }
      else if (kind === "sug") { await removeItem(C.sug, id); S.sug = S.sug.filter((x) => x.id !== id); }
      else if (kind === "sup") { await removeItem(C.sup, id); S.sups = S.sups.filter((x) => x.id !== id); }
      else if (kind === "cc") { await removeItem(CC, id); CCM = CCM.filter((x) => x.id !== id); }
      else if (kind === "msg") { await removeItem(C.chat, id); S.chat = S.chat.filter((x) => x.id !== id); }
      else if (kind === "cb") { const ck = (S.cb.find((x) => x.id === id) || {}).kudo; if (ck) { await removeItem(C.kudo, ck); S.kudos = S.kudos.filter((x) => x.id !== ck); } await removeItem(C.cb, id); S.cb = S.cb.filter((x) => x.id !== id); }
    }, "Removed");
  }
  if (a === "pick-oom") {
    const id = b.dataset.op || b.parentNode.querySelector("[data-role=pick]")?.value;
    if (!id) return;
    const { z, sh } = slot(key);
    return save(async () => {
      for (const old of S.oom.filter((x) => x.month === M && x.zone === z && x.shift === sh)) await removeItem(C.oom, old.id);
      S.oom = S.oom.filter((x) => !(x.month === M && x.zone === z && x.shift === sh));
      const it = await insertItem(C.oom, { month: M, zone: z, shift: sh, operatorId: id, announced: false, announcedBy: "" });
      S.oom.push({ id: it._id, month: M, zone: z, shift: sh, op: id, announced: false, by: "" });
      openScript = key;
    }, "Winner saved");
  }
  if (a === "announce") {
    const w = S.oom.find((x) => x.id === b.dataset.id);
    if (!w) return;
    const on = b.dataset.on === "1";
    const by = on ? (b.parentNode.querySelector("[data-role=by]")?.value || "") : "";
    return save(async () => { await patchItemFields(C.oom, w.id, { announced: on, announcedBy: by }); w.announced = on; w.by = by; });
  }
  if (a === "shout") {
    const on = b.dataset.on === "1";
    let rr = null, sc = null;
    S.scen.forEach((s) => s.resp.forEach((r) => { if (r.id === b.dataset.id) { rr = r; sc = s; } }));
    if (!rr) return;
    return save(async () => {
      const fields = { shoutOut: on };
      if (on && !rr.kudo) {
        const k = { fromName: "Program lead", toName: opName(rr.op), message: `Roadway Skill Challenge shout-out! Great answer to "${sc.title}". A great example for everyone out there.`, postedAt: new Date().toISOString() };
        const it = await insertItem(C.kudo, k);
        fields.kudoId = it._id;
        rr.kudo = it._id;
        S.kudos.unshift({ id: it._id, from: k.fromName, to: k.toName, text: k.message, at: k.postedAt });
      } else if (!on && rr.kudo) {
        await removeItem(C.kudo, rr.kudo);
        S.kudos = S.kudos.filter((x) => x.id !== rr.kudo);
        fields.kudoId = "";
        rr.kudo = "";
      }
      await patchItemFields(C.resp, rr.id, fields);
      rr.shout = on;
      if (on) await notify([personKey("op", op(rr.op))], { kind: "judged", title: "Your Skill Challenge answer got a shout-out!", body: `"${sc.title}" is now on the board for everyone to learn from.`, link: "/index.html#skills" });
    }, on ? "Shout-out given and posted to Kudos" : "Shout-out removed");
  }
  if (a === "att") {
    if (!supOk()) return;
    const id = b.dataset.op, st = b.dataset.s, rec = attRec(id, M);
    if (rec ? rec.status === st : st === "clean") return;
    const stamp = { status: st, markedBy: myName(), markedAt: new Date().toISOString() };
    return save(async () => {
      if (rec) { await patchItemFields(C.att, rec.id, stamp); rec.status = st; }
      else { const it = await insertItem(C.att, { operatorId: id, month: M, ...stamp }); S.att.push({ id: it._id, op: id, month: M, status: st }); }
    }, "Attendance saved");
  }
  if (a === "att-all") {
    if (!supOk()) return;
    const todo = S.ops.filter(scopeOk).filter((o) => !attRec(o.id, M));
    if (!todo.length) return;
    if (confirmKey !== "att-all") { confirmKey = "att-all"; b.textContent = `Tap again to mark ${todo.length} as Clean`; return; }
    return save(async () => {
      for (const o of todo) { const it = await insertItem(C.att, { operatorId: o.id, month: M, status: "clean", markedBy: myName(), markedAt: new Date().toISOString() }); S.att.push({ id: it._id, op: o.id, month: M, status: "clean" }); }
    }, `Marked ${todo.length} as Clean`);
  }
  if (a === "att-kudo") {
    if (!isAdmin()) return;
    const clean = S.ops.filter((o) => (attSt(o.id, M) || (M <= nowMonth() ? "clean" : "")) === "clean");
    if (!clean.length) { setStatus("Mark at least one operator Clean first"); return; }
    const ups = clean.map((o) => ({ o, n: attStreak(o.id, M) })).filter((x) => [3, 6].includes(x.n) || (x.n >= 12 && x.n % 12 === 0));
    const teams = attTeams(M);
    const msg = `Perfect attendance in ${mLabel(M)}: ${clean.map((o) => o.name).join(", ")}. Thank you for being there!` + (ups.length ? ` Moving up: ${ups.map((x) => `${x.o.name} (${attLevel(x.n)})`).join(", ")}.` : "") + (teams.length ? ` Whole team clean: ${teams.join(", ")}.` : "");
    return save(async () => { await postKudo("IMAP Recognition", `Perfect Attendance · ${mLabel(M)}`, msg); }, "Posted to Kudos");
  }
  if (a === "cb-win") {
    const c = S.cb.find((x) => x.id === b.dataset.id);
    if (!c) return;
    const nw = !c.win;
    return save(async () => {
      for (const x of S.cb.filter((x) => x.month === M && x.win && x.id !== c.id)) { await patchItemFields(C.cb, x.id, { winner: false }); x.win = false; }
      await patchItemFields(C.cb, c.id, { winner: nw }); c.win = nw;
    });
  }
});

root.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!S) return;
  const f = e.target, d = new FormData(f), g = (k) => String(d.get(k) || "").trim(), kind = f.dataset.form;
  try { pendingPop = POPS[kind] ? POPS[kind](d, g, f) : null; } catch (_) { pendingPop = null; }
  if (kind === "admin") {
    sha(g("code")).then((h) => {
      if (h === S.settings.adminHash) { adminHash = h; showAdmin = false; try { sessionStorage.setItem("imap-admin", h); } catch (_) {} setStatus("Admin unlocked"); render(); }
      else setStatus("Wrong admin passcode");
    });
    return;
  }
  if (kind === "adj") {
    if (!isAdmin()) return;
    const pts = parseInt(g("pts"), 10);
    if (!g("op") || isNaN(pts) || pts === 0) { setStatus("Enter a number of points other than 0"); return; }
    const row = { operatorId: g("op"), points: pts, reason: g("reason"), month: M, createdAt: new Date().toISOString() };
    return save(async () => { const it = await insertItem(C.adj, row); S.adj.unshift({ id: it._id, op: row.operatorId, pts, reason: row.reason, month: M, at: row.createdAt }); }, "Points adjusted");
  }
  if (kind === "pointvals") {
    if (!isAdmin()) return;
    const P = { ...S.settings.points };
    for (const k of Object.keys(P)) { const n = parseInt(g("p_" + k), 10); if (!isNaN(n) && n >= 0) P[k] = n; }
    return save(async () => { await patchItemFields(C.set, S.settings.id, { pointsOom: P.oom, pointsSkill: P.skill, pointsComeback: P.comeback, pointsNomination: P.nom, pointsAttendance: P.att, pointsDaily: P.daily, pointsDqChamp: P.dqchamp }); S.settings.points = P; }, "Point values saved");
  }
  if (kind === "sched") {
    if (!isAdmin()) return;
    const v = String(g("url") || "").trim();
    if (!schedOpen(v)) { setStatus("Paste a link that starts with https://"); return; }
    save(async () => { await patchItemFields(C.set, S.settings.id, { scheduleUrl: v }); S.settings.schedUrl = v; }, "Schedule link saved");
    return;
  }  if (kind === "access-admins") {
    if (!isAdmin()) return;
    const list = emailList(g("emails"));
    const bad = list.filter((x) => !x.endsWith("@incidentclear.com"));
    if (!list.length || bad.length) { pendingPop = null; setStatus(bad.length ? "Only @incidentclear.com emails can be admins" : "Add at least one email"); return; }
    if (!list.includes(ME.email)) { pendingPop = null; setStatus("Keep your own email on the list so you don't lock yourself out"); return; }
    save(async () => { await patchItemFields(C.set, S.settings.id, { adminEmails: list.join(", ") }); S.settings.adminEmails = list.join(", "); }, "Admin emails saved");
    return;
  }
  if (kind === "sup-email") {
    if (!isAdmin()) return;
    const v = g("email").toLowerCase(), o = S.sups.find((x) => x.id === f.dataset.id);
    if (!o) return;
    if (v && !v.endsWith("@incidentclear.com")) { pendingPop = null; setStatus("Use an @incidentclear.com email"); return; }
    save(async () => { await patchItemFields(C.sup, o.id, { email: v }); o.email = v; }, v ? "Email saved" : "Email removed");
    return;
  }  if (kind === "profile") {
    const first = g("first"), last = g("last"), unit = g("unit").replace(/^#\s*/, "");
    if (!first || !last || !unit) { pendingPop = null; setStatus("Fill in your first name, last name and unit number"); return; }
    const name = first + " " + last;
    let o = myOp();
    if (!o) {
      const sup = S.sups.find((x) => !x.email && low(x.name) === low(name));
      if (sup) { pendingPop = null; profileNote = "You're on the supervisor list. Ask the program lead to add " + ME.email + " under Admin Panel → Access, then reload this page."; render(); return; }
      const free = S.ops.filter((x) => !x.email);
      const sameUnit = (x) => x.unit && low(x.unit) === low(unit);
      o = free.find((x) => sameUnit(x) && low(x.name).endsWith(low(last)))
        || free.find((x) => sameUnit(x) && low(x.name).startsWith(low(first) + " "))
        || free.find((x) => low(x.name) === low(name))
        || null;
    }
    const phone = g("phone").replace(/[^0-9+()\- .]/g, "").slice(0, 20);
    const bio = g("bio").slice(0, 300);
    const fields = { name, firstName: first, lastName: last, unit, email: ME.email, phone, bio };
    const target = o;
    save(async () => {
      if (target) { await patchItemFields(C.ops, target.id, fields); Object.assign(target, { name, first, last, unit, email: ME.email, phone, bio }); }
      else { const it = await insertItem(C.ops, { ...fields, zone: "Unassigned", shift: "Unassigned" }); S.ops.push({ id: it._id, name, first, last, unit, email: ME.email, phone, bio, zone: "Unassigned", shift: "Unassigned" }); }
      editingProfile = false; profileNote = "";
    }, "Profile saved");
    return;
  }  if (kind === "acct-create") {
    if (!isAdmin()) return;
    pendingPop = null;
    const email = g("email").toLowerCase(), first = g("first"), last = g("last"), pw = String(d.get("password") || "");
    if (!email.endsWith("@incidentclear.com")) { setStatus("Use an @incidentclear.com email"); return; }
    if (pw.length < 6) { setStatus("The temporary password needs at least 6 characters"); return; }
    const name = (first + " " + last).trim();
    const cap = takeCaptcha(f);
    if (!cap) { setStatus("Tick the \u201cI'm not a robot\u201d box first"); return; }
    setStatus("Creating account…");
    adminCreateAccount(email, pw, first, last, cap).then(async (r) => {
      if (r.state === "SUCCESS" || r.state === "REQUIRE_OWNER_APPROVAL") {
        if (!S.acct.some((x) => x.email === email)) {
          try { const it = await insertItem(C.acct, { email, name, firstSeen: "", lastSeen: "" }); S.acct.push({ id: it._id, email, name, first: "", last: "" }); } catch (_) {}
        }
        setStatus("Account created"); render();
        showPop({ t: "Account created", m: `${name} can now sign in with ${email} and the temporary password you set.`, s: r.state === "REQUIRE_OWNER_APPROVAL" ? "Approve them in your Wix dashboard under Contacts → Site Members before they sign in." : "They can pick their own password with Forgot password? on the sign-in page." });
      } else if (r.state === "REQUIRE_EMAIL_VERIFICATION") {
        setStatus("");
        showPop({ t: "They need to finish this one", m: `Wix already has ${email} on file, so it needs to confirm the email belongs to them. Have them open the board, tap Create account and enter the code Wix emails them.` });
      } else setStatus("Couldn't create the account. Try again.");
    }).catch((err) => { setStatus((err && err.message) || "Couldn't create the account. Try again."); render(); });
    return;
  }  if (kind === "setsup") {
    if (!isAdmin()) return;
    const a1 = g("next"), a2 = g("confirm");
    if (a1.length < 4) { setStatus("Use at least 4 characters"); return; }
    if (a1 !== a2) { setStatus("The two passcodes don't match"); return; }
    sha(a1).then((nh) => save(async () => { await patchItemFields(C.set, S.settings.id, { supervisorCodeHash: nh }); S.settings.codeHash = nh; }, "Supervisor passcode changed"));
    return;
  }
  if (kind === "admincode") {
    if (!isAdmin()) return;
    sha(g("cur")).then((cur) => {
      if (cur !== S.settings.adminHash) { setStatus("Current admin passcode is wrong"); return; }
      return sha(g("next")).then((nh) => save(async () => {
        await patchItemFields(C.set, S.settings.id, { adminCodeHash: nh });
        S.settings.adminHash = nh; adminHash = nh; try { sessionStorage.setItem("imap-admin", nh); } catch (_) {}
      }, "Admin passcode changed"));
    });
    return;
  }
  if (kind === "unlock") {
    sha(g("code")).then((h) => {
      if (h === S.settings.codeHash) { supHash = h; try { sessionStorage.setItem("imap-sup", h); } catch (_) {} setStatus("Unlocked"); render(); }
      else setStatus("Wrong passcode");
    });
    return;
  }
  if ((kind === "code" || kind === "op" || kind === "settings") && !supOk()) return;
  if (kind === "code") {
    sha(g("cur")).then((cur) => {
      if (cur !== S.settings.codeHash) { setStatus("Current passcode is wrong"); return; }
      return sha(g("next")).then((nh) => save(async () => {
        await patchItemFields(C.set, S.settings.id, { supervisorCodeHash: nh });
        S.settings.codeHash = nh; supHash = nh; try { sessionStorage.setItem("imap-sup", nh); } catch (_) {}
      }, "Passcode changed"));
    });
    return;
  }
  if (kind === "writeup") {
    if (!supOk()) return;
    pendingPop = null;
    const o = op(g("op")), level = g("level"), reason = g("reason");
    if (!o || !level || !reason) { setStatus("Pick an operator and describe what happened"); return; }
    const draft = { op: o.id, name: o.name, level, date: g("date"), reason, by: g("by") || myName() || ME.email };
    if (level === "Terminated") { wuDraft = draft; wuStep = 1; wuModal(); return; }
    setStatus("Saving…");
    wuCall({ action: "add", ...draft }).then(() => { f.reset(); setStatus(level + " saved for " + o.name); WU.rows = null; wuLoad(); }).catch((err) => setStatus(err.message));
    return;
  }
  if (kind === "nominate") {
    if (!supOk() || !g("op")) return;
    const prog = g("prog");
    if (prog === "cb") {
      if (!g("area")) { setStatus("Add what improved"); return; }
      const row = { month: M, operatorId: g("op"), area: g("area"), lastMonth: g("before"), thisMonth: g("after"), winner: false };
      return save(async () => { row.kudoId = await postKudo(g("by"), opName(row.operatorId), `Nominated for Most Improved Operator for a big improvement in ${row.area.toLowerCase()}. Keep it up!`); const it = await insertItem(C.cb, row); S.cb.push({ id: it._id, kudo: row.kudoId, month: M, op: row.operatorId, area: row.area, before: row.lastMonth, after: row.thisMonth, win: false }); await notify([personKey("op", op(row.operatorId))], { kind: "nomination", title: "You were nominated for Most Improved Operator!", body: `For improvement in ${row.area.toLowerCase()}.`, link: "/index.html#comeback" }); await notify(adminKeys(), { kind: "nomination", title: `New Most Improved nomination: ${opName(row.operatorId)}`, body: `From ${g("by") || "a supervisor"}: ${row.area}`, link: "/admin.html#comeback" }); }, "Nomination submitted and posted to Kudos");
    }
    if (!g("reason")) { setStatus("Add why they deserve it"); return; }
    const row = { program: prog, month: M, operatorId: g("op"), nominatedBy: g("by"), reason: g("reason"), criteria: d.getAll("crit").join(" | ") };
    return save(async () => { row.kudoId = await postKudo(row.nominatedBy, opName(row.operatorId), `Nominated for Operator of the Month: "${row.reason}"`); const it = await insertItem(C.noms, row); S.noms.push({ id: it._id, kudo: row.kudoId, prog, month: M, op: row.operatorId, by: row.nominatedBy, reason: row.reason, crit: d.getAll("crit") }); const pn = "Operator of the Month"; await notify([personKey("op", op(row.operatorId))], { kind: "nomination", title: `You were nominated for ${pn}!`, body: row.reason, link: "/index.html#kudos" }); await notify(adminKeys(), { kind: "nomination", title: `New ${pn} nomination: ${opName(row.operatorId)}`, body: `From ${row.nominatedBy || "a supervisor"}: ${row.reason}`, link: "/admin.html#noms" }); }, "Nomination submitted and posted to Kudos");
  }
  if (kind === "scen") {
    if (!isAdmin()) return;
    const ymd = g("release");
    if (!ymd) return;
    const [yy, mm, dd] = ymd.split("-").map(Number);
    if (new Date(Date.UTC(yy, mm - 1, dd)).getUTCDay() !== 1) { setStatus("Pick a Monday"); return; }
    const release = etMonday530(ymd);
    const row = { month: ymd.slice(0, 7), title: g("title"), situation: g("text"), releaseAt: release, scene: SCENES[g("scene")] ? g("scene") : "" };
    return save(async () => { const it = await insertItem(C.scen, row); S.scen.push({ id: it._id, month: row.month, title: row.title, text: row.situation, scene: row.scene, release, resp: [] }); }, "Question scheduled");
  }  if (kind === "answer") {
    const s = S.scen.find((x) => x.id === f.dataset.s);
    if (!s) return;
    const opId = g("op"), text = g("text");
    if (!opId || !text) return;
    if (s.resp.some((r) => r.op === opId)) { setStatus("You've already answered this week's question"); return; }
    try { localStorage.setItem("imap-op", opId); } catch (_) {}
    const row = { scenarioId: s.id, operatorId: opId, response: text, shoutOut: false, judgedBy: "", diagram: draft.length ? JSON.stringify({ scene: sceneKeyOf(s), items: draft }) : "", submittedAt: new Date().toISOString() };
    let sent = false;
    return save(async () => { const it = await insertItem(C.resp, row); sent = true; s.resp.push({ id: it._id, op: opId, text, score: null, shout: false, judge: "", diagram: row.diagram, at: row.submittedAt }); draft = []; selIdx = -1; ansText = ""; }, "Answer sent. Good luck!").then(() => { if (sent) showSent(opName(opId)); });
  }
  if (kind === "score") {
    if (!supOk()) return;
    let rr = null;
    S.scen.forEach((s) => s.resp.forEach((r) => { if (r.id === f.dataset.id) rr = r; }));
    if (!rr) return;
    const sc = parseInt(g("score"), 10);
    const score = isNaN(sc) ? null : Math.max(1, Math.min(10, sc));
    const fields = { judgedBy: g("judge") };
    if (score !== null) fields.score = score;
    let saved = false;
    return save(async () => { await patchItemFields(C.resp, rr.id, fields); const first = rr.score === null || rr.score === undefined; if (score !== null) rr.score = score; rr.judge = fields.judgedBy; saved = true; if (score !== null) { const sc0 = S.scen.find((x) => x.resp.includes(rr)); await notify([personKey("op", op(rr.op))], { kind: "judged", title: first ? "Your Skill Challenge answer was judged" : "Your Skill Challenge score was updated", body: `${sc0 ? `"${sc0.title}": ` : ""}${score}/10${fields.judgedBy ? " from " + fields.judgedBy : ""}`, link: "/index.html#skills" }); } }, "Score saved").then(() => { if (saved) showNotice(opName(rr.op)); });
  }
  if (kind === "resp") {
    if (!supOk()) return;
    const s = S.scen.find((x) => x.id === f.dataset.s);
    if (!s || !g("op")) return;
    const sc = parseInt(g("score"), 10);
    const score = isNaN(sc) ? null : Math.max(1, Math.min(10, sc));
    const row = { scenarioId: s.id, operatorId: g("op"), response: g("text"), shoutOut: false, judgedBy: g("judge") };
    if (score !== null) row.score = score;
    return save(async () => { const it = await insertItem(C.resp, row); s.resp.push({ id: it._id, op: row.operatorId, text: row.response, score, shout: false, judge: row.judgedBy }); }, "Response added");
  }
  if (kind === "alert") {
    if (!isAdmin() || alertSending) return;
    pendingPop = null;
    const title = g("title").slice(0, 80), body = g("body").slice(0, 220), group = g("group"), link = g("link") || "/index.html#month";
    if (!title || !body) return;
    let keys = alertRecipients(group, d.getAll("pick").map(String));
    const mine = new Set(myKeys());
    keys = keys.filter((k) => !mine.has(k));
    if (d.get("me")) keys.push("email:" + ME.email);
    if (!keys.length) { setStatus("Pick at least one person"); return; }
    if (confirmKey !== "alert-send") { confirmKey = "alert-send"; const btn = f.querySelector("button.pri"); if (btn) btn.textContent = `Tap again to send to ${keys.length} ${keys.length === 1 ? "person" : "people"}`; return; }
    confirmKey = null;
    alertSending = true; render();
    const batch = "a" + Date.now(), at = new Date().toISOString(), from = myName() || ME.email;
    (async () => {
      let ok = 0;
      for (const to of keys) { try { await insertItem(NOTIF, { to, kind: "announce", batch, title: "📢 " + title, body, link, from, createdAt: at, read: false }); ok++; setStatus(`Sending… ${ok}/${keys.length}`); } catch (_) {} }
      alertSending = false; alertHist = null;
      setStatus(`Alert sent to ${ok} ${ok === 1 ? "person" : "people"}`);
      render();
      showPop({ t: "Alert sent", m: `"${title}" went to ${ok} ${ok === 1 ? "person" : "people"}.`, s: "People with phone alerts turned on get it within about a minute." });
    })();
    return;
  }
  if (kind === "pwchange") {
    pendingPop = null;
    const p1 = String(d.get("pw1") || ""), p2 = String(d.get("pw2") || "");
    if (p1.length < 8) { pwNote = "Use at least 8 characters."; return render(); }
    if (p1 !== p2) { pwNote = "The two passwords don't match. Try again."; return render(); }
    const a = S.acct.find((x) => x.email === ME.email);
    setStatus("Saving your password…");
    wixRequest("/_api/iam/authentication/v2/change-password", { body: { newPassword: p1 } }).then(async () => {
      if (a) { try { await patchItemFields(C.acct, a.id, { passwordChanged: true, passwordChangedAt: new Date().toISOString() }); } catch (_) {} a.pwOk = true; }
      pwNote = ""; setStatus("Password saved");
      await refreshPushState();
      askPush = pushState !== "on" && pushState !== "unsupported";
      render();
      showPop({ t: "Password saved", m: "Your new password is set. Use it next time you sign in." });
    }).catch((err) => {
      const code = err && err.code;
      pwNote = code === "STEP_UP_REQUIRED" ? "For security, please sign out, sign back in with your temporary password, and you'll come right back here to finish." : esc((err && err.message) || "Couldn't save the password. Try a different one.");
      setStatus(""); render();
    });
    return;
  }
  if (kind === "cc") {
    pendingPop = null;
    const text = g("text");
    if (!text) return;
    const from = meKey();
    if (!from) { setStatus("Set up your profile first"); return; }
    const row = { fromKey: from, author: myName() || ME.email, message: text, sentAt: new Date().toISOString() };
    return save(async () => { const it = await insertItem(CC, row); CCM.push({ id: it._id, from, author: row.author, text, at: row.sentAt }); ccMarkSeen(); await notify(peopleNamed(text, false), { kind: "mention", title: `${row.author} mentioned you in Company Chat`, body: text, link: "/index.html#teamchat" }); }, "Sent");
  }
  if (kind === "dm" || kind === "dm-new") {
    pendingPop = null;
    const to = kind === "dm" ? dmWith : g("to"), text = g("text");
    if (!to || !text) return;
    const from = meKey();
    if (!from) { setStatus("Set up your profile first"); return; }
    const row = { convo: [from, to].sort().join("|"), fromKey: from, toKey: to, fromName: myName() || ME.email, toName: keyName(to), text, sentAt: new Date().toISOString(), read: false };
    return save(async () => { const it = await insertItem(DM, row); DMS.push({ id: it._id, from, to, text, at: row.sentAt, read: false }); dmSeen && dmSeen.add(it._id); dmWith = canonKey(to); dmCompose = false; }, "Sent");
  }
  if (kind === "kudo") {
    if (!g("from") || !g("to") || !g("text")) return;
    const row = { fromName: g("from"), toName: g("to"), message: g("text"), postedAt: new Date().toISOString() };
    return save(async () => { const it = await insertItem(C.kudo, row); S.kudos.unshift({ id: it._id, from: row.fromName, to: row.toName, text: row.message, at: row.postedAt }); await notify(peopleNamed(row.toName + " " + row.message, false), { kind: "mention", title: `${row.fromName} gave you kudos`, body: row.message, link: "/index.html#kudos" }); }, "Kudos posted!");
  }
  if (kind === "sug") {
    const text = g("text");
    if (!text) return;
    const row = { name: g("name"), category: g("cat"), suggestion: text, submittedAt: new Date().toISOString(), status: "New", supervisorNote: "" };
    return save(async () => { const it = await insertItem(C.sug, row); S.sug.unshift({ id: it._id, name: row.name, cat: row.category, text, at: row.submittedAt, status: "New", note: "" }); await notify(peopleNamed(text, true), { kind: "mention", title: `You were mentioned in a suggestion`, body: text, link: "/supervisor.html#suggest" }); }, "Thanks! Your suggestion was sent");
  }
  if (kind === "sug-review") {
    if (!supOk()) return;
    const s = S.sug.find((x) => x.id === f.dataset.id);
    if (!s) return;
    if (!g("by")) { setStatus("Choose your name first"); return; }
    try { localStorage.setItem("imap-chat-name", g("by")); } catch (_) {}
    const row = { status: g("status"), supervisorNote: g("note") };
    if (row.status !== s.status || !s.assigned) row.assignedTo = g("by");
    return save(async () => { await patchItemFields(C.sug, s.id, row); s.status = row.status; s.note = row.supervisorNote; if (row.assignedTo) s.assigned = row.assignedTo; if (row.supervisorNote) await notify(peopleNamed(row.supervisorNote, true), { kind: "mention", title: `${g("by")} mentioned you on a suggestion`, body: row.supervisorNote, link: "/supervisor.html#suggest" }); }, "Saved");
  }
  if (kind === "edit-person") {
    const [k, id] = (f.dataset.key || "").split("|");
    if (k === "op" ? !supOk() : !isAdmin()) return;
    const list = k === "op" ? S.ops : S.sups;
    const o = list.find((x) => x.id === id);
    if (!o || !g("name")) return;
    const row = { name: g("name"), zone: g("zone"), shift: g("shift") };
    return save(async () => { await patchItemFields(k === "op" ? C.ops : C.sup, id, row); Object.assign(o, row); editId = null; }, "Changes saved");
  }
  if (kind === "chat") {    if (!supOk()) return;
    const author = g("author"), text = g("text");
    if (!author || !text) return;
    try { localStorage.setItem("imap-chat-name", author); } catch (_) {}
    const row = { author, message: text, sentAt: new Date().toISOString() };
    return save(async () => { const it = await insertItem(C.chat, row); S.chat.push({ id: it._id, author, text, at: row.sentAt }); await notify(peopleNamed(text, true), { kind: "mention", title: `${author} mentioned you in Supervisor Chat`, body: text, link: "/supervisor.html#chat" }); }, "Sent");
  }
  if (kind === "sup") {
    if (!isAdmin() || !g("name")) return;
    const row = { name: g("name"), zone: g("zone"), shift: g("shift") };
    return save(async () => { const it = await insertItem(C.sup, row); S.sups.push({ id: it._id, ...row }); S.sups.sort((a, b) => a.name.localeCompare(b.name)); }, "Supervisor added");
  }
  if (kind === "op") {
    if (!g("name")) return;
    const row = { name: g("name"), zone: g("zone"), shift: g("shift") };
    return save(async () => { const it = await insertItem(C.ops, row); S.ops.push({ id: it._id, ...row }); }, "Operator added");
  }
  if (kind === "settings") {
    const z = splitList(g("zones")), s = splitList(g("shifts")), P = { ...S.settings.points };
    for (const k of Object.keys(P)) { const n = parseInt(g("p_" + k), 10); if (!isNaN(n) && n >= 0) P[k] = n; }
    const row = { zones: (z.length ? z : S.settings.zones).join(", "), shifts: (s.length ? s : S.settings.shifts).join(", "), pointsOom: P.oom, pointsSkill: P.skill, pointsComeback: P.comeback, pointsNomination: P.nom, pointsAttendance: P.att, pointsDaily: P.daily, pointsDqChamp: P.dqchamp, nominationDeadline: Math.min(31, Math.max(1, parseInt(g("deadline"), 10) || S.settings.deadline)) };
    return save(async () => {
      if (S.settings.id) await patchItemFields(C.set, S.settings.id, row);
      else { const it = await insertItem(C.set, row); S.settings.id = it._id; }
      S.settings.zones = splitList(row.zones); S.settings.shifts = splitList(row.shifts); S.settings.points = P; S.settings.deadline = row.nominationDeadline;
    }, "Settings saved");
  }
});

root.addEventListener("change", (e) => {
  if (e.target.dataset.role === "alert-group") { const fs = e.target.form.querySelector("[data-for=alert-picks]"); if (fs) fs.hidden = e.target.value !== "pick"; return; }
  if (e.target.dataset.role === "pwshow") { e.target.form.querySelectorAll("input[name^=pw]").forEach((i) => { i.type = e.target.checked ? "text" : "password"; }); return; }
  if (e.target.dataset.role !== "prog") return;
  const isCb = e.target.value === "cb";
  const f = e.target.form;
  f.querySelector("[data-for=std]").hidden = isCb;
  f.querySelector("[data-for=cb]").hidden = !isCb;
});
root.addEventListener("click", (e) => {
  const b = e.target.closest("[data-scene]");
  if (!b) return;
  const a = b.dataset.scene;
  if (a === "add") { if (draft.length >= 80) return; const off = (draft.length % 6) * 14; draft.push({ t: b.dataset.kind, x: 280 + off, y: 175 + off, r: 0 }); selIdx = draft.length - 1; }
  else if (a === "rotate" && selIdx >= 0) draft[selIdx].r = (draft[selIdx].r + 45) % 360;
  else if (a === "delete" && selIdx >= 0) { draft.splice(selIdx, 1); selIdx = -1; }
  else if (a === "clear") { draft = []; selIdx = -1; }
  drawScene();
});
root.addEventListener("pointerdown", (e) => {
  const svg = e.target.closest("#scene-svg");
  if (!svg) return;
  const g = e.target.closest("[data-idx]");
  e.preventDefault();
  if (!g) { selIdx = -1; drawScene(); return; }
  selIdx = Number(g.dataset.idx);
  const p = svgPt(svg, e), it = draft[selIdx];
  drag = { dx: it.x - p.x, dy: it.y - p.y, id: e.pointerId };
  try { svg.setPointerCapture(e.pointerId); } catch (_) {}
  drawScene();
});
window.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const svg = document.getElementById("scene-svg");
  if (!svg || !draft[selIdx]) return;
  const p = svgPt(svg, e), it = draft[selIdx];
  it.x = Math.max(0, Math.min(600, p.x + drag.dx));
  it.y = Math.max(0, Math.min(360, p.y + drag.dy));
  drawScene();
});
window.addEventListener("pointerup", () => { drag = null; });
window.addEventListener("pointercancel", () => { drag = null; });
root.addEventListener("keydown", (e) => {
  const ta = e.target.closest && e.target.closest(".tx-compose textarea");
  if (ta && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (ta.value.trim()) ta.form.requestSubmit(); }
});
root.addEventListener("input", (e) => {
  if (e.target.closest && e.target.closest(".tx-compose textarea")) { const t = e.target; t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 140) + "px"; }
  if (e.target.name === "text" && e.target.closest("[data-form=answer]")) ansText = e.target.value;
  if (e.target.id === "roster-q") {
    const q = low(e.target.value);
    let shown = 0;
    document.querySelectorAll(".rgroup").forEach((g) => { let n = 0; g.querySelectorAll(".rrow").forEach((r) => { const ok = !q || r.dataset.q.includes(q); r.hidden = !ok; if (ok) n++; }); g.hidden = !n; shown += n; });
    const c = document.getElementById("roster-count"); if (c) c.textContent = shown + (shown === 1 ? " person" : " people");
    const none = document.getElementById("roster-none"); if (none) none.hidden = !!shown;
  }
});
root.addEventListener("click", (e) => { const l = e.target.closest("[data-notif-id]"); if (l) { markNotifs([l.dataset.notifId]); notifOpen = false; } }, true);
window.addEventListener("hashchange"
, () => { openScript = null; tabMenu = false; notifOpen = false; if (tab() !== "messages") dmWith = ""; render(); window.scrollTo(0, 0); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && S && !busy) load(); });
const ME_KEY = "imap-me";
function cachedMe() { try { const m = JSON.parse(localStorage.getItem(ME_KEY) || "null"); return m && m.email && m.work ? m : null; } catch (_) { return null; } }
const ME0 = cachedMe();
if (ME0) { ME = ME0; AUTH = "ok"; }
render();
if (AUTH === "ok") load();
initAuth().then(() => {
  try { if (ME && ME.work) localStorage.setItem(ME_KEY, JSON.stringify({ id: ME.id, email: ME.email, name: ME.name, work: true })); else localStorage.removeItem(ME_KEY); } catch (_) {}
  if (ME0 && AUTH === "ok" && ME && ME.email === ME0.email) return;
  render();
  if (AUTH === "ok") load();
});