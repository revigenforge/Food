// Order storage on Upstash Redis (added from the Vercel Marketplace), via its REST API.
const crypto = require("crypto");

const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const STATUSES = ["placed", "confirmed", "baking", "ready", "completed", "cancelled"];

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

async function redis(commands) {
  if (!REDIS_URL || !REDIS_TOKEN) throw new HttpError(503, "Order tracking isn't set up yet (database missing).");
  // A slow database never hangs a request: give up after 8 s (the checkout then falls back to WhatsApp).
  const res = await fetch(`${REDIS_URL}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error(`Database error ${res.status}`);
  return (await res.json()).map((r) => {
    if (r.error) throw new Error(r.error);
    return r.result;
  });
}

// 8 characters from an alphabet without look-alikes (0/O, 1/I/L): hard to guess, easy to read out.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
function newId() {
  const bytes = crypto.randomBytes(8);
  return "SY-" + Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

async function getOrder(id) {
  if (!/^SY-[A-Z0-9]{8}$/.test(id || "")) return null;
  const [raw] = await redis([["GET", `order:${id}`]]);
  return raw ? JSON.parse(raw) : null;
}

async function saveOrder(order, isNew) {
  const cmds = [["SET", `order:${order.id}`, JSON.stringify(order)]];
  if (isNew) cmds.push(["ZADD", "orders", String(order.createdAt), order.id]);
  await redis(cmds);
}

// Orders placed since a time (ms), oldest first, fetched in batches (for the sales summary).
async function ordersSince(since) {
  const [ids] = await redis([["ZRANGEBYSCORE", "orders", String(since), "+inf"]]);
  const out = [];
  for (let i = 0; i < (ids || []).length; i += 200) {
    const [raws] = await redis([["MGET", ...ids.slice(i, i + 200).map((id) => `order:${id}`)]]);
    raws.filter(Boolean).forEach((r) => out.push(JSON.parse(r)));
  }
  return out;
}

async function listOrders(limit = 200) {
  const [ids] = await redis([["ZRANGE", "orders", "0", String(limit - 1), "REV"]]);
  if (!ids || !ids.length) return [];
  const [raws] = await redis([["MGET", ...ids.map((id) => `order:${id}`)]]);
  return raws.filter(Boolean).map((r) => JSON.parse(r));
}

// Simple fixed-window rate limit; returns false when the caller is over the limit.
async function allow(key, max, windowSec) {
  const bucket = `rl:${key}:${Math.floor(Date.now() / 1000 / windowSec)}`;
  const [count] = await redis([["INCR", bucket], ["EXPIRE", bucket, String(windowSec)]]);
  return count <= max;
}

/* ---------- Owner login ----------
   The password is only sent once, to log in. The device then keeps a signed 30-day login pass
   instead of the password. A pass stops working when: it expires, the password changes in
   Vercel, or "Log out all devices" is used (that bumps admin:epoch). */
const PASS_DAYS = 30;
// Spaces or a line break around the password (easy to add by mistake in Vercel) don't count.
const adminPassword = () => (process.env.ADMIN_PASSWORD || "").trim();
const same = (a, b) => crypto.timingSafeEqual(crypto.createHash("sha256").update(String(a)).digest(), crypto.createHash("sha256").update(String(b)).digest());
const checkPassword = (given) => !!adminPassword() && !!String(given || "").trim() && same(adminPassword(), String(given).trim());
const sign = (data) => crypto.createHmac("sha256", crypto.createHash("sha256").update("sy-admin:" + adminPassword()).digest()).update(data).digest("base64url");
async function adminEpoch() {
  const [v] = await redis([["GET", "admin:epoch"]]);
  return +v || 0;
}
async function makePass() {
  const data = `${Date.now() + PASS_DAYS * 86400000}.${await adminEpoch()}`;
  return `${data}.${sign(data)}`;
}
async function isAdmin(req) {
  const given = (req.headers.authorization || "").replace(/^Bearer\s+/i, "").trim();
  const m = /^(\d+)\.(\d+)\.([\w-]+)$/.exec(given);
  if (!adminPassword() || !m) return false;
  if (!same(sign(`${m[1]}.${m[2]}`), m[3]) || +m[1] < Date.now()) return false;
  return +m[2] === (await adminEpoch());
}
async function logoutAllDevices() {
  await redis([["INCR", "admin:epoch"]]);
  return makePass();
}
// Checked BEFORE the password is tried, so a locked-out guesser learns nothing, even with the right password.
async function loginBlocked(ip) {
  const w = Math.floor(Date.now() / 1000 / 900);
  const [mine, all] = await redis([["GET", `lf:${ip}:${w}`], ["GET", `lf:all:${w}`]]);
  return (+mine || 0) >= 10 || (+all || 0) >= 100;
}
async function loginFailed(ip) {
  const w = Math.floor(Date.now() / 1000 / 900);
  await redis([["INCR", `lf:${ip}:${w}`], ["EXPIRE", `lf:${ip}:${w}`, "900"], ["INCR", `lf:all:${w}`], ["EXPIRE", `lf:all:${w}`, "900"]]);
}

function send(res, status, body) {
  res.setHeader("Cache-Control", "no-store");
  res.status(status).json(body);
}

async function handle(res, fn) {
  try {
    await fn();
  } catch (e) {
    console.error(e);
    send(res, e.status || 500, { error: e.status ? e.message : "Something went wrong. Please try again." });
  }
}

module.exports = { STATUSES, HttpError, redis, newId, getOrder, saveOrder, listOrders, ordersSince, allow, isAdmin, checkPassword, makePass, logoutAllDevices, loginBlocked, loginFailed, send, handle };
