// IMAP Board phone alerts (Cloudflare Worker)
// Every minute it looks for new board notifications and private messages in Wix,
// and sends a phone push to everyone who turned on phone alerts.
// It also sends the Daily Question reminder (day shift 7 AM, night shift 3 PM) and crowns last month's
// Daily Question Champion on the 1st of each month.
// Once a week it saves a full backup of every board collection into the
// admin-only "Backups" collection in Wix (the last 8 weekly backups are kept).
//
// Settings it needs (Cloudflare > Worker > Settings > Variables and Secrets):
//   WIX_API_KEY        (Secret)  Wix API key with Wix Data permissions
//   WIX_SITE_ID        (Text)    4183c7e5-a043-49ad-b238-946adc2feb48
//   VAPID_PUBLIC       (Text)    public key from the setup sheet
//   VAPID_PRIVATE_JWK  (Secret)  private key from the setup sheet
//   VAPID_SUBJECT      (Text)    mailto:you@incidentclear.com
// Trigger: Settings > Triggers > Cron Triggers > "* * * * *"

const SITE = "https://icresponderboard.com";
const WINDOW_MIN = 15; // only push items newer than this, so old items never get sent

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(run(env).catch((e) => console.log("run failed", e && e.stack || e)));
  },
  async fetch(req, env) {
    if (new URL(req.url).pathname === "/run") {
      try { return Response.json(await run(env)); } catch (e) { return Response.json({ error: String(e && e.message || e) }, { status: 500 }); }
    }
    return new Response("IMAP Board push worker is running.");
  },
};

/* ---------- Wix ---------- */
async function wix(env, path, body, method = "POST") {
  const r = await fetch("https://www.wixapis.com" + path, {
    method,
    headers: { Authorization: env.WIX_API_KEY, "wix-site-id": env.WIX_SITE_ID, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error(`Wix ${path} ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r.json();
}
async function query(env, coll, filter, limit = 100) {
  const j = await wix(env, "/wix-data/v2/items/query", { dataCollectionId: coll, query: { filter, paging: { limit } } });
  return (j.dataItems || []).map((x) => ({ id: x.id, ...x.data }));
}
function markPushed(env, coll, id) {
  return wix(env, "/wix-data/v2/items/" + id, {
    dataCollectionId: coll,
    patch: { dataItemId: id, fieldModifications: [{ fieldPath: "pushed", action: "SET_FIELD", setFieldOptions: { value: true } }] },
  }, "PATCH");
}
function removeSub(env, id) {
  return wix(env, "/wix-data/v2/items/" + id + "?dataCollectionId=PushSubscriptions", null, "DELETE").catch(() => {});
}

/* ---------- daily question jobs ---------- */
const REMIND_TIMES = [{ group: "day", hour: 7 }, { group: "night", hour: 15 }]; // Eastern time
const isNight = (o) => /night/i.test(o.shift || "");
const CONTEST_START = "2026-12";  // first month with a Daily Question contest
async function queryAll(env, coll, filter) {
  const out = [];
  for (let offset = 0; offset < 50000; offset += 1000) {
    const j = await wix(env, "/wix-data/v2/items/query", { dataCollectionId: coll, query: { filter, paging: { limit: 1000, offset } } });
    const items = (j.dataItems || []).map((x) => ({ id: x.id, ...x.data }));
    out.push(...items);
    if (items.length < 1000) break;
  }
  return out;
}
async function insertMany(env, coll, rows) {
  for (let i = 0; i < rows.length; i += 500) {
    await wix(env, "/wix-data/v2/bulk/items/insert", { dataCollectionId: coll, dataItems: rows.slice(i, i + 500).map((data) => ({ data })) });
  }
}
function etNow() {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hour12: false }).formatToParts(new Date());
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) % 24 };
}
const opKeys = (o) => [o.email ? "email:" + String(o.email).trim().toLowerCase() : "", "op:" + o.id].filter(Boolean);
const monthLabel = (ym) => { const [y, m] = ym.split("-").map(Number); return new Date(Date.UTC(y, m - 1, 15)).toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" }); };

async function dailyReminder(env, et) {
  // Day shift (and anyone without a shift) at 7 AM, night shift at 3 PM, Eastern time.
  const due = REMIND_TIMES.filter((r) => et.hour >= r.hour && et.hour < 21);
  if (!due.length) return "not time";
  const out = [];
  for (const r of due) {
    const batch = `dq-${r.group}-${et.day}`;
    if ((await query(env, "Notifications", { batch: { $eq: batch } }, 1)).length) { out.push(r.group + ": already sent"); continue; }
    const [ops, answers, subs] = await Promise.all([
      queryAll(env, "Operators", {}),
      queryAll(env, "DailyQuiz", { day: { $eq: et.day } }),
      queryAll(env, "PushSubscriptions", {}),
    ]);
    const answered = new Set(answers.map((a) => a.operatorId));
    const subKeys = " " + subs.map((s) => s.keys || "").join(" ") + " ";
    const now = new Date().toISOString();
    const rows = [];
    ops.filter((o) => isNight(o) === (r.group === "night") && !answered.has(o.id)).forEach((o) => {
      const to = opKeys(o).find((k) => subKeys.includes(" " + k + " "));
      if (to) rows.push({ to, kind: "daily", batch, title: "❓ Today's Daily Question is up", body: "Answer it before midnight to earn points and keep your streak going.", link: "/index.html#daily", from: "IMAP Board", createdAt: now, read: false });
    });
    rows.push({ to: "system", kind: "marker", batch, title: "Daily Question reminder sent", body: `${rows.length} reminders`, createdAt: now, read: true, pushed: true });
    await insertMany(env, "Notifications", rows);
    out.push(`${r.group}: sent ${rows.length - 1}`);
  }
  return out.join(", ");
}

async function crownChampion(env, et) {
  const [y, m] = et.day.split("-").map(Number);
  const prev = new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
  if (prev < CONTEST_START) return "no contest yet";
  if ((await query(env, "DailyChampions", { month: { $eq: prev } }, 1)).length) return "already crowned";
  const [answers, ops] = await Promise.all([queryAll(env, "DailyQuiz", { day: { $startsWith: prev + "-" } }), queryAll(env, "Operators", {})]);
  const right = {}, tried = {};
  answers.forEach((a) => { tried[a.operatorId] = (tried[a.operatorId] || 0) + 1; if (a.correct === true) right[a.operatorId] = (right[a.operatorId] || 0) + 1; });
  const byId = new Map(ops.map((o) => [o.id, o]));
  const top = Math.max(0, ...Object.entries(right).filter(([id]) => byId.has(id)).map(([, n]) => n));
  const winners = top > 0 ? Object.keys(right).filter((id) => right[id] === top && byId.has(id)) : [];
  const now = new Date().toISOString(), label = monthLabel(prev);
  const rows = winners.length ? winners.map((id) => ({ month: prev, operatorId: id, name: byId.get(id).name || "", correct: top, answered: tried[id] || 0, createdAt: now }))
    : [{ month: prev, operatorId: "", name: "", correct: 0, answered: 0, createdAt: now }];
  await insertMany(env, "DailyChampions", rows);
  if (!winners.length) return "no winner";
  const notes = winners.map((id) => ({ to: opKeys(byId.get(id))[0], kind: "announce", batch: "dqchamp-" + prev, title: `🏆 You're the ${label} Daily Question Champion!`, body: `You got ${top} Daily Questions right, the most on the team. Your certificate is on the Daily Question tab.`, link: "/index.html#daily", from: "IMAP Board", createdAt: now, read: false }));
  await insertMany(env, "Notifications", notes);
  const names = winners.map((id) => byId.get(id).name || "an operator");
  const who = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : names[0];
  await insertMany(env, "CompanyChat", [{ fromKey: "system:board", author: "IMAP Board", message: `🏆 Congratulations to ${who}, the ${label} Daily Question Champion${names.length > 1 ? "s" : ""} with ${top} correct answers! A new contest starts today.`, sentAt: now }]);
  return "crowned " + names.join(", ");
}

/* ---------- weekly backup ---------- */
const BACKUP_EVERY_DAYS = 7, BACKUP_KEEP = 8, CHUNK = 250000;
async function wixList(env) {
  const r = await fetch("https://www.wixapis.com/wix-data/v2/collections?paging.limit=100", { headers: { Authorization: env.WIX_API_KEY, "wix-site-id": env.WIX_SITE_ID } });
  if (!r.ok) throw new Error("list collections " + r.status);
  return ((await r.json()).collections || []).map((c) => c.id).filter((id) => !id.includes("/") && id !== "Backups");
}
async function latestMarker(env) {
  const j = await wix(env, "/wix-data/v2/items/query", { dataCollectionId: "Backups", query: { filter: { coll: { $hasSome: ["_meta", "_start"] } }, sort: [{ fieldName: "backupId", order: "DESC" }], paging: { limit: 20 } } });
  return (j.dataItems || []).map((x) => x.data);
}
async function weeklyBackup(env) {
  const marks = await latestMarker(env);
  const lastDone = marks.find((m) => m.coll === "_meta"), lastStart = marks.find((m) => m.coll === "_start");
  if (lastDone && Date.now() - Date.parse(lastDone.backupId) < BACKUP_EVERY_DAYS * 86400000) return "up to date";
  if (lastStart && (!lastDone || lastStart.backupId > lastDone.backupId) && Date.now() - Date.parse(lastStart.backupId) < 30 * 60000) return "in progress";
  const backupId = new Date().toISOString();
  await insertMany(env, "Backups", [{ backupId, coll: "_start", part: 0, parts: 0, count: 0, data: "" }]);
  const colls = await wixList(env), summary = {};
  let total = 0;
  for (const c of colls) {
    const items = await queryAll(env, c, {});
    const json = JSON.stringify(items);
    const parts = Math.max(1, Math.ceil(json.length / CHUNK));
    const rows = [];
    for (let i = 0; i < parts; i++) rows.push({ backupId, coll: c, part: i + 1, parts, count: items.length, data: json.slice(i * CHUNK, (i + 1) * CHUNK) });
    for (const r of rows) await insertMany(env, "Backups", [r]);
    summary[c] = items.length; total += items.length;
  }
  await insertMany(env, "Backups", [{ backupId, coll: "_meta", part: 0, parts: 0, count: total, data: JSON.stringify(summary) }]);
  // keep only the newest backups
  const all = await queryAll(env, "Backups", { coll: { $eq: "_meta" } });
  const old = all.map((m) => m.backupId).sort().reverse().slice(BACKUP_KEEP);
  for (const id of old) {
    const items = await queryAll(env, "Backups", { backupId: { $eq: id } });
    for (let i = 0; i < items.length; i += 100) await wix(env, "/wix-data/v2/bulk/items/remove", { dataCollectionId: "Backups", dataItemIds: items.slice(i, i + 100).map((x) => x.id) });
  }
  const stale = await queryAll(env, "Backups", { coll: { $eq: "_start" }, backupId: { $ne: backupId } });
  if (stale.length) await wix(env, "/wix-data/v2/bulk/items/remove", { dataCollectionId: "Backups", dataItemIds: stale.map((x) => x.id) });
  const set = await query(env, "BoardSettings", {}, 1);
  if (set[0]) await wix(env, "/wix-data/v2/items/" + set[0].id, { dataCollectionId: "BoardSettings", patch: { dataItemId: set[0].id, fieldModifications: [
    { fieldPath: "lastBackupAt", action: "SET_FIELD", setFieldOptions: { value: backupId } },
    { fieldPath: "lastBackupItems", action: "SET_FIELD", setFieldOptions: { value: total } },
  ] } }, "PATCH").catch(() => {});
  return `backed up ${total} items from ${colls.length} collections`;
}

/* ---------- main ---------- */
async function run(env) {
  const et = etNow();
  const jobs0 = await Promise.allSettled([dailyReminder(env, et), crownChampion(env, et), weeklyBackup(env)]);
  const daily = jobs0.map((r) => r.status === "fulfilled" ? r.value : "error: " + (r.reason && r.reason.message || r.reason));
  const since = new Date(Date.now() - WINDOW_MIN * 60000).toISOString();
  const [notifs, dms, subs] = await Promise.all([
    query(env, "Notifications", { createdAt: { $gt: since } }).then((l) => l.filter((x) => x.pushed !== true)),
    query(env, "DirectMessages", { sentAt: { $gt: since } }).then((l) => l.filter((x) => x.pushed !== true)),
    query(env, "PushSubscriptions", {}, 1000),
  ]);
  const jobs = [];
  notifs.forEach((n) => jobs.push({ coll: "Notifications", id: n.id, to: n.to, msg: { title: n.title || "IMAP Board", body: n.body || "", url: SITE + (n.link || "/"), tag: "n-" + n.id } }));
  dms.forEach((m) => jobs.push({ coll: "DirectMessages", id: m.id, to: m.toKey, msg: { title: "Message from " + (m.fromName || "a coworker"), body: m.text || "", url: SITE + "/index.html#messages", tag: "dm-" + (m.convo || m.id) } }));

  // one subscription per device (endpoint)
  const byEndpoint = new Map();
  subs.forEach((s) => { if (s.endpoint && !byEndpoint.has(s.endpoint)) byEndpoint.set(s.endpoint, s); });
  const devices = [...byEndpoint.values()];

  let sent = 0, gone = 0;
  for (const job of jobs) {
    const targets = devices.filter((s) => (" " + (s.keys || "") + " ").includes(" " + job.to + " "));
    for (const s of targets) {
      const status = await sendPush(env, s, job.msg).catch(() => 0);
      if (status === 404 || status === 410) { gone++; byEndpoint.delete(s.endpoint); await removeSub(env, s.id); }
      else if (status >= 200 && status < 300) sent++;
    }
    await markPushed(env, job.coll, job.id).catch(() => {});
  }
  return { daily, checked: jobs.length, devices: devices.length, sent, removedDevices: gone };
}

/* ---------- Web Push (RFC 8291 + VAPID) ---------- */
const te = new TextEncoder();
const enc = (s) => te.encode(s);
const b64u = {
  enc: (buf) => { let s = ""; new Uint8Array(buf).forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); },
  dec: (str) => { let s = str.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); },
};
function concat(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0; parts.forEach((p) => { out.set(p, o); o += p.length; });
  return out;
}
async function hkdf(salt, ikm, info, len) {
  const key = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, key, len * 8));
}
async function encryptPayload(sub, text) {
  const uaPub = b64u.dec(sub.p256dh), authSecret = b64u.dec(sub.auth);
  const as = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, as.privateKey, 256));
  const ikm = await hkdf(authSecret, shared, concat(enc("WebPush: info\0"), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, ikm, enc("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, key, concat(enc(text), new Uint8Array([2]))));
  const header = new Uint8Array(21 + asPub.length);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, 4096);
  header[20] = asPub.length;
  header.set(asPub, 21);
  return concat(header, ct);
}
let signingKey = null;
async function vapidHeader(env, endpoint) {
  if (!signingKey) signingKey = await crypto.subtle.importKey("jwk", JSON.parse(env.VAPID_PRIVATE_JWK), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const head = b64u.enc(enc(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = b64u.enc(enc(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: env.VAPID_SUBJECT })));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, signingKey, enc(head + "." + claims));
  return `vapid t=${head}.${claims}.${b64u.enc(sig)}, k=${env.VAPID_PUBLIC}`;
}
async function sendPush(env, sub, msg) {
  const payload = JSON.stringify({ ...msg, body: String(msg.body || "").slice(0, 180) });
  const body = await encryptPayload(sub, payload);
  const r = await fetch(sub.endpoint, {
    method: "POST",
    headers: {
      Authorization: await vapidHeader(env, sub.endpoint),
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      TTL: "86400",
      Urgency: "high",
    },
    body,
  });
  return r.status;
}
