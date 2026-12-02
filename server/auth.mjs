import crypto from "node:crypto";

const COOKIE = "keepup_admin";
const SESSION_MS = 12 * 60 * 60 * 1000;
const MIN_PASSWORD = 12;

const password = () => process.env.ADMIN_PASSWORD || "";
export const adminEnabled = () => password().length >= MIN_PASSWORD;

const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();
// Sessions are signed with a key derived from the password, so changing it logs everyone out.
const sign = (expires) =>
  crypto.createHmac("sha256", sha(`keepup-session:${password()}`)).update(String(expires)).digest("hex");

export function checkPassword(attempt) {
  return adminEnabled() && crypto.timingSafeEqual(sha(attempt), sha(password()));
}

export function isAdmin(req) {
  if (!adminEnabled()) return false;
  const match = new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([a-f0-9]{64})(?:;|$)`).exec(req.headers.cookie || "");
  if (!match || Number(match[1]) < Date.now()) return false;
  return crypto.timingSafeEqual(Buffer.from(match[2]), Buffer.from(sign(match[1])));
}

export function setSession(req, res, on) {
  const expires = Date.now() + SESSION_MS;
  const https = req.socket.encrypted || String(req.headers["x-forwarded-proto"] || "").startsWith("https");
  res.setHeader(
    "Set-Cookie",
    `${COOKIE}=${on ? `${expires}.${sign(expires)}` : ""}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${
      on ? SESSION_MS / 1000 : 0
    }${https ? "; Secure" : ""}`
  );
}

// Small in-memory limiter: at most `max` hits per visitor per window.
const hits = new Map();
export function tooMany(req, bucket, max, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  // The last entry is the one added by the host's own proxy; earlier ones can be faked.
  const ip = String(req.headers["x-forwarded-for"] || "").split(",").pop().trim() || req.socket.remoteAddress;
  const key = `${bucket}:${ip}`;
  let entry = hits.get(key);
  if (!entry || entry.reset < now) hits.set(key, (entry = { count: 0, reset: now + windowMs }));
  return ++entry.count > max;
}
