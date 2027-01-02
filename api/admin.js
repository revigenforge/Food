// Owner dashboard API (password in the ADMIN_PASSWORD environment variable).
// GET  /api/admin  → latest orders
// GET  /api/admin?summary=1 → last ~2 months of orders, reduced to what the sales summary needs
// GET  /api/admin?calendarTest=1 → add a test event to Google Calendar, or explain what's wrong
// POST /api/admin { action: "calendarKey", key, calendarId } → save an uploaded key file, then test it
// POST /api/admin { action: "login", password } → { pass } (a 30-day login pass, used instead of the password)
// POST /api/admin { action: "logoutAll" } → logs out every device, returns a new pass for this one
// POST /api/admin  → { id, status?, paymentStatus? (unpaid/submitted/paid/refunded), ownerNote?, finalTotal? } update an order
const { STATUSES, HttpError, getOrder, saveOrder, listOrders, ordersSince, isAdmin, checkPassword, makePass, logoutAllDevices, loginBlocked, loginFailed, send, handle } = require("./_lib/store");
const calendar = require("./_lib/calendar");

// Orders are added to Zeen's Google Calendar when placed (api/orders.js); this catches any
// that were missed (e.g. calendar set up later) when confirmed, and removes cancelled ones.
// A calendar problem never blocks the status change itself.
async function syncCalendar(order, req) {
  if (!(await calendar.configured())) return null;
  try {
    if (order.status === "cancelled" && order.calendarEventId) {
      await calendar.removeEvent(order.calendarEventId);
      order.calendarEventId = null;
      return "removed";
    }
    if (["confirmed", "baking", "ready"].includes(order.status) && !order.calendarEventId) {
      const host = req.headers["x-forwarded-host"] || req.headers.host;
      order.calendarEventId = await calendar.addOrder(order, host ? `https://${host}` : "");
      return order.calendarEventId ? "added" : null;
    }
  } catch (e) {
    console.error(e);
    return "failed";
  }
  return null;
}

module.exports = (req, res) => handle(res, async () => {
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim().slice(0, 60) || "unknown";
  const body = req.method === "POST" ? (typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {}) : {};
  if (req.method === "POST" && body.action === "login") {
    if (!process.env.ADMIN_PASSWORD) throw new HttpError(401, "Set ADMIN_PASSWORD in Vercel first.");
    if (await loginBlocked(ip)) throw new HttpError(429, "Too many attempts. Try again in 15 minutes.");
    if (!checkPassword(body.password)) {
      await loginFailed(ip);
      throw new HttpError(401, "Wrong password.");
    }
    return send(res, 200, { pass: await makePass() });
  }
  if (!(await isAdmin(req))) throw new HttpError(401, "Please log in again.");
  if (req.method === "POST" && body.action === "logoutAll") return send(res, 200, { pass: await logoutAllDevices() });
  if (req.method === "GET" && req.query && req.query.calendarTest) return send(res, 200, await calendar.test());
  if (req.method === "GET" && req.query && req.query.summary) {
    // Sales summary: the last ~2 months of orders, only what the numbers need (no customer details).
    const since = Date.now() - 64 * 24 * 60 * 60 * 1000;
    const sales = (await ordersSince(since)).map((o) => ({
      at: o.createdAt,
      status: o.status,
      paid: (o.payment || {}).status || "unpaid",
      total: o.finalTotal != null ? o.finalTotal : o.total,
      city: o.city,
      items: (o.items || []).filter((i) => !/^Add-on:/.test(i.name)).map((i) => ({ name: i.name, qty: i.qty, price: i.price }))
    }));
    return send(res, 200, { sales });
  }
  if (req.method === "GET") return send(res, 200, { orders: await listOrders(), calendarSync: await calendar.configured() });
  if (req.method === "POST") {
    const b = body;
    if (b.action === "calendarKey") {
      const saved = await calendar.saveUpload(String(b.key || "").slice(0, 20000), b.calendarId);
      return send(res, 200, saved.ok ? await calendar.test() : saved);
    }
    const order = await getOrder(String(b.id || ""));
    if (!order) throw new HttpError(404, "Order not found.");
    const now = Date.now();
    if (b.status && b.status !== order.status) {
      if (!STATUSES.includes(b.status)) throw new HttpError(400, "Unknown status.");
      order.status = b.status;
      order.history.push({ status: b.status, at: now });
    }
    if (["unpaid", "submitted", "paid", "refunded"].includes(b.paymentStatus)) {
      const payment = order.payment || { status: "unpaid", ref: "" };
      order.payment = { ...payment, status: b.paymentStatus, ...(b.paymentStatus === "paid" ? { paidAt: now } : {}), ...(b.paymentStatus === "refunded" ? { refundedAt: now } : {}) };
    }
    if (typeof b.ownerNote === "string") order.ownerNote = b.ownerNote.trim().slice(0, 500);
    if (b.finalTotal !== undefined) order.finalTotal = b.finalTotal === null || b.finalTotal === "" ? null : Math.max(0, Math.round(+b.finalTotal) || 0);
    const calendarResult = b.status ? await syncCalendar(order, req) : null;
    order.updatedAt = now;
    await saveOrder(order, false);
    return send(res, 200, { order, calendar: calendarResult, calendarSync: await calendar.configured() });
  }
  res.setHeader("Allow", "GET, POST");
  send(res, 405, { error: "Method not allowed" });
});
