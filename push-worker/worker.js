// IMAP Board phone alerts (Cloudflare Worker)
// Every minute it looks for new board notifications and private messages in Wix,
// and sends a phone push to everyone who turned on phone alerts.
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

/* ---------- main ---------- */
async function run(env) {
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
  return { checked: jobs.length, devices: devices.length, sent, removedDevices: gone };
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
