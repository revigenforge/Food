// GET /api/health → 200 { ok: true } when the site's server and the order database both work,
// 503 when orders can't be saved. Used by the uptime check (.github/workflows/uptime.yml).
// Shows nothing private, and never touches orders.
const { redis, send, handle } = require("./_lib/store");

module.exports = (req, res) => handle(res, async () => {
  const started = Date.now();
  let db = "ok";
  try {
    await redis([["GET", "health:ping"]]);
  } catch (e) {
    console.error("Health check: database", e);
    db = "down";
  }
  send(res, db === "ok" ? 200 : 503, { ok: db === "ok", db, ms: Date.now() - started });
});
