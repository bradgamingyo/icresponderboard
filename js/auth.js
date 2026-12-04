// Work-email sign-in for the IMAP Recognition Board (Wix login page, OAuth + PKCE).
import { WIX_CLIENT_ID } from "/js/wix/config.js";
import { accessToken, loadTokens, setTokens, clearTokens, mintTokens } from "/js/wix/client.js";

const API = "https://www.wixapis.com";
export const WORK_DOMAIN = "incidentclear.com";
const CALLBACK = location.origin + "/auth.html";
const KEY = "imap-login";

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const rand = (n) => b64u(crypto.getRandomValues(new Uint8Array(n)));

async function api(path, opt = {}) {
  const res = await fetch(API + path, {
    method: opt.method || "GET",
    headers: { "Content-Type": "application/json", Authorization: await accessToken() },
    body: opt.body ? JSON.stringify(opt.body) : undefined
  });
  if (!res.ok) throw new Error("request failed (" + res.status + ")");
  return res.json();
}

export async function startLogin() {
  const verifier = rand(48);
  const challenge = b64u(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  const state = rand(24);
  localStorage.setItem(KEY, JSON.stringify({ verifier, state, back: location.pathname + location.hash }));
  const r = await api("/_api/redirects-api/v1/redirect-session", {
    method: "POST",
    body: { auth: { authRequest: { redirectUri: CALLBACK, clientId: WIX_CLIENT_ID, codeChallenge: challenge, codeChallengeMethod: "S256", responseMode: "fragment", responseType: "code", scope: "offline_access", state } } }
  });
  location.href = r.redirectSession.fullUrl;
}

export async function finishLogin() {
  const p = new URLSearchParams(location.hash.slice(1) || location.search.slice(1));
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (_) {}
  localStorage.removeItem(KEY);
  const back = saved.back && saved.back.startsWith("/") && !saved.back.startsWith("//") ? saved.back : "/index.html";
  if (p.get("error")) throw new Error(p.get("error_description") || p.get("error"));
  const code = p.get("code");
  if (!code || !saved.state || p.get("state") !== saved.state) throw new Error("This sign-in link expired. Please try again.");
  const t = await mintTokens({ grantType: "authorization_code", redirectUri: CALLBACK, code, codeVerifier: saved.verifier }, "member");
  setTokens(t);
  location.replace(back);
}

export async function currentUser() {
  const t = loadTokens();
  if (!t || t.role !== "member" || !t.refreshToken) return null;
  try {
    const r = await api("/members/v1/members/my?fieldsets=FULL");
    const m = r.member || {};
    const email = String(m.loginEmail || "").trim().toLowerCase();
    if (!email) return null;
    const c = m.contact || {};
    const name = [c.firstName, c.lastName].filter(Boolean).join(" ") || (m.profile && m.profile.nickname) || email;
    return { id: m.id, email, name, work: email.endsWith("@" + WORK_DOMAIN) };
  } catch (_) {
    return null;
  }
}

export async function signOut() {
  let url = location.origin + "/index.html";
  try {
    const r = await api("/_api/redirects-api/v1/redirect-session", {
      method: "POST",
      body: { logout: { clientId: WIX_CLIENT_ID }, callbacks: { postFlowUrl: location.origin + "/index.html" } }
    });
    if (r.redirectSession && r.redirectSession.fullUrl) url = r.redirectSession.fullUrl;
  } catch (_) {}
  clearTokens();
  location.href = url;
}

// ---- Branded in-site sign-in (custom login flow) ----
function authErrMsg(path, status, text) {
  const t = String(text || "").toLowerCase();
  if (t.includes("captcha")) return "The security check didn't go through. Please try again.";
  if (path.includes("/register") && (t.includes("exist") || t.includes("already") || status === 409)) return "There's already an account with that email. Sign in instead, or reset your password.";
  if (path.includes("/register") && t.includes("password")) return "Choose a stronger password (at least 6 characters).";
  if (path.includes("/login")) return t.includes("block") ? "This account is blocked. Contact the program lead." : "That email and password don't match. Try again, or reset your password.";
  if (path.includes("/verify")) return "That code didn't work. Check the email and try again.";
  if (path.includes("/recovery")) return "Couldn't send the reset email. Check the address and try again.";
  let detail = "";
  try { const j = JSON.parse(text); detail = (j.details && j.details.applicationError && j.details.applicationError.description) || j.message || ""; } catch (_) {}
  return "Something went wrong (" + status + (detail ? ": " + detail : "") + "). Please try again.";
}
// Wix reCAPTCHA (visible checkbox, enterprise) — Wix's own site key, per Wix headless docs.
const CAPTCHA_KEY = "6Ld0J8IcAAAAANyrnxzrRlX1xrrdXsOmsepUYosy";
let capLoad = null;
function loadCaptcha() {
  if (capLoad) return capLoad;
  capLoad = new Promise((resolve, reject) => {
    const sc = document.createElement("script");
    sc.src = "https://www.google.com/recaptcha/enterprise.js?render=explicit";
    sc.async = true;
    sc.onerror = () => { capLoad = null; reject(new Error("Couldn't load the security check. Check your connection and try again.")); };
    sc.onload = () => {
      const g = window.grecaptcha && window.grecaptcha.enterprise;
      if (!g) { capLoad = null; reject(new Error("The security check isn't available right now.")); return; }
      g.ready(() => resolve(g));
    };
    document.head.appendChild(sc);
  });
  return capLoad;
}
export function preloadCaptcha() { loadCaptcha().catch(() => {}); }
export function mountCaptchas() {
  const boxes = [...document.querySelectorAll(".cap-box:not([data-wid])")];
  if (!boxes.length) return;
  loadCaptcha().then((g) => {
    boxes.forEach((el) => { if (!el.isConnected || el.dataset.wid) return; el.dataset.wid = String(g.render(el, { sitekey: CAPTCHA_KEY })); });
  }).catch(() => {});
}
export function takeCaptcha(form) {
  const el = form && form.querySelector(".cap-box[data-wid]");
  const g = window.grecaptcha && window.grecaptcha.enterprise;
  if (!el || !g) return "";
  try { return g.getResponse(Number(el.dataset.wid)) || ""; } catch (_) { return ""; }
}
const capTokens = (t) => (t ? [{ Recaptcha: t }] : undefined);// Sign-in / sign-up calls always run as a brand-new anonymous visitor, never as whoever is signed in on this device.
let freshVisitor = null;
async function visitorToken() {
  if (freshVisitor && freshVisitor.expiresAt - 60000 > Date.now()) return freshVisitor.accessToken;
  freshVisitor = await mintTokens({ grantType: "anonymous" }, "visitor");
  return freshVisitor.accessToken;
}
export async function adminCreateAccount(email, password, firstName, lastName, cap) {
  const d = await call("/_api/iam/authentication/v2/register", { loginId: { email }, password, profile: { firstName, lastName }, captcha_tokens: capTokens(cap) });
  freshVisitor = null;
  return { state: d.state || "" };
}async function call(path, body) {
  const res = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: await visitorToken() },
    body: JSON.stringify(body)
  });
  const text = await res.text();
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch (_) {}
  if (!res.ok) throw new Error(authErrMsg(path, res.status, text));
  return data;
}
async function finishWithSession(sessionToken) {
  const verifier = rand(48);
  const challenge = b64u(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  const state = rand(24);
  localStorage.setItem(KEY, JSON.stringify({ verifier, state, back: location.pathname + location.hash }));
  const r = await call("/_api/redirects-api/v1/redirect-session", {
    auth: { authRequest: { redirectUri: CALLBACK, clientId: WIX_CLIENT_ID, codeChallenge: challenge, codeChallengeMethod: "S256", responseMode: "fragment", responseType: "code", scope: "offline_access", state, sessionToken } }
  });
  location.href = r.redirectSession.fullUrl;
}
async function handleState(d) {
  if (d.state === "SUCCESS" && d.sessionToken) { await finishWithSession(d.sessionToken); return { state: "REDIRECT" }; }
  return { state: d.state || "", stateToken: d.stateToken || "" };
}
export async function signInWithPassword(email, password, cap) {
  return handleState(await call("/_api/iam/authentication/v2/login", { loginId: { email }, password, captcha_tokens: capTokens(cap) }));
}
export async function registerMember(email, password, firstName, lastName, cap) {
  return handleState(await call("/_api/iam/authentication/v2/register", { loginId: { email }, password, profile: { firstName, lastName }, captcha_tokens: capTokens(cap) }));
}
export async function verifyCode(code, stateToken) {
  return handleState(await call("/_api/iam/verification/v1/auth/verify", { code, stateToken }));
}
export async function sendReset(email) {
  await call("/_api/iam/recovery/v1/send-email", { email, redirect: { url: location.origin + "/index.html", clientId: WIX_CLIENT_ID } });
}