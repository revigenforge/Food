// Works out an order's prices on the server from the menu in js/config.js, so a changed
// price in the customer's browser can't change what the order says it costs.
// Mirrors the price rules in js/app.js (priceFor, add-ons, delivery slabs, free delivery).
globalThis.window = globalThis.window || {};
try {
  require("../../js/config.js");
} catch (e) {
  // Never stop orders over this: without the menu, orders are kept and marked "check the total".
  console.error("Menu (js/config.js) couldn't be loaded for price checks", e);
}
const S = globalThis.window.SITE || null;
const { HttpError } = require("./store");

const D = (S && S.delivery) || {};
const FREE_ABOVE = (S && S.offers && S.offers.freeDeliveryAbove) || 0;
const ADDONS = (S && S.giftAddons) || [];

const pickList = (g, pick) => (g.multi ? (Array.isArray(pick) ? pick : [pick]) : [pick]);
const hasPremium = (item, picks) => item.options.some((g, gi) => gi > 0 && pickList(g, picks[gi]).some((ci) => (g.choices[ci] || {}).premium));
function priceFor(item, picks) {
  return item.options.reduce((sum, g, gi) => {
    if (gi === 0) {
      const c = g.choices[picks[0]];
      return sum + (c.premiumPrice && hasPremium(item, picks) ? c.premiumPrice : c.price);
    }
    return sum + pickList(g, picks[gi]).reduce((a, ci) => a + ((g.choices[ci] || {}).add || 0), 0);
  }, 0);
}

const unavailable = () => new HttpError(400, "Something in your box has changed on our menu. Please refresh the page and try again.");

// One cart line from the browser: { id, picks, qty, addons: [{ id, qty, text }] }.
function priceLine(l, city) {
  const item = S.items.find((i) => i.id === (l && l.id));
  if (!item || (item.cities && !item.cities.includes(city))) throw unavailable();
  const picks = Array.isArray(l.picks) ? l.picks : [];
  if (picks.length !== item.options.length) throw unavailable();
  item.options.forEach((g, gi) => {
    const list = pickList(g, picks[gi]);
    const limit = gi > 0 && g.multi ? item.options[0].choices[picks[0]] && (item.options[0].choices[picks[0]].flavours || g.choices.length) : 1;
    const ok = list.length >= 1 && list.length <= limit && new Set(list).size === list.length && list.every((ci) => Number.isInteger(ci) && ci >= 0 && ci < g.choices.length);
    if (!ok) throw unavailable();
  });
  const qty = Math.max(1, Math.min(99, Math.round(+l.qty) || 1));
  const options = item.options.map((g, gi) => pickList(g, picks[gi]).map((ci) => g.choices[ci].label).join(" + ")).join(", ");
  const lines = [{ name: item.name, options, qty, price: priceFor(item, picks) * qty }];
  (Array.isArray(l.addons) ? l.addons : []).slice(0, 10).forEach((x) => {
    const a = ADDONS.find((y) => y.id === (x && x.id));
    if (!a || (item.noAddons || []).includes(a.id)) throw unavailable();
    const n = Math.max(1, Math.min(a.maxQty || 1, Math.round(+x.qty) || 1));
    const text = a.text ? String(x.text || "").trim().slice(0, a.text.max || 40) : "";
    lines.push({ name: `Add-on: ${a.name}`, options: text ? `“${text}”` : "", qty: n, price: a.price * n });
  });
  return lines;
}

// The whole order. `delivery` from the browser only supplies the distance and the VIP choice;
// the charge itself comes from the menu's delivery slabs.
function priceOrder(body) {
  if (!S) return null;
  const city = String(body.city || "");
  if (!S.cities.includes(city)) throw unavailable();
  const lines = Array.isArray(body.lines) ? body.lines.slice(0, 30) : [];
  if (!lines.length) throw new HttpError(400, "Your box is empty.");
  const items = lines.flatMap((l) => priceLine(l, city));
  const subtotal = items.reduce((n, i) => n + i.price, 0);
  const mode = S.modes[body.mode] ? body.mode : "pickup";
  let delivery = null;
  if (S.modes[mode].needsAddress) {
    const d = body.delivery || {};
    const km = Number.isFinite(+d.km) && +d.km > 0 ? Math.round(+d.km * 10) / 10 : 0;
    if (d.vip && D.vip) delivery = { km, charge: D.vip.price, outside: false, vip: true, free: false };
    else if (!km) delivery = { km: 0, charge: null, outside: false, vip: false, free: false };
    else {
      const outside = !!(D.maxKm && km > D.maxKm);
      const billed = Math.max(1, Math.ceil(km));
      const charge = outside ? null : D.slabs[Math.min(billed, D.slabs.length) - 1];
      const free = !outside && FREE_ABOVE > 0 && subtotal >= FREE_ABOVE;
      delivery = { km, charge: free ? 0 : charge, outside, vip: false, free };
    }
  }
  return { items, subtotal, delivery, total: subtotal + ((delivery && delivery.charge) || 0), mode };
}

module.exports = { priceOrder };
