(function () {
  "use strict";

  const S = window.SITE;
  // A typo in one menu item (say, a missing price) hides that item instead of breaking the whole menu.
  S.items = (S.items || []).filter((it) => {
    const ok = it && it.id && it.name && Array.isArray(it.options) && it.options.length &&
      it.options.every((g) => g && Array.isArray(g.choices) && g.choices.length && g.choices.every((c) => c && c.label)) &&
      it.options[0].choices.every((c) => Number.isFinite(c.price));
    if (!ok) console.error("Menu item skipped (check js/config.js):", it && it.id);
    return ok;
  });
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Icons (Lucide-style, stroke) ---------- */
  const PATHS = {
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C9.5 3 12 8 12 8s2.5-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    cart: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    filter: '<path d="M3 6h18"/><path d="M7 12h10"/><path d="M10 18h4"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    spark: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01Z"/>',
    whatsapp: '<path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    locate: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>',
    upi: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M7 15h3"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'
  };
  const icon = (name, cls = "icon") =>
    `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || ""}</svg>`;

  /* ---------- Helpers ---------- */
  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem("sy_" + key);
        return v == null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem("sy_" + key, JSON.stringify(value)); } catch (e) { /* ignore */ }
    }
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rupee = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const igUrl = `https://instagram.com/${S.instagram}`;
  const igDm = `https://ig.me/m/${S.instagram}`;

  function toast(msg) {
    $$(".toast").forEach((t) => t.remove());
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }

  function hydrateIcons(root = document) {
    $$("[data-icon]", root).forEach((el) => {
      el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon, el.dataset.iconClass || "icon"));
      el.removeAttribute("data-icon");
    });
  }

  /* ---------- Order state ---------- */
  const state = {
    mode: store.get("mode", null),
    city: store.get("city", S.cities[0]),
    cart: store.get("cart", [])
  };
  if (!S.cities.includes(state.city)) state.city = S.cities[0];
  // Drop saved cart lines that no longer match the menu: removed items, items not sold in this
  // city, or options (sizes / flavours / add-ons) that have changed since the cart was saved.
  function validLine(l) {
    const item = S.items.find((i) => i.id === l.id);
    if (!item || (item.cities && !item.cities.includes(state.city))) return false;
    if (!Array.isArray(l.picks) || l.picks.length !== item.options.length || !(l.qty >= 1)) return false;
    const ok = item.options.every((g, gi) => {
      const p = l.picks[gi];
      const list = g.multi ? (Array.isArray(p) ? p : [p]) : [p];
      return list.length > 0 && list.every((ci) => Number.isInteger(ci) && ci >= 0 && ci < g.choices.length);
    });
    // Add-ons that are no longer offered (like the old ₹25 gift note) are dropped; the item stays.
    l.addons = (l.addons || []).filter((a) => a && a.qty >= 1 && (S.giftAddons || []).some((x) => x.id === a.id && !(item.noAddons || []).includes(x.id)));
    return ok;
  }
  state.cart = (Array.isArray(state.cart) ? state.cart : []).filter((l) => l && validLine(l));
  if (state.mode && !S.modes[state.mode]) state.mode = null;

  const saveCart = () => { store.set("cart", state.cart); renderCartCount(); };
  const findItem = (id) => S.items.find((i) => i.id === id);
  // Egg / eggless mark (item.diet), like the food marks on Indian packaging.
  const DIET = { egg: "Contains egg", veg: "Eggless (vegetarian)" };
  const dietMark = (item) => (DIET[item.diet] ? `<span class="diet diet--${item.diet}" role="img" aria-label="${DIET[item.diet]}" title="${DIET[item.diet]}"></span>` : "");
  const PLACEHOLDER_IMG = "assets/img/placeholder.jpg";
  const imagesOf = (item) => (item.images && item.images.length ? item.images : item.image ? [item.image] : [PLACEHOLDER_IMG]);
  const imageOf = (item) => imagesOf(item)[0];
  // Keeps the dessert in frame when a photo is cropped (S.photoFocus).
  const focus = (src) => (S.photoFocus && S.photoFocus[src] ? ` style="object-position:${esc(S.photoFocus[src])}"` : "");
  // Swipeable photos (scroll-snap) with dots, plus arrows for mouse users.
  function galleryHtml(item, cls, attrs = "") {
    const imgs = imagesOf(item);
    if (imgs.length < 2) return `<img class="${cls}" src="${esc(imgs[0])}"${focus(imgs[0])} alt="${esc(item.name)}" loading="lazy" ${attrs}>`;
    return `
      <div class="swipe" data-swipe>
        <div class="swipe__track">${imgs.map((src, i) => `<img class="${cls}" src="${esc(src)}"${focus(src)} alt="${esc(item.name)} photo ${i + 1}" loading="lazy" ${attrs}>`).join("")}</div>
        <button type="button" class="swipe__arrow swipe__arrow--prev" data-swipe-go="-1" aria-label="Previous photo">${icon("left")}</button>
        <button type="button" class="swipe__arrow swipe__arrow--next" data-swipe-go="1" aria-label="Next photo">${icon("right")}</button>
        <div class="swipe__dots">${imgs.map((_, i) => `<span class="${i ? "" : "on"}"></span>`).join("")}</div>
      </div>`;
  }
  document.addEventListener("scroll", (e) => {
    const track = e.target.classList && e.target.classList.contains("swipe__track") ? e.target : null;
    if (!track) return;
    const i = Math.round(track.scrollLeft / track.clientWidth);
    $$(".swipe__dots span", track.parentNode).forEach((d, j) => d.classList.toggle("on", i === j));
  }, true);
  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-swipe-go]");
    if (!go) return;
    e.stopPropagation();
    const track = $(".swipe__track", go.closest("[data-swipe]"));
    const n = track.children.length;
    const i = (Math.round(track.scrollLeft / track.clientWidth) + +go.dataset.swipeGo + n) % n;
    track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
  }, true);
  const inCity = (x, city = state.city) => !x.cities || x.cities.includes(city);

  // Multi-select groups (e.g. "mix up to 3 flavours"): the limit comes from the chosen size.
  const multiLimit = (item, picks) => item.options[0].choices[picks[0]].flavours || item.options[0].choices.length;
  const pickList = (g, pick) => (g.multi ? (Array.isArray(pick) ? pick : [pick || 0]) : [pick || 0]);

  function priceRange(item) {
    const base = item.options[0].choices.map((c) => c.price);
    const top = Math.max(...item.options[0].choices.map((c) => c.premiumPrice || c.price));
    const maxPick = Math.max(...item.options[0].choices.map((c) => c.flavours || 1));
    const extra = item.options.slice(1).reduce((sum, g) => {
      const adds = g.choices.map((c) => c.add || 0).sort((a, b) => b - a);
      return sum + (g.multi ? adds.slice(0, maxPick).reduce((a, b) => a + Math.max(0, b), 0) : Math.max(0, adds[0]));
    }, 0);
    return [Math.min(...base), Math.max(Math.max(...base) + extra, top)];
  }
  // A "premium" flavour (e.g. Nutella) anywhere in the mix moves the size to its premium price.
  const hasPremium = (item, picks) => item.options.some((g, gi) => gi > 0 && pickList(g, picks[gi]).some((ci) => (g.choices[ci] || {}).premium));
  function priceFor(item, picks) {
    return item.options.reduce((sum, g, gi) => {
      if (gi === 0) {
        const c = g.choices[picks[0]] || g.choices[0];
        return sum + (c.premiumPrice && hasPremium(item, picks) ? c.premiumPrice : c.price);
      }
      return sum + pickList(g, picks[gi]).reduce((a, ci) => a + ((g.choices[ci] || {}).add || 0), 0);
    }, 0);
  }
  const optionCount = (item) => item.options.reduce((n, g) => (g.multi ? n : n * g.choices.length), 1);
  const cartQty = () => state.cart.reduce((n, l) => n + l.qty, 0);
  const cartTotal = () => state.cart.reduce((n, l) => {
    const item = findItem(l.id);
    return item ? n + priceFor(item, l.picks) * l.qty : n;
  }, 0);
  const qtyOfItem = (id) => state.cart.filter((l) => l.id === id).reduce((n, l) => n + l.qty, 0);

  /* ---------- Add-ons (chosen per product, in the product popup) ---------- */
  const ADDONS = S.giftAddons || [];
  // A line's add-ons: [{ id, qty, text }] → full details with totals.
  const lineAddons = (line) => (line.addons || []).map((x) => {
    const a = ADDONS.find((y) => y.id === x.id);
    return a ? { ...a, qty: x.qty, message: (x.text || "").trim(), total: a.price * x.qty } : null;
  }).filter(Boolean);
  const addonsTotal = () => state.cart.reduce((n, l) => n + lineAddons(l).reduce((m, a) => m + a.total, 0), 0);
  const allAddons = () => state.cart.flatMap(lineAddons);

  // Marketing events (js/tracking.js): a no-op on pages without it, like the owner dashboard.
  const track = (name, data) => { if (window.syTrack) window.syTrack(name, data); };
  const trackLine = (l) => {
    const { item, opts } = lineText(l);
    return { id: item.id, name: item.name, variant: opts, price: priceFor(item, l.picks), quantity: l.qty };
  };
  const trackCart = () => ({ value: cartTotal() + addonsTotal(), items: state.cart.map(trackLine) });

  function addToCart(id, picks, qty, addons = []) {
    const key = id + ":" + JSON.stringify(picks) + (addons.length ? ":" + JSON.stringify(addons) : "");
    const line = state.cart.find((l) => l.key === key);
    if (line) line.qty += qty;
    else state.cart.push({ key, id, picks, qty, addons });
    saveCart();
    renderCards();
  }

  /* ---------- Shared footer ---------- */
  function renderFooter() {
    const el = $("footer[data-footer]");
    if (!el) return;
    const contact = [
      `<a href="${igDm}" target="_blank" rel="noopener">${icon("instagram")} DM @${esc(S.instagram)}</a>`,
      S.facebook ? `<a href="${esc(S.facebook)}" target="_blank" rel="noopener">${icon("facebook")} Facebook</a>` : "",
      S.whatsapp ? `<a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">${icon("whatsapp")} WhatsApp</a>` : "",
      S.phone ? `<a href="tel:${esc(S.phone.replace(/\s/g, ""))}">${icon("phone")} ${esc(S.phone)}</a>` : "",
      S.email ? `<a href="mailto:${esc(S.email)}">${icon("mail")} ${esc(S.email)}</a>` : ""
    ].join("");
    el.innerHTML = `
      <div class="container">
        <a class="foot-brand" href="/menu">
          <img src="assets/img/logo.png" alt="">
          <span class="brand__text"><span class="brand__name">${esc(S.name)}</span><span class="brand__by">${esc(S.byline)}</span></span>
        </a>
        <div class="foot-grid">
          <div><h4>We bake in</h4><p>${S.cities.map(esc).join(" · ")}</p></div>
          <div><h4>Hours</h4><p>${esc(S.hours)}</p></div>
        </div>
        <div class="foot-contact">
          <h4>Contact</h4>
          <div class="foot-links">${contact}</div>
        </div>
        <div class="foot-links foot-links--muted" style="margin-top:22px">
          <a href="/order">My orders</a>
          <a href="/policies#terms">Terms &amp; Conditions</a>
          <a href="/policies#privacy">Privacy Policy</a>
          <a href="/policies#shipping">Delivery Policy</a>
          <a href="/policies#refund">Cancellation &amp; Refund</a>
        </div>
        <div class="foot-bottom">
          <span>© ${new Date().getFullYear()} ${esc(S.name)} ${esc(S.byline)}</span>
          <span>Made with ${icon("heart", "icon")} in ${S.cities.map(esc).join(" &amp; ")}</span>
        </div>
      </div>`;
    $$(".foot-bottom svg", el).forEach((s) => { s.style.width = "14px"; s.style.height = "14px"; s.style.verticalAlign = "-2px"; s.style.color = "var(--rose)"; });
  }

  /* ---------- Landing page ---------- */
  function initLanding() {
    $("[data-ig]").href = igUrl;
    $("[data-rate-pill]").textContent = `Within ${S.delivery.maxKm} km radius`;
    const sw = $(".city-switch");
    sw.innerHTML = S.cities.map((c) => `<button type="button" data-city="${esc(c)}" aria-pressed="${c === state.city}">${icon("pin", "icon")}${esc(c)}</button>`).join("");
    $$("svg", sw).forEach((s) => { s.style.width = "15px"; s.style.height = "15px"; });
    sw.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      state.city = b.dataset.city;
      store.set("city", state.city);
      $$("button", sw).forEach((x) => x.setAttribute("aria-pressed", x === b));
    });
    $$("[data-mode]").forEach((a) =>
      a.addEventListener("click", () => {
        store.set("mode", a.dataset.mode);
        store.set("city", state.city);
      })
    );
  }

  /* ---------- Menu page ---------- */
  const view = { cat: "all", q: "", sort: "recommended" };
  const BADGES = {
    bestseller: ["trend", "Best Seller"],
    new: ["spark", "New"],
    gifting: ["gift", "Gifting"],
    signature: ["star", "Signature"]
  };

  function initMenu() {
    if (!state.mode) state.mode = "pickup";
    const params = new URLSearchParams(location.search);
    if (params.get("mode") && S.modes[params.get("mode")]) {
      state.mode = params.get("mode");
      store.set("mode", state.mode);
    }

    $("[data-ig]").href = igUrl;
    renderModeChip();

    // Tabs
    const tabs = $(".tabs");
    renderTabs();
    tabs.addEventListener("click", (e) => {
      const b = e.target.closest(".tab");
      if (!b) return;
      view.cat = b.dataset.cat;
      $$(".tab", tabs).forEach((t) => t.setAttribute("aria-selected", t === b));
      b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
      renderCards();
    });

    // Search
    $("#search").addEventListener("input", (e) => { view.q = e.target.value.trim().toLowerCase(); renderCards(); });

    // Sort / filter menu
    const fb = $(".filter-btn"), fm = $(".filter-menu");
    fb.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = fm.classList.toggle("hidden") === false;
      fb.setAttribute("aria-expanded", open);
    });
    fm.addEventListener("click", (e) => {
      const b = e.target.closest("[data-sort]");
      if (!b) return;
      view.sort = b.dataset.sort;
      $$("[data-sort]", fm).forEach((x) => x.setAttribute("aria-checked", x === b));
      fm.classList.add("hidden");
      fb.setAttribute("aria-expanded", false);
      renderCards();
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".filter-wrap")) { fm.classList.add("hidden"); fb.setAttribute("aria-expanded", false); }
    });

    renderSlider();
    renderCards();
    renderCartCount();
    addMenuSchema();

    $("[data-open-cart]").addEventListener("click", openCart);
    $(".cart-bar").addEventListener("click", openCart);

    const target = params.get("item");
    if (target) setTimeout(() => focusItem(target), 200);

    routeMenu(true);
    window.addEventListener("popstate", () => routeMenu(false));
  }

  // Only categories with something to order in the current city.
  function renderTabs() {
    const tabs = $(".tabs");
    if (!tabs) return;
    const cats = S.categories.filter((c) => S.items.some((i) => i.category === c.id && inCity(i)));
    if (view.cat !== "all" && !cats.some((c) => c.id === view.cat)) view.cat = "all";
    tabs.innerHTML = [{ id: "all", name: "All" }, ...cats]
      .map((c) => `<button class="tab" role="tab" data-cat="${c.id}" aria-selected="${c.id === view.cat}">${esc(c.name)}</button>`)
      .join("");
  }

  // Menu in schema.org format so search engines can show items and prices.
  function addMenuSchema() {
    const abs = (src) => new URL(src, document.baseURI).href;
    const data = {
      "@context": "https://schema.org",
      "@type": "Menu",
      name: `${S.name} ${S.byline} menu`,
      hasMenuSection: S.categories.map((c) => ({
        "@type": "MenuSection",
        name: c.name,
        hasMenuItem: S.items.filter((i) => i.category === c.id).map((i) => {
          const [lo, hi] = priceRange(i);
          return {
            "@type": "MenuItem",
            name: i.name,
            description: i.description,
            image: abs(imageOf(i)),
            offers: lo === hi
              ? { "@type": "Offer", price: lo, priceCurrency: "INR" }
              : { "@type": "AggregateOffer", lowPrice: lo, highPrice: hi, priceCurrency: "INR" }
          };
        })
      })).filter((sec) => sec.hasMenuItem.length)
    };
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.textContent = JSON.stringify(data);
    document.head.appendChild(el);
  }

  function renderModeChip() {
    const m = S.modes[state.mode];
    $(".mode-chip").innerHTML = `${icon(m.icon)} ${esc(m.label)} · ${esc(state.city)}`;
    // Note while the selected city's kitchen is on a break.
    const note = $("[data-city-note]");
    if (note) {
      const c = closureOn(localDate(new Date()));
      note.textContent = c ? c.note : "";
      note.hidden = !c;
    }
  }

  const cityBanners = () => S.banners.filter((b) => inCity(b));
  function renderSlider() {
    const wrap = $(".slides"), dots = $(".dots");
    wrap.innerHTML = cityBanners().map((b) => `
      <button type="button" class="slide" data-target="${esc(b.target)}">
        <div class="slide__text">
          <span class="slide__eyebrow">${esc(b.eyebrow)}</span>
          <h2 class="slide__title">${esc(b.title)}</h2>
          <p class="slide__desc">${esc(b.text)}</p>
          <span class="slide__cta">Order now</span>
        </div>
        <div class="slide__img"><img src="${esc(b.image)}"${focus(b.image)} alt="${esc(b.title)}" loading="lazy"></div>
      </button>`).join("");
    dots.innerHTML = cityBanners().length > 1 ? cityBanners().map((_, i) => `<span class="${i ? "" : "on"}"></span>`).join("") : "";
    wrap.scrollLeft = 0;
    if (wrap.dataset.bound) return; // listeners and auto-play are set up once
    wrap.dataset.bound = "1";
    wrap.addEventListener("click", (e) => {
      const s = e.target.closest(".slide");
      if (s) focusItem(s.dataset.target);
    });
    let idx = 0;
    const update = () => {
      idx = Math.round(wrap.scrollLeft / wrap.clientWidth);
      $$("span", dots).forEach((d, i) => d.classList.toggle("on", i === idx));
    };
    wrap.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let paused = false;
      wrap.addEventListener("pointerdown", () => { paused = true; });
      setInterval(() => {
        if (paused || document.hidden) return;
        const count = cityBanners().length;
        if (count < 2) return;
        const next = (idx + 1) % count;
        wrap.scrollTo({ left: next * wrap.clientWidth, behavior: "smooth" });
      }, 4500);
    }
  }

  function focusItem(id) {
    if (!findItem(id)) return;
    if (view.cat !== "all" || view.q) {
      view.cat = "all";
      view.q = "";
      $("#search").value = "";
      $$(".tab").forEach((t) => t.setAttribute("aria-selected", t.dataset.cat === "all"));
      renderCards();
    }
    const card = document.getElementById("item-" + id);
    if (!card) return;
    card.closest(".section").classList.remove("collapsed");
    card.scrollIntoView({ behavior: "smooth", block: "start" });
    card.classList.remove("flash");
    void card.offsetWidth;
    card.classList.add("flash");
  }

  function cardHtml(item) {
    const [lo, hi] = priceRange(item);
    const badge = BADGES[item.badge];
    const n = optionCount(item);
    const inCart = qtyOfItem(item.id);
    return `
      <article class="card" id="item-${esc(item.id)}">
        <div class="card__body">
          ${badge ? `<span class="tag tag--${item.badge}">${icon(badge[0])}${badge[1]}</span>` : ""}
          <h3 class="card__name">${dietMark(item)}${esc(item.name)}</h3>
          <p class="card__desc">${esc(item.description)}</p>
          <div class="card__price">
            <span class="price">${rupee(lo)}</span>
            ${hi > lo ? `<span class="price-to">– ${rupee(hi)}</span>` : ""}
            ${n > 1 ? `<span class="opts-tag">${n} options</span>` : ""}
          </div>
        </div>
        <div class="card__media">
          ${galleryHtml(item, "card__img", `data-add="${esc(item.id)}"`)}
          <button class="add-btn" type="button" data-add="${esc(item.id)}">${inCart ? `ADDED <span class="in-cart">(${inCart})</span>` : "ADD"}</button>
        </div>
      </article>`;
  }

  function renderCards() {
    const root = $("#menu");
    if (!root) return;
    const collapsed = new Set($$(".section.collapsed", root).map((s) => s.dataset.cat));
    let items = S.items.filter((i) =>
      inCity(i) &&
      (view.cat === "all" || i.category === view.cat) &&
      (!view.q || (i.name + " " + i.description).toLowerCase().includes(view.q))
    );
    if (view.sort !== "recommended") {
      const dir = view.sort === "low" ? 1 : -1;
      items = items.slice().sort((a, b) => (priceRange(a)[0] - priceRange(b)[0]) * dir);
    }
    const html = S.categories.map((c) => {
      const list = items.filter((i) => i.category === c.id);
      if (!list.length) return "";
      return `
        <section class="section${collapsed.has(c.id) ? " collapsed" : ""}" data-cat="${c.id}">
          <button class="section__head" type="button" aria-expanded="${!collapsed.has(c.id)}">
            <h2 class="section__title">${esc(c.name)}</h2>
            <span class="section__count">${list.length} ${icon("chevron")}</span>
          </button>
          <div class="cards">${list.map(cardHtml).join("")}</div>
        </section>`;
    }).join("");
    root.innerHTML = html || `<p class="empty">No treats match “${esc(view.q)}”. Try another search?</p>`;
  }

  document.addEventListener("click", (e) => {
    const head = e.target.closest(".section__head");
    if (head) {
      const sec = head.closest(".section");
      const c = sec.classList.toggle("collapsed");
      head.setAttribute("aria-expanded", !c);
      return;
    }
    const add = e.target.closest("[data-add]");
    if (add) openProduct(add.dataset.add);
  });

  function renderCartCount() {
    const n = cartQty();
    $$("[data-cart-count]").forEach((el) => { el.textContent = n; el.classList.toggle("hidden", !n); });
    const bar = $(".cart-bar");
    if (!bar) return;
    bar.classList.toggle("hidden", !n);
    document.body.classList.toggle("has-cart-bar", !!n);
    if (n) $(".cart-bar__info").innerHTML = `${n} item${n > 1 ? "s" : ""} · ${rupee(cartTotal() + addonsTotal())}<small>${S.modes[state.mode].needsAddress && FREE_ABOVE
      ? (freeDelivery() ? "🎉 FREE delivery unlocked" : `Add ${rupee(FREE_ABOVE - itemsValue())} more for FREE delivery`)
      : `${esc(S.modes[state.mode].label)} · ${esc(state.city)}`}</small>`;
  }

  /* ---------- Offers (S.offers) ---------- */
  const OFFERS = S.offers || {};
  const FREE_ABOVE = OFFERS.freeDeliveryAbove || 0;
  const itemsValue = () => cartTotal() + addonsTotal();
  const freeDelivery = () => FREE_ABOVE > 0 && itemsValue() >= FREE_ABOVE;
  // Running offer ticker at the top of every customer page.
  function renderOfferBar() {
    const msgs = OFFERS.bar || [];
    if (!msgs.length || document.body.dataset.page === "admin") return;
    // Tapping the bar takes people to the menu (on the menu itself it just stays put).
    const onMenu = document.body.dataset.page === "menu";
    const bar = document.createElement(onMenu ? "div" : "a");
    bar.className = "offer-bar";
    if (!onMenu) { bar.href = "/menu"; bar.setAttribute("aria-label", msgs.join(". ") + ". Order now"); }
    bar.setAttribute("role", onMenu ? "status" : "link");
    // A ticker: the messages run right to left, twice over so the loop is seamless.
    const run = msgs.map((m) => `<span class="offer-bar__msg">${esc(m)}</span><span class="offer-bar__spark" aria-hidden="true">✦</span>`).join("");
    bar.innerHTML = `<span class="offer-bar__track"><span class="offer-bar__run">${run.repeat(2)}</span><span class="offer-bar__run" aria-hidden="true">${run.repeat(2)}</span></span>`;
    const head = $("header.topbar");
    if (head) head.prepend(bar);
    else document.body.prepend(bar);
  }
  // Coupon-style tickets for the offers (product popup).
  const offerTickets = (cls) => (OFFERS.cards || []).length ? `<div class="${cls}">${OFFERS.cards.map((c) => `
    <div class="ticket"><span class="ticket__icon" aria-hidden="true">${esc(c.icon)}</span><span class="ticket__text"><b>${esc(c.title)}</b><small>${esc(c.sub)}</small></span></div>`).join("")}</div>` : "";
  // Free-delivery progress at checkout.
  // Items that would take the order past the free-delivery mark, cheapest first (one per item).
  // Same-day orders only get same-day suggestions, so a suggestion never moves their date.
  function topUpPicks(left) {
    const sameDay = !slowItems().length;
    const out = [];
    S.items.filter((item) => inCity(item) && !(sameDay && item.prepDays)).forEach((item) => {
      const options = item.options[0].choices.map((c, si) => {
        const picks = item.options.map((g, gi) => (gi === 0 ? si : g.multi ? [0] : 0));
        return { item, picks, price: priceFor(item, picks), label: item.options.map((g, gi) => pickList(g, picks[gi]).map((ci) => g.choices[ci].label).join(" + ")).join(", ") };
      }).filter((x) => x.price >= left).sort((a, b) => a.price - b.price);
      if (options.length) out.push(options[0]);
    });
    return out.sort((a, b) => a.price - b.price).slice(0, 2);
  }
  let wasFree = null; // to celebrate the moment the order crosses the mark
  function offerProgressHtml(m) {
    if (!FREE_ABOVE) return "";
    const left = FREE_ABOVE - itemsValue();
    const pct = Math.min(100, Math.round((itemsValue() / FREE_ABOVE) * 100));
    const q = m.needsAddress ? deliveryQuote() : null;
    const celebrate = left <= 0 && wasFree === false;
    wasFree = left <= 0;
    if (left <= 0) {
      const text = m.needsAddress
        ? `🎉 Yay! You've unlocked <b>FREE delivery</b>${q && q.free ? `. You save <b>${rupee(q.normal)}</b>` : ""}`
        : `🎉 Your order qualifies for <b>FREE delivery</b>. Choose Home Delivery or Send as a Gift to use it`;
      const confetti = celebrate ? `<span class="confetti" aria-hidden="true">${Array.from({ length: 14 }, (_, k) => `<i style="--k:${k}"></i>`).join("")}</span>` : "";
      return `<div class="offer-progress done${celebrate ? " celebrate" : ""}">${confetti}<span class="offer-stamp" aria-hidden="true">FREE<small>delivery</small></span><p>${text}</p></div>`;
    }
    const picks = topUpPicks(left);
    return `
      <div class="offer-progress">
        <p>You're <b>${rupee(left)}</b> away from <b>FREE delivery</b></p>
        <div class="journey" style="--pct:${pct}%">
          <div class="offer-progress__track"><i></i></div>
          <span class="journey__van" aria-hidden="true">🚚</span>
          <span class="journey__goal" aria-hidden="true">🎁</span>
        </div>
        <div class="journey__labels"><span>${rupee(itemsValue())}</span><span>${rupee(FREE_ABOVE)}</span></div>
        ${picks.length ? `<div class="topup"><small>Add one of these to unlock it:</small>${picks.map((x, i) => `
          <button type="button" class="topup__btn" data-topup="${i}">${icon("plus")}<span><b>${esc(x.item.name)}</b> ${esc(x.label)}</span><em>${rupee(x.price)}</em></button>`).join("")}</div>` : ""}
      </div>`;
  }
  // Free gift note box at checkout.
  function giftNoteHtml() {
    if (!OFFERS.giftNote) return "";
    const max = OFFERS.giftNote.max || 200;
    const open = !!details.giftNote;
    return `
      <div class="giftnote${open ? " open" : ""}">
        <span class="giftnote__ribbon">FREE</span>
        <div class="giftnote__head">
          <span class="giftnote__env" aria-hidden="true"><i class="giftnote__flap"></i><i class="giftnote__seal">♥</i></span>
          <div><b>Gift note</b><small>Make it personal. We'll tuck your message in with the order, on us 💗</small></div>
          <button type="button" class="giftnote__write" data-giftnote-open>${open ? "Edit" : "✍️ Write"}</button>
        </div>
        <div class="giftnote__body">
          <div class="giftnote__card">
            <p class="giftnote__preview" data-giftnote-preview>${esc(details.giftNote || "") || "Your message will look like this ♡"}</p>
            <textarea data-giftnote maxlength="${max}" placeholder="Write your message, e.g. Happy Birthday Ayesha! Love, Zara">${esc(details.giftNote || "")}</textarea>
            <small class="giftnote__count"><span data-giftnote-count>${(details.giftNote || "").length}</span>/${max}</small>
          </div>
        </div>
      </div>`;
  }

  /* ---------- Modal helpers ---------- */
  function openSheet(title, bodyHtml, footHtml) {
    closeSheet();
    const o = document.createElement("div");
    o.className = "overlay";
    o.innerHTML = `
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="sheet__head"><h2>${esc(title)}</h2><button class="close-btn" type="button" aria-label="Close">${icon("x")}</button></div>
        <div class="sheet__body">${bodyHtml}</div>
        ${footHtml ? `<div class="sheet__foot">${footHtml}</div>` : ""}
      </div>`;
    o.addEventListener("click", (e) => { if (e.target === o || e.target.closest(".close-btn")) closeByUser(); });
    document.body.appendChild(o);
    document.body.style.overflow = "hidden";
    return o;
  }
  function closeSheet() {
    $$(".overlay").forEach((o) => o.remove());
    document.body.style.overflow = "";
    setPageMeta();
  }

  /* ---------- Shop addresses (for ads tracking) ----------
     Each step of an order has its own address: /product/<item> (also a direct link for ads),
     /add-to-cart, /checkout, /proceed-to-payment, then /payment and /thank-you on the order page.
     Steps use history.pushState, which GA4 ("page changes based on browser history events") and
     the Meta Pixel count as page views; the phone's back button closes a popup instead of leaving
     the site. vercel.json serves the menu and order pages at these addresses (rewrites to "/menu" and
     "/order": with cleanUrls, a rewrite to "/menu.html" finds nothing). */
  const SHEET_PATH = /^\/(product\/|checkout|proceed-to-payment)/;
  function go(path, replace) {
    if (location.pathname + location.search === path) return;
    // Product and checkout popups close with Back; the "almost done" popup closes to the menu instead
    // (going back would reopen the checkout of an order that's already placed).
    history[replace ? "replaceState" : "pushState"]({ sySheet: !replace && /^\/(product\/|checkout)/.test(path) }, "", path);
  }
  // Closing a popup by hand: step back to where the customer was (or to the menu after landing on a step).
  function closeByUser() {
    if (history.state && history.state.sySheet) { history.back(); return; } // the popstate handler closes it
    closeSheet();
    if (document.body.dataset.page === "menu" && SHEET_PATH.test(location.pathname)) go("/menu", true);
  }
  // Page title and canonical link follow the product being shown (for Google and link previews).
  const baseMeta = { title: document.title, canonical: (document.querySelector('link[rel="canonical"]') || {}).href };
  function setPageMeta(item) {
    document.title = item ? `${item.name} | ${S.name} ${S.byline}` : baseMeta.title;
    const c = document.querySelector('link[rel="canonical"]');
    if (c && baseMeta.canonical) c.href = item ? new URL(`/product/${item.id}`, location.origin).href : baseMeta.canonical;
  }
  // Show whatever the current address stands for (on load, or after Back / Forward).
  function routeMenu(initial) {
    const prod = location.pathname.match(/^\/product\/([\w-]+)\/?$/);
    if (!initial) closeSheet();
    if (prod) {
      const item = findItem(prod[1]);
      if (!item) return go("/menu", true);
      if (!inCity(item)) { // a link to a Chennai-only item opened while Bengaluru is selected
        state.city = item.cities[0];
        store.set("city", state.city);
        renderTabs(); renderCards(); renderSlider(); renderModeChip(); renderCartCount();
      }
      openProduct(item.id, { fromHistory: true });
    } else if (location.pathname === "/checkout") {
      if (state.cart.length) openCart({ fromHistory: true });
      else go("/menu", true);
    } else if (location.pathname === "/proceed-to-payment" && !initial) {
      go("/menu", true); // the "almost done" popup can't be rebuilt from history
    }
  }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const pin = $(".pinmap");
    if (pin) { pin.remove(); return; }
    closeSheet();
    $$(".lightbox").forEach((l) => l.remove());
  });

  /* ---------- Product options sheet ---------- */
  function openProduct(id, nav = {}) {
    const item = findItem(id);
    if (!item) return;
    if (!nav.fromHistory) go(`/product/${item.id}`);
    const picks = item.options.map((g) => (g.multi ? [0] : 0));
    const adds = {}; // add-ons for this product: { id: { qty, text } }
    let qty = 1;
    const groups = item.options.map((g, gi) => `
      <div class="opt-group" data-group="${gi}">
        <h3>${esc(g.name)} <small data-hint>${g.multi ? "" : "Required"}</small></h3>
        ${g.choices.map((c, ci) => `
          <label class="opt">
            <input type="${g.multi ? "checkbox" : "radio"}" name="g${gi}" value="${ci}" ${ci === 0 ? "checked" : ""}>
            <span>${esc(c.label)}${c.note ? `<small class="opt__note">${esc(c.note)}</small>` : ""}</span>
            <b>${gi === 0
              ? `${rupee(c.price)}${c.premiumPrice ? `<small class="opt__note">${rupee(c.premiumPrice)} with ${esc(premiumNames(item))}</small>` : ""}`
              : c.premium ? `<small class="opt__note">Premium pricing</small>` : c.add ? "+ " + rupee(c.add) : ""}</b>
          </label>`).join("")}
      </div>`).join("");
    const info = S.orderInfo ? `
      <div class="prep-info">
        <div><span>${icon("clock")} Prep time <b>${item.prepDays ? `${item.prepDays} day${item.prepDays > 1 ? "s" : ""}` : `${S.orderInfo.prepHours} hrs`}</b></span><span>${icon("truck")} First dispatch slot <b>${item.prepDays ? `${item.prepDays > 1 ? `In ${item.prepDays} days` : "Tomorrow"}, ${esc(S.orderInfo.firstDispatch)}` : esc(S.orderInfo.firstDispatch)}</b></span></div>
        ${unavailableDates(item).includes(localDate(new Date())) ? `<p class="prep-info__note">Not available today: order for tomorrow onwards.</p>` : ""}
        ${item.specialDates && item.specialDates[localDate(new Date())] ? `<p class="prep-info__note">Available today too, for the ${slotLabel(item.specialDates[localDate(new Date())].start).split(" – ")[0]} – ${slotLabel(toHHMM(toMin(item.specialDates[localDate(new Date())].end) - slotMinutes())).split(" – ")[1]} slots.</p>` : ""}
        ${item.prepDays ? `<p class="prep-info__note">Made fresh to order: order today, ready from ${item.prepDays > 1 ? `${item.prepDays} days later` : "tomorrow"}.</p>` : ""}
        <p>${esc(S.orderInfo.urgent)}</p>
        <div class="prep-info__links">
          <a href="${igDm}" target="_blank" rel="noopener">${icon("instagram")} DM us</a>
          ${S.phone ? `<a href="tel:${esc(S.phone.replace(/\s/g, ""))}">${icon("phone")} Call us</a>` : ""}
        </div>
      </div>` : "";
    const o = openSheet(item.name,
      `${galleryHtml(item, item.tallPhotos ? "product-hero product-hero--tall" : "product-hero")}
       ${DIET[item.diet] ? `<p class="product-diet">${dietMark(item)} ${DIET[item.diet]}</p>` : ""}
       <p class="product-desc">${esc(item.description)}</p>
       ${offerTickets("offer-mini")}${info}${groups}${addonsFor(item).length ? `<div data-addons>${addonsHtml(adds, item)}</div>` : ""}`,
      `<div class="foot-row">
         <div class="qty"><button type="button" data-q="-1" aria-label="Decrease">−</button><span>1</span><button type="button" data-q="1" aria-label="Increase">+</button></div>
         <button class="btn" type="button" data-confirm>Add · <span data-total></span></button>
       </div>`);
    // Keep multi-select groups within the size's limit and disable extra boxes.
    const syncMulti = () => {
      item.options.forEach((g, gi) => {
        if (!g.multi) return;
        const limit = multiLimit(item, picks);
        if (picks[gi].length > limit) picks[gi] = picks[gi].slice(0, limit);
        $$(`input[name="g${gi}"]`, o).forEach((cb) => {
          cb.checked = picks[gi].includes(+cb.value);
          cb.disabled = !cb.checked && picks[gi].length >= limit;
        });
        $(`[data-group="${gi}"] [data-hint]`, o).textContent = `Choose up to ${limit}`;
      });
    };
    const addsTotal = () => ADDONS.reduce((n, a) => n + a.price * ((adds[a.id] || {}).qty || 0), 0);
    const update = () => { $("[data-total]", o).textContent = rupee(priceFor(item, picks) * qty + addsTotal()); $(".foot-row .qty span", o).textContent = qty; };
    o.addEventListener("input", (e) => {
      const id = e.target.dataset && e.target.dataset.addonText;
      if (!id) return;
      adds[id].text = e.target.value;
      const c = e.target.nextElementSibling;
      if (c) c.textContent = `${e.target.value.length}/${e.target.maxLength} characters`;
    });
    o.addEventListener("change", (e) => {
      const m = e.target.name && e.target.name.match(/^g(\d+)$/);
      if (!m) return;
      const gi = +m[1];
      if (item.options[gi].multi) {
        const v = +e.target.value;
        picks[gi] = e.target.checked ? [...picks[gi], v] : picks[gi].filter((x) => x !== v);
      } else picks[gi] = +e.target.value;
      syncMulti();
      update();
    });
    o.addEventListener("click", (e) => {
      const q = e.target.closest("[data-q]");
      if (q) { qty = Math.max(1, Math.min(20, qty + +q.dataset.q)); update(); }
      const ad = e.target.closest("[data-ad]");
      if (ad) {
        const a = ADDONS.find((x) => x.id === ad.dataset.addon);
        const cur = adds[a.id] || { qty: 0, text: "" };
        cur.qty = Math.max(0, Math.min(a.maxQty || 1, cur.qty + +ad.dataset.ad));
        if (cur.qty) adds[a.id] = cur; else delete adds[a.id];
        $("[data-addons]", o).innerHTML = addonsHtml(adds, item);
        const input = $(`[data-addon-text="${a.id}"]`, o);
        if (input && +ad.dataset.ad > 0) input.focus();
        update();
        return;
      }
      if (e.target.closest("[data-confirm]")) {
        const empty = item.options.findIndex((g, gi) => g.multi && !picks[gi].length);
        if (empty > -1) { toast(`Please choose at least one ${item.options[empty].name.toLowerCase().replace(/s$/, "")}`); return; }
        const noText = ADDONS.find((a) => a.text && adds[a.id] && !adds[a.id].text.trim());
        if (noText) { toast(`Please write the text for your ${noText.name.toLowerCase()}`); $(`[data-addon-text="${noText.id}"]`, o).focus(); return; }
        const addons = ADDONS.filter((a) => adds[a.id]).map((a) => ({ id: a.id, qty: adds[a.id].qty, ...(a.text ? { text: adds[a.id].text.trim() } : {}) }));
        const sorted = picks.map((p) => (Array.isArray(p) ? p.slice().sort((a, b) => a - b) : p));
        addToCart(item.id, sorted, qty, addons);
        track("add_to_cart", { value: priceFor(item, sorted) * qty, items: [trackLine({ id: item.id, picks: sorted, qty })] });
        closeSheet();
        go("/add-to-cart"); // Back returns to the product
        toast(`Added ${qty} × ${item.name}`);
      }
    });
    syncMulti();
    update();
    track("view_item", { value: priceFor(item, picks), items: [trackLine({ id: item.id, picks, qty: 1 })] });
    setPageMeta(item);
  }
  const premiumNames = (item) => item.options.flatMap((g) => g.choices.filter((c) => c.premium).map((c) => c.label)).join(" / ");

  /* ---------- Cart + checkout ---------- */
  const DETAIL_DEFAULTS = { name: "", phone: "", address: "", area: "", pincode: "", landmark: "", date: "", time: "", recipient: "", recipientPhone: "", note: "", giftNote: "" };
  const details = Object.assign({}, DETAIL_DEFAULTS, store.get("details", {}));
  Object.keys(DETAIL_DEFAULTS).forEach((k) => { if (typeof details[k] !== "string") details[k] = ""; });

  const localDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  // Items that need a day or more (item.prepDays) push the earliest date for the whole order.
  const slowItems = () => [...new Set(state.cart.map((l) => findItem(l.id)).filter((i) => i && i.prepDays))];
  // Items in the cart that can't be made on a date (item.unavailableOn: ["YYYY-MM-DD", …]).
  // unavailableOn is a list of dates (every city) or { City: [dates] } (that city only).
  const unavailableDates = (item) => (Array.isArray(item.unavailableOn) ? item.unavailableOn : (item.unavailableOn || {})[state.city] || []);
  const unavailableItems = (date) => [...new Set(state.cart.map((l) => findItem(l.id)).filter((i) => i && unavailableDates(i).includes(date)))];
  // Closed: the city's weekly closed days (S.closedDays) or a date marked closed in S.specialDays.
  // A special day with its own hours opens a normally closed weekday.
  // The city's closure (S.cityClosures) covering a date, if any.
  const closureOn = (date, city = state.city) => {
    const c = (S.cityClosures || {})[city];
    return c && date >= c.from && date <= c.until ? c : null;
  };
  // Says why a date can't be booked, for the slot area and the checkout error.
  const closedText = (date) => {
    const c = closureOn(date);
    return c ? `Our ${state.city} kitchen is closed until ${fmtDate(c.until)}` : `Our ${state.city} kitchen is closed on ${fmtDate(date)}`;
  };
  function closedOn(date, city = state.city) {
    if (closureOn(date, city)) return true;
    const special = S.specialDays && S.specialDays[date];
    if (special) return !!special.closed;
    const weekly = S.closedDays || {};
    if (weekly.until && date > weekly.until) return false;
    return (weekly[city] || []).includes(new Date(date + "T00:00").getDay());
  }
  // item.specialDates: { "YYYY-MM-DD": { start, end } } lets an item be ordered on that date despite
  // its prep days, in those hours only.
  const itemWindows = (date) => state.cart.map((l) => findItem(l.id)).filter((i) => i && i.specialDates && i.specialDates[date]).map((i) => i.specialDates[date]);
  function earliestFor(item) {
    const d = new Date();
    d.setDate(d.getDate() + (item.prepDays || 0));
    return localDate(d);
  }
  function minDate() {
    const d = new Date();
    d.setDate(d.getDate() + (S.leadDays || 0));
    const ready = (date) => slowItems().every((i) => date >= earliestFor(i) || (i.specialDates && i.specialDates[date]));
    for (let i = 0; i < 60 && (closedOn(localDate(d)) || unavailableItems(localDate(d)).length || !ready(localDate(d))); i++) d.setDate(d.getDate() + 1);
    return localDate(d);
  }

  /* ---------- Time slots ---------- */
  const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  const toHHMM = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
  const clock = (min) => { const h = Math.floor(min / 60), m = min % 60; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}`; };
  const slotMinutes = () => (S.slots && S.slots.minutes) || 30;
  // Slots for a date: the usual hours, or that day's own hours from S.specialDays.
  function allSlots(date = details.date) {
    if (!S.slots) return [];
    if (closedOn(date)) return [];
    const day = (S.specialDays && S.specialDays[date]) || S.slots;
    const out = [];
    for (let t = toMin(day.start); t + slotMinutes() <= toMin(day.end); t += slotMinutes()) out.push(toHHMM(t));
    // An item ordered on one of its special dates narrows the slots to its hours.
    const windows = itemWindows(date);
    return out.filter((t) => windows.every((w) => toMin(t) >= toMin(w.start) && toMin(t) + slotMinutes() <= toMin(w.end)));
  }
  function slotLabel(hhmm) {
    if (!/^\d{2}:\d{2}$/.test(hhmm || "")) return hhmm || "";
    const a = toMin(hhmm), b = a + slotMinutes();
    return `${clock(a)} – ${clock(b)} ${b >= 720 ? "PM" : "AM"}`;
  }
  // Same-day slots need the prep time; earlier ones are unavailable.
  function slotOpen(date, hhmm) {
    if (date !== localDate(new Date())) return true;
    const now = new Date();
    return toMin(hhmm) >= now.getHours() * 60 + now.getMinutes() + ((S.orderInfo && S.orderInfo.prepHours) || 0) * 60;
  }
  function slotsHtml() {
    const date = details.date;
    if (!date) return `<p class="fine">Choose a date to see the available slots.</p>`;
    if (closedOn(date)) return `<p class="fine">${esc(closedText(date))}. Please choose a date from ${fmtDate(minDate())}.</p>`;
    if (unavailableItems(date).length) return `<p class="fine">${esc(unavailableItems(date).map((i) => i.name).join(" and "))} isn't available on ${fmtDate(date)}. Please choose another day.</p>`;
    if (date < minDate()) return `<p class="fine">${slowItems().length ? `${esc(slowItems().map((i) => i.name).join(" and "))} need${slowItems().length > 1 ? "" : "s"} a day to prepare. ` : ""}Please choose a date from ${fmtDate(minDate())}.</p>`;
    const list = allSlots(date);
    const open = list.filter((t) => slotOpen(date, t));
    if (!open.length) return `<p class="fine">No slots left for this date. Please choose another day.</p>`;
    return `<div class="slots">${list.map((t) => {
      const ok = slotOpen(date, t);
      return `<button type="button" class="slot" data-slot="${t}" aria-pressed="${details.time === t && ok}" ${ok ? "" : "disabled"}>${slotLabel(t)}</button>`;
    }).join("")}</div>`;
  }

  /* Add-on picker. sel = { id: { qty, text } } for the product being added. */
  // Add-ons offered for an item (item.noAddons lists the ones it doesn't take).
  const addonsFor = (item) => ADDONS.filter((a) => !(item.noAddons || []).includes(a.id));
  function addonsHtml(sel, item) {
    return `
      <div class="addons">
        <h3>Make it extra special <small>with add-ons</small></h3>
        ${addonsFor(item).map((a) => {
          const qty = (sel[a.id] || {}).qty || 0;
          const text = (sel[a.id] || {}).text || "";
          const ctrl = (a.maxQty || 1) > 1
            ? `<div class="qty qty--sm">${qty ? `<button type="button" data-addon="${a.id}" data-ad="-1" aria-label="Fewer">−</button><span>${qty}</span>` : ""}<button type="button" data-addon="${a.id}" data-ad="1" aria-label="Add">+</button></div>`
            : `<button type="button" class="addon-toggle" data-addon="${a.id}" data-ad="${qty ? -1 : 1}" aria-pressed="${!!qty}">${qty ? icon("check") + " Added" : "Add"}</button>`;
          return `
            <div class="addon${qty ? " addon--on" : ""}">
              <div class="addon__row">
                <div class="addon__info"><b>${esc(a.name)}</b> <span class="addon__price">${rupee(a.price)}</span>${a.desc ? `<small>${esc(a.desc)}</small>` : ""}</div>
                ${ctrl}
              </div>
              ${a.text && qty ? `<input class="addon__text" data-addon-text="${a.id}" maxlength="${a.text.max}" placeholder="${esc(a.text.placeholder || "")}" value="${esc(text)}">
                <small class="addon__count">${text.length}/${a.text.max} characters</small>` : ""}
            </div>`;
        }).join("")}
      </div>`;
  }

  /* ---------- Distance-based delivery ---------- */
  const D = S.delivery;

  function haversineKm(a, b) {
    const R = 6371, rad = (d) => (d * Math.PI) / 180;
    const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  async function routeKm(from, to) {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 7000);
      const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=false`, { signal: ctrl.signal });
      clearTimeout(timer);
      const data = await res.json();
      if (data.code === "Ok" && data.routes.length) return { km: data.routes[0].distance / 1000, source: "road" };
    } catch (e) { /* fall back to an estimate */ }
    return { km: haversineKm(from, to) * (D.roadFactor || 1.3), source: "approx" };
  }

  // { km, billedKm, charge } for the current pin, or null when not yet known.
  function deliveryQuote() {
    if (!S.modes[state.mode].needsAddress) return null;
    if (D.vip && details.vip) return { vip: true, km: details.kmFor === state.city ? details.km : null, outside: false, charge: D.vip.price };
    if (details.km == null || details.kmFor !== state.city) return null;
    const billedKm = Math.max(1, Math.ceil(details.km));
    const outside = D.maxKm && details.km > D.maxKm;
    const charge = outside ? null : D.slabs[Math.min(billedKm, D.slabs.length) - 1];
    // Offer: free within the delivery area once the order reaches S.offers.freeDeliveryAbove.
    if (!outside && freeDelivery()) return { km: details.km, billedKm, outside, charge: 0, free: true, normal: charge };
    return { km: details.km, billedKm, outside, charge };
  }
  const grandTotal = () => cartTotal() + addonsTotal() + ((deliveryQuote() || {}).charge || 0);

  function updateDeliveryUI(o, status) {
    const info = $(".loc-info", o);
    const q = deliveryQuote();
    if (info) {
      if (status) info.innerHTML = status;
      else if (q && q.vip) info.textContent = "👑 The owner will deliver this one himself.";
      else if (!details.loc) info.textContent = mapsDown
        ? "Maps aren't responding right now. Type your area and pincode, and we'll confirm the delivery charge on chat."
        : "Search your area and pick it from the list, or use My Location / Pin on Map, to calculate the delivery charge.";
      else if (!q) info.textContent = "Calculating distance…";
      else {
        const dist = `${details.kmSource === "approx" ? "~" : ""}${q.km.toFixed(1)} km${details.kmSource === "road" ? " by road" : " (approx.)"}`;
        info.innerHTML = q.outside
          ? `<b>${dist}</b>: outside our usual delivery area (up to ${D.maxKm} km). Send the order and we'll confirm delivery on chat.`
          : `<b>${dist}</b> from our ${esc(state.city)} kitchen · Delivery <b>${q.free ? "FREE 🎉" : rupee(q.charge)}</b>`;
      }
    }
    const dl = $("[data-delivery]", o);
    const vipBox = $("[data-vip]", o);
    if (vipBox) vipBox.setAttribute("aria-pressed", !!(q && q.vip));
    if (dl) dl.innerHTML = q && q.vip ? rupee(q.charge) : !details.loc
      ? (mapsDown ? "To be confirmed" : freeDelivery() ? `<b class="free-tag">FREE</b> <small>within ${D.maxKm} km</small>` : "Calculated after entering address")
      : !q ? "Calculating…" : q.outside ? "To be confirmed" : q.free ? `<s>${rupee(q.normal)}</s> <b class="free-tag">FREE</b>` : rupee(q.charge);
    const prog = $(".offer-progress.done p", o);
    if (prog && q && q.free && !prog.textContent.includes("save")) prog.insertAdjacentHTML("beforeend", `. You save <b>${rupee(q.normal)}</b>`);
    const gt = $("[data-grand]", o);
    if (gt) gt.textContent = rupee(grandTotal());
    const gb = $("[data-grand-btn]", o);
    if (gb) gb.textContent = rupee(grandTotal());
  }

  async function setLocation(o, latlng, opts = {}) {
    const loc = { lat: +latlng.lat.toFixed(6), lng: +latlng.lng.toFixed(6) };
    details.loc = loc;
    details.locFrom = opts.from || details.locFrom || "address";
    details.km = null;
    store.set("details", details);
    updateDeliveryUI(o);
    const city = state.city;
    const r = await routeKm(D.kitchens[city], loc);
    if (details.loc !== loc) return; // a newer pin superseded this one
    Object.assign(details, { km: r.km, kmSource: r.source, kmFor: city });
    store.set("details", details);
    updateDeliveryUI(o);
    if (opts.fillAddress !== false) reverseGeocode(o, loc);
  }

  /* ---------- Maps: Google Maps when a key is set (S.maps.googleKey), else free OpenStreetMap ----------
     Google: Places API (New) suggestions + details, Geocoding API, Maps JavaScript API.
     If Google is missing, fails to load or rejects the key, everything falls back to OpenStreetMap. */
  const GKEY = (S.maps && S.maps.googleKey) || "";
  let googleReady = null, googleBroken = false, googleFail = null;
  // Called by Google on an invalid / restricted key: stop using Google straight away.
  window.gm_authFailure = () => { googleBroken = true; if (googleFail) googleFail(new Error("Google Maps key rejected")); };
  function loadGoogle() {
    if (window.google && google.maps && google.maps.importLibrary) return Promise.resolve();
    if (googleReady) return googleReady;
    googleReady = new Promise((resolve, reject) => {
      window.__syGoogleReady = resolve;
      googleFail = reject;
      const js = document.createElement("script");
      js.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(GKEY)}&v=weekly&loading=async&region=IN&language=en&callback=__syGoogleReady`;
      js.async = true;
      js.onerror = () => reject(new Error("Google Maps failed to load"));
      document.head.appendChild(js);
      setTimeout(() => reject(new Error("Google Maps timed out")), 8000);
    });
    return googleReady;
  }
  async function useGoogle() {
    if (!GKEY || googleBroken) return false;
    try { await loadGoogle(); return !googleBroken; } catch (e) { googleBroken = true; return false; }
  }
  const pin6 = (v) => { const d = String(v || "").replace(/\s/g, ""); return /^\d{6}$/.test(d) ? d : ""; };
  const uniq = (parts) => parts.filter((x, i, arr) => x && arr.indexOf(x) === i);

  // Main areas of the city (js/areas.js) matching the typed text, best matches first.
  const normArea = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  function localAreas(q) {
    const want = normArea(q);
    const words = q.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    if (!want) return [];
    const city = state.city;
    return ((window.AREAS || {})[city] || []).map(([names, postcode, lat, lng]) => {
      const all = names.split("|");
      let score = 0;
      for (const n of all) {
        const nn = normArea(n);
        const nw = n.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
        if (nn.startsWith(want)) score = Math.max(score, 3);
        else if (words.every((w) => nw.some((x) => x.startsWith(w)))) score = Math.max(score, 2);
        else if (words.length === 1 && want.length >= 4 && nn.includes(want)) score = Math.max(score, 1);
      }
      return { score, title: all[0], sub: `${city} – ${postcode}`, label: `${all[0]}, ${city}`, postcode, lat, lng };
    }).filter((x) => x.score).sort((a, b) => b.score - a.score).slice(0, 5);
  }

  // Set when the map services fail, so delivery orders can still go through ("charge confirmed on chat").
  let mapsDown = false;
  const mapsApi = {
    // Suggestions while typing: [{ title, sub, ... }]
    async suggest(q) {
      const k = D.kitchens[state.city];
      if (await useGoogle()) {
        try {
          const { AutocompleteSuggestion, AutocompleteSessionToken } = await google.maps.importLibrary("places");
          areaSearch.token = areaSearch.token || new AutocompleteSessionToken();
          const { suggestions } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
            input: q, sessionToken: areaSearch.token, includedRegionCodes: ["in"], language: "en", region: "in",
            // Only places around this city's kitchen (about 45 km each way), nearest first.
            locationRestriction: { south: k.lat - 0.4, west: k.lng - 0.4, north: k.lat + 0.4, east: k.lng + 0.4 },
            origin: { lat: k.lat, lng: k.lng }
          });
          return { google: true, list: (suggestions || []).filter((x) => x.placePrediction).map(({ placePrediction: pr }) => ({
            title: pr.mainText ? pr.mainText.text : pr.text.text, sub: pr.secondaryText ? pr.secondaryText.text : "", prediction: pr
          })) };
        } catch (e) {
          // Key refused (wrong website, API off, billing stopped): stop asking Google for this visit.
          if (/blocked|denied|not authori[sz]ed|api key|billing|permission|403/i.test(String(e && (e.message || e)))) googleBroken = true;
          console.warn("Google suggestions failed, using OpenStreetMap", e);
        }
      }
      const local = localAreas(q);
      let osm = [];
      if (q.length >= 3) try {
        const params = new URLSearchParams({ q, lat: k.lat, lon: k.lng, limit: "6", lang: "en", bbox: [k.lng - 0.6, k.lat - 0.6, k.lng + 0.6, k.lat + 0.6].join(",") });
        const data = await (await fetch(`https://photon.komoot.io/api/?${params}`)).json();
        osm = (data.features || []).map((f) => {
          const pr = f.properties || {};
          const title = pr.name || [pr.housenumber, pr.street].filter(Boolean).join(" ") || pr.district || pr.city;
          const sub = uniq([pr.street && pr.name ? pr.street : "", pr.district || pr.locality, pr.city || pr.county, pr.state]).filter((x) => x !== title).join(", ");
          return { title, sub, postcode: pin6(pr.postcode), lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] };
        }).filter((x) => x.title);
      } catch (e) {
        if (!local.length) throw e; // search is down and there's nothing built in to offer
      }
      // Built-in areas first; drop OpenStreetMap results that are just the same area again.
      const seen = local.map((x) => normArea(x.title));
      return { google: false, list: local.concat(osm.filter((x) => !seen.includes(normArea(x.title)))).slice(0, 8) };
    },
    // Exact spot + pincode for a picked suggestion
    async resolve(x) {
      if (x.prediction) {
        const place = x.prediction.toPlace();
        await place.fetchFields({ fields: ["location", "addressComponents"] });
        areaSearch.token = null; // a pick ends the Google billing session
        const pc = (place.addressComponents || []).find((c) => c.types.includes("postal_code"));
        return { lat: place.location.lat(), lng: place.location.lng(), postcode: pin6(pc && pc.longText) };
      }
      return { lat: x.lat, lng: x.lng, postcode: x.postcode };
    },
    // Area / pincode / house for a GPS or map-pin location
    async reverse(loc) {
      if (await useGoogle()) {
        try {
          const { Geocoder } = await google.maps.importLibrary("geocoding");
          const geocode = () => new Geocoder().geocode({ location: loc });
          // Google sometimes answers with a passing server error: try once more before falling back.
          const { results } = await geocode().catch(() => new Promise((r) => setTimeout(r, 800)).then(geocode));
          const comps = (results && results[0] && results[0].address_components) || [];
          const get = (t) => (comps.find((c) => c.types.includes(t)) || {}).long_name;
          return {
            area: uniq([get("sublocality_level_2") || get("neighborhood"), get("sublocality_level_1") || get("sublocality"), get("locality")]).join(", "),
            postcode: pin6(get("postal_code")),
            house: get("route") ? uniq([get("street_number") || get("premise"), get("route")]).join(", ") : ""
          };
        } catch (e) { console.warn("Google geocoding failed, using OpenStreetMap", e); }
      }
      const data = await (await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&lat=${loc.lat}&lon=${loc.lng}&zoom=18`)).json();
      const ad = data.address || {};
      return {
        area: uniq([ad.neighbourhood || ad.suburb || ad.quarter || ad.residential || ad.road, ad.city_district || ad.suburb, ad.city || ad.town || ad.county]).join(", "),
        postcode: pin6(ad.postcode),
        house: ad.house_number && ad.road ? `${ad.house_number}, ${ad.road}` : ""
      };
    }
  };

  // After My Location / Pin on Map: fill in the area and pincode for the customer.
  async function reverseGeocode(o, loc) {
    try {
      const r = await mapsApi.reverse(loc);
      if (details.loc !== loc) return;
      const set = (name, value) => {
        const el = $(`[name="${name}"]`, o);
        if (!value || !el) return;
        el.value = value;
        details[name] = value;
      };
      set("area", r.area);
      set("pincode", r.postcode);
      if (!details.address.trim()) set("address", r.house);
      store.set("details", details);
    } catch (e) { /* customer fills it in */ }
  }

  /* Area / locality search with suggestions as you type. */
  const areaSearch = { run: 0, timer: null, list: [], token: null };
  async function searchArea(o, query) {
    const box = $(".area-results", o);
    const q = query.trim();
    if (q.length < 2 || (q.length < 3 && !localAreas(q).length)) { box.classList.add("hidden"); return; }
    const run = ++areaSearch.run;
    try {
      const { google: byGoogle, list } = await mapsApi.suggest(q);
      if (run !== areaSearch.run) return;
      areaSearch.list = list;
      box.innerHTML = (list.length
        ? list.map((x, i) => `<button type="button" data-sug="${i}">${icon("pin")}<span><b>${esc(x.title)}</b> ${esc(x.sub)}</span></button>`).join("")
        : `<p class="fine">No matches. Try a nearby landmark or area name, or use Pin on Map.</p>`) +
        (byGoogle ? `<p class="powered-by">powered by Google</p>` : "");
    } catch (e) {
      if (run !== areaSearch.run) return;
      mapsDown = true;
      updateDeliveryUI(o);
      box.innerHTML = `<p class="fine">Search isn't working right now. Please use My Location or Pin on Map, or just type your area and we'll confirm the delivery charge on chat.</p>`;
    }
    box.classList.remove("hidden");
  }
  async function pickArea(o, i) {
    const x = areaSearch.list[i];
    if (!x) return;
    const label = x.label || [x.title, x.sub].filter(Boolean).join(", ");
    $("#f-area", o).value = label;
    details.area = label;
    $(".area-results", o).classList.add("hidden");
    updateDeliveryUI(o, "Finding the location…");
    try {
      const r = await mapsApi.resolve(x);
      if (r.postcode && !pin6(details.pincode)) {
        details.pincode = r.postcode;
        $("#f-pincode", o).value = r.postcode;
      }
      setLocation(o, { lat: r.lat, lng: r.lng }, { from: "search", fillAddress: false });
    } catch (e) {
      updateDeliveryUI(o, "Couldn't find that place. Please try another suggestion, or use Pin on Map.");
    }
  }

  // In-app browsers (Instagram, Facebook, WhatsApp) often block location.
  const inAppBrowser = () => /Instagram|FBAN|FBAV|FB_IAB|WhatsApp/i.test(navigator.userAgent);
  function useMyLocation(o) {
    const fail = (why) => {
      updateDeliveryUI(o, `${icon("locate")} ${why}`);
      toast(why);
    };
    if (!navigator.geolocation || !window.isSecureContext) {
      fail("Location isn't available here. Please search your area or use Pin on Map.");
      return;
    }
    updateDeliveryUI(o, "Finding you…");
    const ok = (p) => setLocation(o, { lat: p.coords.latitude, lng: p.coords.longitude }, { from: "gps" });
    const explain = (err) => {
      if (err.code === 1) {
        fail(inAppBrowser()
          ? "Location is blocked in this app. Tap ⋮ and choose “Open in Chrome”, or search your area / use Pin on Map."
          : "Location permission is blocked. Tap the 🔒 icon in the address bar → Permissions → Location → Allow, then try again. Or search your area / use Pin on Map.");
      } else {
        fail("Couldn't find your location. Check that your phone's Location (GPS) is on, or search your area / use Pin on Map.");
      }
    };
    // Precise first; if that times out or is unavailable, accept a quicker, rougher reading.
    navigator.geolocation.getCurrentPosition(ok, (err) => {
      if (err.code === 1) return explain(err);
      navigator.geolocation.getCurrentPosition(ok, explain, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  }

  /* Pin on Map: drag the map under a fixed centre pin, like delivery apps. */
  let leafletReady = null;
  function loadLeaflet() {
    if (window.L) return Promise.resolve();
    if (leafletReady) return leafletReady;
    leafletReady = new Promise((resolve, reject) => {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(css);
      const js = document.createElement("script");
      js.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      js.onload = resolve;
      js.onerror = () => { leafletReady = null; reject(new Error("map failed to load")); };
      document.head.appendChild(js);
    });
    return leafletReady;
  }
  async function openPinMap(o) {
    const wrap = document.createElement("div");
    wrap.className = "pinmap";
    wrap.innerHTML = `
      <div class="pinmap__box" role="dialog" aria-modal="true" aria-label="Pin your location">
        <div class="pinmap__head"><h3>Pin your location</h3><button class="close-btn" type="button" data-pin-close aria-label="Close">${icon("x")}</button></div>
        <div class="pinmap__map"><div id="pin-map"></div><div class="pinmap__pin">${icon("pin")}</div></div>
        <p class="fine">Move the map so the pin sits on the exact building.</p>
        <button class="btn" type="button" data-pin-ok>Confirm this location</button>
      </div>`;
    document.body.appendChild(wrap);
    const close = () => wrap.remove();
    wrap.addEventListener("click", (e) => { if (e.target === wrap || e.target.closest("[data-pin-close]")) close(); });
    const start = details.loc || D.kitchens[state.city];
    const el = $("#pin-map", wrap);
    let getCenter = null;
    if (await useGoogle()) {
      try {
        const { Map } = await google.maps.importLibrary("maps");
        const map = new Map(el, { center: { lat: start.lat, lng: start.lng }, zoom: details.loc ? 18 : 14, disableDefaultUI: true, zoomControl: true, gestureHandling: "greedy", clickableIcons: false });
        getCenter = () => { const c = map.getCenter(); return { lat: c.lat(), lng: c.lng() }; };
      } catch (e) { console.warn("Google map failed, using OpenStreetMap", e); }
    }
    if (!getCenter) {
      try { await loadLeaflet(); } catch (e) {
        mapsDown = true;
        updateDeliveryUI(o);
        $(".pinmap__map", wrap).innerHTML = `<p class="fine" style="padding:16px">The map couldn't load. Please search your area or use My Location, or just type your area and we'll confirm the delivery charge on chat.</p>`;
        return;
      }
      const L = window.L;
      const map = L.map(el, { zoomControl: true }).setView(start, details.loc ? 17 : 13);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap" }).addTo(map);
      setTimeout(() => map.invalidateSize(), 200);
      getCenter = () => map.getCenter();
    }
    $("[data-pin-ok]", wrap).addEventListener("click", () => {
      const c = getCenter();
      close();
      setLocation(o, { lat: c.lat, lng: c.lng }, { from: "pin" });
    });
  }

  function lineText(line) {
    const item = findItem(line.id);
    const opts = item.options.map((g, gi) => pickList(g, line.picks[gi]).map((ci) => g.choices[ci].label).join(" + ")).join(", ");
    return { item, opts, total: priceFor(item, line.picks) * line.qty };
  }

  function openCart(nav = {}) {
    // Re-drawing the open checkout (city / mode / quantity changes) isn't a new step.
    const reopen = location.pathname === "/checkout" && $(".overlay");
    if (state.cart.length && !reopen) track("begin_checkout", trackCart());
    if (state.cart.length && !nav.fromHistory && !reopen && document.body.dataset.page === "menu") go("/checkout");
    state.cart = state.cart.filter((l) => findItem(l.id));
    if (!state.cart.length) {
      openSheet("Your box", `<p class="empty">Your box is empty.<br>Go on, treat yourself.</p>`, `<button class="btn" type="button" onclick="document.querySelector('.close-btn').click()">Browse the menu</button>`);
      return;
    }
    const m = S.modes[state.mode];
    const items = state.cart.map((l, i) => {
      const { item, opts, total } = lineText(l);
      return `
        <div class="cart-item">
          <img src="${esc(imageOf(item))}"${focus(imageOf(item))} alt="">
          <div class="cart-item__info">
            <p class="cart-item__name">${dietMark(item)}${esc(item.name)}</p>
            <p class="cart-item__opts">${esc(opts)}</p>
            ${lineAddons(l).map((a) => `<p class="cart-item__addon">+ ${esc(a.name)}${a.qty > 1 ? ` × ${a.qty}` : ""}${a.message ? ` “${esc(a.message)}”` : ""} <b>${rupee(a.total)}</b></p>`).join("")}
            <div class="cart-item__row">
              <div class="qty qty--sm"><button type="button" data-line="${i}" data-d="-1" aria-label="Decrease">−</button><span>${l.qty}</span><button type="button" data-line="${i}" data-d="1" aria-label="Increase">+</button></div>
              <b>${rupee(total)}</b>
            </div>
          </div>
        </div>`;
    }).join("");
    const modeSeg = Object.entries(S.modes).map(([k, v]) => `<button type="button" data-set-mode="${k}" aria-pressed="${k === state.mode}">${esc(v.label)}</button>`).join("");
    const citySeg = S.cities.map((c) => `<button type="button" data-set-city="${esc(c)}" aria-pressed="${c === state.city}">${esc(c)}</button>`).join("");
    const f = (k, label, type = "text", extra = "") =>
      `<div class="field"><label for="f-${k}">${label}</label>${type === "textarea"
        ? `<textarea id="f-${k}" name="${k}" ${extra}>${esc(details[k] || "")}</textarea>`
        : `<input id="f-${k}" name="${k}" type="${type}" value="${esc(details[k] || "")}" ${extra}>`}</div>`;

    const body = `
      ${items}
      <div class="summary summary--sub"><span>Item total</span><span>${rupee(cartTotal())}</span></div>
      ${addonsTotal() ? `<div class="summary summary--sub"><span>Add-ons</span><span>${rupee(addonsTotal())}</span></div>` : ""}
      ${m.needsAddress ? `<div class="summary summary--sub"><span>Delivery charges</span><span data-delivery></span></div>` : ""}
      <div class="summary"><span>Total</span><span data-grand>${rupee(grandTotal())}</span></div>
      ${offerProgressHtml(m)}
      ${giftNoteHtml()}
      ${D.kitchens[state.city] && D.kitchens[state.city].address ? `
        <div class="store-addr">${icon("pin")}<div><b>Store address · ${esc(state.city)}</b><span>${esc(D.kitchens[state.city].address)}</span>${D.kitchens[state.city].mapUrl ? `<a class="store-addr__map" href="${esc(D.kitchens[state.city].mapUrl)}" target="_blank" rel="noopener">${icon("external")} Get directions</a>` : ""}</div></div>` : ""}
      <p class="fine">${m.needsAddress
        ? `Delivery charges are calculated after entering the address, based on distance (within ${D.maxKm} km).`
        : "Pick it up yourself, or arrange your own delivery (Porter, Rapido, etc.) from our store."}${!P.upiId ? " Prices are confirmed when we accept your order." : P.payAfter === "placed"
          ? " Pay by UPI right after placing your order."
          : " Prices are confirmed when we accept your order. Pay by UPI once your order is confirmed."}</p>
      <form class="form" novalidate>
        <h3>Order details</h3>
        <div class="field"><label>City</label><div class="seg">${citySeg}</div></div>
        <div class="field"><label>How would you like it?</label><div class="seg">${modeSeg}</div></div>
        <div class="field-row">${f("name", "Your name", "text", 'autocomplete="name" required')}${f("phone", "Phone", "tel", 'autocomplete="tel" inputmode="tel" required')}</div>
        ${m.gift ? `<div class="field-row">${f("recipient", "Recipient's name", "text", "required")}${f("recipientPhone", "Recipient's phone", "tel", 'inputmode="tel" required')}</div>` : ""}
        ${m.needsAddress ? `
          <div class="field">
            <label>${m.gift ? "Recipient's location" : "Delivery location"}</label>
            <div class="loc-actions">
              <button type="button" class="loc-act" data-loc-pin>${icon("pin")} Pin on Map</button>
              <button type="button" class="loc-act loc-act--dash" data-loc-gps>${icon("locate")} My Location</button>
            </div>
          </div>
          <div class="field area-field">
            <label for="f-area">Search area / locality *</label>
            <div class="area-search">${icon("search")}<input id="f-area" name="area" autocomplete="off" placeholder="e.g. Purasaiwakkam, Anna Nagar…" value="${esc(details.area || "")}" required></div>
            <div class="area-results hidden"></div>
          </div>
          <div class="field-row">${f("address", m.gift ? "Recipient's house / flat / street *" : "House / flat / street *", "text", 'autocomplete="street-address" required')}${f("pincode", "Pincode *", "text", 'inputmode="numeric" autocomplete="postal-code" required')}</div>
          ${f("landmark", "Landmark (optional)")}
          <p class="loc-info"></p>
          ${D.vip ? `
          <button type="button" class="vip" data-vip aria-pressed="${!!details.vip}">
            <span class="vip__text"><b>${esc(D.vip.name)}</b><small>${esc(D.vip.tagline)}</small></span>
            <span class="vip__price">${rupee(D.vip.price)}<small>${details.vip ? "Selected" : "Upgrade"}</small></span>
          </button>` : ""}` : ""}
        ${f("date", m.needsAddress ? "Delivery date" : "Pick-up date", "date", `min="${minDate()}" required`)}
        <div class="field"><label>${m.needsAddress ? "Delivery slot" : "Pick-up slot"}</label><div data-slots>${slotsHtml()}</div></div>
        ${f("note", "Anything else? (allergies, occasion…)", "textarea")}
        <p class="error hidden" data-error></p>
      </form>`;
    const foot = `<button class="btn" type="button" data-send>Place order · <span data-grand-btn>${rupee(grandTotal())}</span></button>`;
    const o = openSheet("Your box", body, foot);

    o.addEventListener("input", (e) => {
      if (!e.target.matches("[data-giftnote]")) return;
      details.giftNote = e.target.value;
      store.set("details", details);
      $("[data-giftnote-count]", o).textContent = e.target.value.length;
      $("[data-giftnote-preview]", o).textContent = e.target.value || "Your message will look like this ♡";
    });
    $(".form", o).addEventListener("input", (e) => {
      if (e.target.name) { details[e.target.name] = e.target.value; store.set("details", details); }
      if (e.target.name === "area") {
        // A newly typed area replaces a location picked from the suggestions (not a GPS / map pin).
        if (details.locFrom === "search" && details.loc) {
          details.loc = null;
          details.km = null;
          store.set("details", details);
          updateDeliveryUI(o);
        }
        clearTimeout(areaSearch.timer);
        areaSearch.timer = setTimeout(() => searchArea(o, e.target.value), 300);
      }
      if (e.target.name === "pincode") e.target.value = details.pincode = e.target.value.replace(/\D/g, "").slice(0, 6);
      if (e.target.name === "date") $("[data-slots]", o).innerHTML = slotsHtml();
    });
    if (m.needsAddress) {
      updateDeliveryUI(o);
      // Location from another city, or distance not worked out yet: recalculate.
      if (details.loc && (details.km == null || details.kmFor !== state.city)) setLocation(o, details.loc, { fillAddress: false });
    }
    o.addEventListener("click", (e) => {
      if (e.target.closest("[data-giftnote-open]")) {
        const box = $(".giftnote", o);
        box.classList.add("open");
        e.target.closest("[data-giftnote-open]").textContent = "Edit";
        $("[data-giftnote]", o).focus();
        return;
      }
      if (e.target.closest("[data-loc-gps]")) { useMyLocation(o); return; }
      if (e.target.closest("[data-loc-pin]")) { openPinMap(o); return; }
      const sug = e.target.closest("[data-sug]");
      if (sug) { pickArea(o, +sug.dataset.sug); return; }
      if (!e.target.closest(".area-field")) { const r = $(".area-results", o); if (r) r.classList.add("hidden"); }
      const vip = e.target.closest("[data-vip]");
      if (vip) {
        details.vip = !details.vip;
        store.set("details", details);
        $(".vip__price small", vip).textContent = details.vip ? "Selected" : "Upgrade";
        updateDeliveryUI(o);
        if (details.vip && D.vip.chosen) toast(D.vip.chosen);
        return;
      }
      const slot = e.target.closest("[data-slot]");
      if (slot) {
        details.time = slot.dataset.slot;
        store.set("details", details);
        $$("[data-slot]", o).forEach((b) => b.setAttribute("aria-pressed", b === slot));
        return;
      }
      const tu = e.target.closest("[data-topup]");
      if (tu) {
        const x = topUpPicks(FREE_ABOVE - itemsValue())[+tu.dataset.topup];
        if (!x) return;
        addToCart(x.item.id, x.picks, 1, []);
        track("add_to_cart", { value: x.price, items: [trackLine({ id: x.item.id, picks: x.picks, qty: 1 })] });
        toast(`Added ${x.item.name} · FREE delivery unlocked 🎉`);
        const top = $(".sheet__body", o).scrollTop;
        openCart();
        const nb = $(".overlay .sheet__body");
        if (nb) nb.scrollTop = top;
        return;
      }
      const d = e.target.closest("[data-d]");
      if (d) {
        const line = state.cart[+d.dataset.line];
        line.qty = Math.min(20, line.qty + +d.dataset.d);
        if (line.qty <= 0) state.cart.splice(+d.dataset.line, 1);
        saveCart(); renderCards();
        const top = $(".sheet__body", o).scrollTop;
        openCart();
        const nb = $(".overlay .sheet__body");
        if (nb) nb.scrollTop = top;
        return;
      }
      const sm = e.target.closest("[data-set-mode]");
      const sc = e.target.closest("[data-set-city]");
      if (sm || sc) {
        if (sm) { state.mode = sm.dataset.setMode; store.set("mode", state.mode); }
        if (sc) {
          state.city = sc.dataset.setCity;
          store.set("city", state.city);
          const gone = state.cart.filter((l) => !inCity(findItem(l.id)));
          if (gone.length) {
            state.cart = state.cart.filter((l) => inCity(findItem(l.id)));
            saveCart();
            toast(`${[...new Set(gone.map((l) => findItem(l.id).name))].join(", ")} isn't available in ${state.city}, so it was removed`);
          }
          renderTabs();
          renderCards();
          if ($(".slides")) renderSlider();
        }
        if ($(".mode-chip")) renderModeChip();
        renderCartCount();
        const top = $(".sheet__body", o).scrollTop;
        openCart();
        $(".overlay .sheet__body").scrollTop = top;
        return;
      }
      if (e.target.closest("[data-send]")) sendOrder(o);
    });
  }

  function buildMessage(orderId) {
    const m = S.modes[state.mode];
    const lines = state.cart.flatMap((l, i) => {
      const { item, opts, total } = lineText(l);
      return [
        `${i + 1}. ${item.name} (${opts}) × ${l.qty} = ${rupee(total)}`,
        ...lineAddons(l).map((a) => `   + ${a.name}${a.qty > 1 ? ` × ${a.qty}` : ""}${a.message ? ` ("${a.message}")` : ""} = ${rupee(a.total)}`)
      ];
    });
    const out = [
      `Hi ${S.name}! I'd like to place an order 🍪`,
      ...(orderId ? [`Order ID: ${orderId}`] : []),
      "",
      ...lines,
      "",
      `Item total: ${rupee(cartTotal())}`
    ];
    if (addonsTotal()) out.push(`Add-ons: ${rupee(addonsTotal())}`);
    const q = deliveryQuote();
    if (m.needsAddress) {
      if (q && q.vip) out.push(`Delivery: ${D.vip.name} = ${rupee(q.charge)}`);
      else if (q && q.free) out.push(`Delivery (${q.km.toFixed(1)} km): FREE (offer: orders above ${rupee(FREE_ABOVE)})`);
      else if (!q) out.push("Delivery: to be confirmed (please share the charge)");
      else {
        const dist = `${q.km.toFixed(1)} km${details.kmSource === "approx" ? " (approx.)" : ""}`;
        out.push(q.outside
          ? `Delivery: ${dist}, outside delivery area, please confirm`
          : `Delivery (${dist}): ${rupee(q.charge)}`);
      }
    }
    out.push(`Total: ${rupee(grandTotal())}`);
    out.push(
      "",
      `City: ${state.city}`,
      `Order type: ${m.label}`,
      `Name: ${details.name}`,
      `Phone: ${details.phone}`
    );
    if (m.gift) out.push(`Recipient: ${details.recipient} (${details.recipientPhone})`);
    if (m.needsAddress) out.push(`Address: ${fullAddress()}`, ...(details.landmark ? [`Landmark: ${details.landmark}`] : []));
    if (m.needsAddress && details.loc) out.push(`Location: https://www.google.com/maps?q=${details.loc.lat},${details.loc.lng}`);
    out.push(`${m.needsAddress ? "Delivery" : "Pick-up"} on: ${fmtDate(details.date)}, ${slotLabel(details.time)}`);
    if (details.giftNote && details.giftNote.trim()) out.push(`Gift note: “${details.giftNote.trim()}”`);
    if (details.note) out.push(`Notes: ${details.note}`);
    if (orderId) out.push("", `Track order: ${trackUrl(orderId)}`);
    return out.join("\n");
  }

  /* ---------- Order tracking ---------- */
  const trackUrl = (id) => new URL(`/order?id=${encodeURIComponent(id)}`, location.origin).href;
  const payUrl = (id) => `/payment?id=${encodeURIComponent(id)}`;

  // Saves the order to the database (Vercel). Resolves to the order id, or null when
  // tracking isn't available (e.g. no database configured, or a static-only host).
  async function createOrder() {
    const m = S.modes[state.mode];
    const q = m.needsAddress ? deliveryQuote() : null;
    const payload = {
      // Add-ons travel as their own lines, right after their product, so the dashboard and order page list them.
      items: state.cart.flatMap((l) => {
        const { item, opts, total } = lineText(l);
        return [
          { name: item.name, options: opts, qty: l.qty, price: total },
          ...lineAddons(l).map((a) => ({ name: `Add-on: ${a.name}`, options: a.message ? `“${a.message}”` : "", qty: a.qty, price: a.total }))
        ];
      }),
      // What's in the box, so the server can price it from the menu itself.
      lines: state.cart.map((l) => ({ id: l.id, picks: l.picks, qty: l.qty, addons: (l.addons || []).map((x) => ({ id: x.id, qty: x.qty, text: x.text || "" })) })),
      subtotal: cartTotal() + addonsTotal(),
      delivery: q ? { km: q.km != null ? +q.km.toFixed(1) : 0, charge: q.charge, outside: q.outside, vip: !!q.vip, free: !!q.free } : m.needsAddress ? { km: 0, charge: null, outside: false } : null,
      total: grandTotal(),
      city: state.city,
      mode: state.mode,
      customer: { name: details.name, phone: details.phone },
      recipient: m.gift ? { name: details.recipient, phone: details.recipientPhone } : null,
      address: m.needsAddress ? fullAddress() : "",
      landmark: m.needsAddress ? details.landmark : "",
      loc: m.needsAddress ? details.loc || null : null,
      date: details.date,
      time: details.time,
      giftNote: (details.giftNote || "").trim(),
      note: details.note
    };
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch("api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      const { id } = await res.json();
      return id || null;
    } catch (e) { return null; }
  }

  function rememberOrder(id) {
    const list = store.get("orders", []).filter((o) => o.id !== id);
    list.unshift({ id, at: Date.now(), total: grandTotal(), items: cartQty() });
    store.set("orders", list.slice(0, 20));
  }

  function showSendSheet(msg, orderId, payNow) {
    const how = S.whatsapp ? "WhatsApp" : "Instagram";
    const chat = S.whatsapp
      ? `<button class="btn btn--chat" type="button" data-final-send>${icon("whatsapp")} Chat with us on WhatsApp</button>`
      : `<button class="btn btn--chat" type="button" data-final-send>${icon("instagram")} Chat with us on Instagram</button>`;
    const head = `
        <div class="sent__icon">${icon(orderId ? "check" : "heart")}</div>
        <h3>${orderId ? "Almost done!" : "One last step"}</h3>
        ${orderId ? `<p class="sent__id">Order ID <b>${esc(orderId)}</b></p>` : ""}`;
    let o;
    if (orderId && payNow) {
      // Pay first; chatting (with the order details filled in) is optional.
      o = openSheet("Your order", `
        <div class="sent">${head}
          <div class="sent__actions">
            <a class="btn" href="${esc(payUrl(orderId))}" data-go-pay>${icon("upi")} Pay now &amp; track your order</a>
            <p class="fine">Complete your payment and track your order online.</p>
            ${chat}
            <p class="fine">Have a question or need help? Chat with us before making payment.</p>
          </div>
        </div>`);
    } else {
      o = openSheet("Your order", `
        <div class="sent">${head}
          <p class="fine">Send your order to us on ${how} and Zeen will confirm it.
            ${orderId ? `Your order page updates as soon as it's confirmed${P.upiId ? ", and that's where you'll pay by UPI" : ""}.` : ""}</p>
          ${orderId ? `<a class="sent__track" href="${esc(trackUrl(orderId))}">${icon("receipt")} View order status</a>` : ""}
        </div>`, S.whatsapp
        ? `<button class="btn btn--wa" type="button" data-final-send>${icon("whatsapp")} Send order on WhatsApp</button>`
        : `<button class="btn btn--ig" type="button" data-final-send>${icon("instagram")} Copy order &amp; open Instagram</button>`);
    }
    // The order is placed: start the next one fresh, whichever button the customer taps.
    const done = () => {
      state.cart = [];
      saveCart();
      renderCards();
      // One-off choices shouldn't carry over to the next order.
      details.vip = false;
      details.note = "";
      details.giftNote = "";
      store.set("details", details);
      lastPlaced = null;
      store.set("lastPlaced", null);
    };
    $("[data-final-send]", o).addEventListener("click", () => { deliverMessage(msg); done(); });
    const pay = $("[data-go-pay]", o);
    if (pay) pay.addEventListener("click", done);
  }

  function deliverMessage(msg) {
    if (S.whatsapp) {
      window.open(`https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
      return;
    }
    const open = () => window.open(igDm, "_blank", "noopener");
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(msg).then(() => {
        toast("Order copied! Paste it in our Instagram DM");
        setTimeout(open, 900);
      }, () => fallbackCopy(msg, open));
    } else fallbackCopy(msg, open);
  }

  const fullAddress = () => [details.address, details.area].map((x) => (x || "").trim()).filter(Boolean).join(", ") + (details.pincode ? ` – ${details.pincode}` : "");

  async function sendOrder(o) {
    const m = S.modes[state.mode];
    const err = $("[data-error]", o);
    const missing = [];
    if (!details.name.trim()) missing.push("name");
    if (!/^[+\d][\d\s-]{7,}$/.test(details.phone.trim())) missing.push("a valid phone number");
    if (m.gift && !details.recipient.trim()) missing.push("recipient's name");
    if (m.gift && !/^[+\d][\d\s-]{7,}$/.test(details.recipientPhone.trim())) missing.push("a valid recipient's phone number");
    if (m.needsAddress) {
      if (!details.area.trim()) missing.push("your area / locality");
      else if (!details.loc && !mapsDown) missing.push("your area from the suggestions (or use My Location / Pin on Map)");
      if (!details.address.trim()) missing.push("house / flat / street");
      if (!/^\d{6}$/.test(details.pincode || "")) missing.push("a 6-digit pincode");
    }
    if (!missing.length && m.needsAddress && details.loc && !deliveryQuote()) {
      err.textContent = "Still calculating the delivery distance. Please try again in a second.";
      err.classList.remove("hidden");
      return;
    }
    if (!details.date) missing.push("date");
    else if (closedOn(details.date)) missing.push(`a date from ${fmtDate(minDate())} (${closedText(details.date).replace(/^Our/, "our")})`);
    else if (unavailableItems(details.date).length) missing.push(`another date (${unavailableItems(details.date).map((i) => i.name).join(" and ")} isn't available on ${fmtDate(details.date)})`);
    else if (details.date < minDate()) {
      const slow = slowItems();
      missing.push(`a date from ${fmtDate(minDate())}${slow.length ? ` (${slow.map((i) => i.name).join(" and ")} ${slow.length > 1 ? "need" : "needs"} a day to prepare)` : ""}`);
    }
    else if (!allSlots().some((t) => slotOpen(details.date, t))) missing.push("another date (no slots left for this day)");
    else if (!details.time || !allSlots().includes(details.time)) missing.push("a time slot");
    else if (!slotOpen(details.date, details.time)) missing.push(`a later time slot (we need about ${(S.orderInfo && S.orderInfo.prepHours) || 2} hours to prepare)`);
    if (missing.length) {
      err.textContent = "Please add " + missing.join(", ") + ".";
      err.classList.remove("hidden");
      err.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    err.classList.add("hidden");
    const btn = $("[data-send]", o);
    btn.disabled = true;
    btn.textContent = "Placing your order…";
    // Same cart and details as an order placed a moment ago (e.g. the customer closed the
    // "Almost done" screen and tapped Place order again): reuse it instead of a duplicate.
    const sig = JSON.stringify([state.cart, state.mode, state.city, details, grandTotal()]);
    let id = lastPlaced && lastPlaced.sig === sig && Date.now() - lastPlaced.at < 30 * 60 * 1000 ? lastPlaced.id : null;
    if (!id) {
      id = await createOrder();
      if (id) { lastPlaced = { sig, id, at: Date.now() }; store.set("lastPlaced", lastPlaced); rememberOrder(id); }
      // Counted once per order (a re-sent order reuses its id above and isn't counted again).
      track("purchase", { ...trackCart(), value: grandTotal(), transaction_id: id || undefined });
    }
    // Pay straight away, unless the delivery charge still has to be confirmed on chat.
    const q = S.modes[state.mode].needsAddress ? deliveryQuote() : { charge: 0 };
    const payNow = P.payAfter === "placed" && (upiActive() || !!P.qrImage) && !!q && q.charge != null;
    showSendSheet(buildMessage(id), id, payNow);
    if (document.body.dataset.page === "menu") go(id ? `/proceed-to-payment?id=${encodeURIComponent(id)}` : "/proceed-to-payment");
  }
  let lastPlaced = store.get("lastPlaced", null);

  function fallbackCopy(msg, then) {
    const ta = document.createElement("textarea");
    ta.value = msg;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { /* ignore */ }
    ta.remove();
    if (ok) { toast("Order copied! Paste it in our Instagram DM"); setTimeout(then, 900); }
    else {
      openSheet("Copy your order", `<p class="fine">Copy this message and send it to us on Instagram.</p><div class="field"><textarea readonly style="min-height:260px">${esc(msg)}</textarea></div>`,
        `<a class="btn btn--ig" href="${igDm}" target="_blank" rel="noopener">${icon("instagram")} Open Instagram DM</a>`);
    }
  }

  /* ---------- Order status page ---------- */
  const STEPS = ["placed", "confirmed", "baking", "ready", "completed"];
  function statusInfo(order) {
    const pickup = order.mode === "pickup";
    return {
      placed: { icon: "clock", label: "Order received", text: P.payAfter === "placed" && P.upiId ? "We've got your order! Pay below to confirm it, and Zeen will get baking." : "We've got your order! Zeen will confirm it on chat shortly." },
      confirmed: { icon: "check", label: "Confirmed", text: "Yay! Your order is confirmed and on our baking schedule." },
      baking: { icon: "flame", label: "Baking", text: "Your treats are in the oven right now. Smells amazing in here." },
      ready: pickup
        ? { icon: "bag", label: "Ready for pick-up", text: "Your order is packed and ready. See you soon!" }
        : { icon: "truck", label: "Out for delivery", text: "Your order is on its way to you." },
      completed: pickup
        ? { icon: "heart", label: "Picked up", text: `Enjoy every bite! Tag us @${S.instagram} 💗` }
        : { icon: "heart", label: "Delivered", text: `Enjoy every bite! Tag us @${S.instagram} 💗` },
      cancelled: { icon: "x", label: "Cancelled", text: "This order was cancelled. Message us if this is unexpected." }
    }[order.status] || { icon: "clock", label: order.status, text: "" };
  }
  const fmtTime = (t) => new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  const fmtDate = (d) => (d ? new Date(d + "T00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "");
  const orderTotal = (o) => (o.finalTotal != null ? o.finalTotal : o.total);

  function orderDetailsHtml(o) {
    const pickup = o.mode === "pickup";
    const rows = o.items.map((i) => `
      <div class="track-item"><span>${i.qty} × ${esc(i.name)}<small>${esc(i.options)}</small></span><b>${rupee(i.price)}</b></div>`).join("");
    const d = o.delivery;
    return `
      ${rows}
      <div class="summary summary--sub"><span>Subtotal</span><span>${rupee(o.subtotal)}</span></div>
      ${d ? `<div class="summary summary--sub"><span>${d.vip && S.delivery.vip ? esc(S.delivery.vip.name) : `Delivery${d.km ? ` (${d.km} km)` : ""}`}</span><span>${d.charge == null ? "To be confirmed" : d.free || (d.charge === 0 && !d.vip) ? "FREE" : rupee(d.charge)}</span></div>` : ""}
      <div class="summary"><span>${o.finalTotal != null ? "Final total" : "Total"}</span><span>${rupee(orderTotal(o))}</span></div>
      <dl class="track-meta">
        <div><dt>${pickup ? "Pick-up" : "Delivery"}</dt><dd>${esc(fmtDate(o.date))}${o.time ? " · " + esc(slotLabel(o.time)) : ""} · ${esc(o.city)}</dd></div>
        <div><dt>Name</dt><dd>${esc(o.customer.name)} · ${esc(o.customer.phone)}</dd></div>
        ${o.recipient ? `<div><dt>Gift for</dt><dd>${esc(o.recipient.name)} · ${esc(o.recipient.phone)}</dd></div>` : ""}
        ${o.address ? `<div><dt>Address</dt><dd>${esc(o.address)}${o.landmark ? ", " + esc(o.landmark) : ""}</dd></div>` : ""}
        ${o.giftNote ? `<div><dt>Gift note</dt><dd>“${esc(o.giftNote)}”</dd></div>` : ""}
        ${o.note ? `<div><dt>Notes</dt><dd>${esc(o.note)}</dd></div>` : ""}
      </dl>`;
  }

  function initOrder() {
    const root = $("#order");
    const id = (new URLSearchParams(location.search).get("id") || "").toUpperCase();
    if (!id) return renderMyOrders(root);
    let last = null, timer = null;

    async function load() {
      try {
        const res = await fetch(`api/orders?id=${encodeURIComponent(id)}`, { cache: "no-store" });
        if (res.status === 404) return renderError(root, "We couldn't find that order. Please check the link, or message us.");
        if (!res.ok) throw new Error();
        const o = await res.json();
        if (last && last.status !== o.status) notifyStatus(o);
        if (!last || last.updatedAt !== o.updatedAt) renderOrder(root, o);
        last = o;
      } catch (e) {
        if (!last) renderError(root, "Order tracking isn't available right now. Please message us for an update.");
      }
    }
    load();
    const tick = () => { clearTimeout(timer); timer = setTimeout(async () => { if (!document.hidden) await load(); tick(); }, 20000); };
    tick();
    document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });
    root.addEventListener("click", (e) => {
      if (e.target.closest("[data-notify]")) enableNotifications(root);
      if (e.target.closest("[data-refresh]")) { load(); toast("Updated"); }
      const c = e.target.closest("[data-copy-text]");
      if (c) navigator.clipboard.writeText(c.dataset.copyText).then(() => toast("UPI ID copied"), () => prompt("UPI ID:", c.dataset.copyText));
      // Opening the UPI app, copying the UPI ID or showing the QR = about to pay: let Zeen know.
      if (last && (e.target.closest(".btn--upi, .pay__app, .pay__save") || c || (e.target.closest(".pay__more summary") && !e.target.closest(".pay--submitted")))) signalPaying(last);
    });
    root.addEventListener("submit", async (e) => {
      const form = e.target.closest("[data-pay-form]");
      if (!form) return;
      e.preventDefault();
      const err = $("[data-pay-error]", form);
      const btn = $("button[type=submit]", form);
      btn.disabled = true;
      try {
        const res = await fetch("api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "payment", id, ref: form.ref.value, amount: last ? amountDue(last) : undefined })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Couldn't submit. Please try again.");
        last = data;
        renderOrder(root, data);
        go(`/thank-you?id=${encodeURIComponent(id)}`);
        toast("Thanks! Now tap “Send payment confirmation” to let Zeen know");
        const tell = $(".pay--submitted .btn", root);
        if (tell) tell.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (ex) {
        err.textContent = ex.message;
        err.classList.remove("hidden");
        btn.disabled = false;
      }
    });
  }

  /* ---------- UPI payment ---------- */
  const P = S.payment || {};
  const upiActive = () => /^[\w.-]+@[\w.-]+$/.test(P.upiId || "");
  const amountDue = (o) => Math.ceil((orderTotal(o) * (P.advancePercent || 100)) / 100);
  const paymentOf = (o) => o.payment || { status: "unpaid", ref: "" };
  function canPay(o) {
    if (o.status === "cancelled") return false;
    if (o.status !== "placed") return true;
    if (P.payAfter !== "placed") return false;
    // Delivery charge still to be confirmed (far away, or maps were down): wait for Zeen's final total.
    return !(o.delivery && o.delivery.charge == null && o.finalTotal == null);
  }
  function upiLink(o) {
    const q = new URLSearchParams({ pa: P.upiId, pn: P.payeeName || S.name, am: amountDue(o).toFixed(2), cu: "INR", tn: `${S.name} ${o.id}` });
    return "upi://pay?" + q.toString().replace(/\+/g, "%20").replace(/%40/g, "@");
  }

  let payingSent = 0;
  function signalPaying(o) {
    if (Date.now() - payingSent < 3 * 60 * 1000 || paymentOf(o).status !== "unpaid" || !canPay(o)) return;
    payingSent = Date.now();
    fetch("api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "paying", id: o.id, amount: amountDue(o) }),
      keepalive: true // the page may switch to the UPI app straight away
    }).catch(() => {});
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = src;
      el.onload = resolve;
      el.onerror = reject;
      document.head.appendChild(el);
    });
  }

  function paymentHtml(o) {
    if (!P.upiId && !P.qrImage) return "";
    const pay = paymentOf(o);
    const amt = amountDue(o);
    const partial = (P.advancePercent || 100) < 100;
    const label = partial ? `${rupee(amt)} advance <small>(${P.advancePercent}% of ${rupee(orderTotal(o))})</small>` : rupee(amt);
    if (o.status === "cancelled") {
      return pay.status === "refunded" ? `<section class="pay pay--paid"><div class="pay__head">${icon("check")}<div><h2>Refunded</h2><p>${label} has been refunded to you.</p></div></div></section>` : "";
    }
    if (pay.status === "paid") {
      return `<section class="pay pay--paid"><div class="pay__head">${icon("check")}<div><h2>Paid</h2><p>${label} received. Thank you!</p></div></div></section>`;
    }
    const refForm = (cta) => `
      <form class="pay__form" data-pay-form>
        <label for="pay-ref">${cta}</label>
        <div class="loc-search">
          <input id="pay-ref" name="ref" inputmode="text" autocomplete="off" placeholder="UPI transaction ID / UTR" value="${esc(pay.ref || "")}" required>
          <button class="btn" type="submit" style="flex:none">Submit</button>
        </div>
        <p class="error hidden" data-pay-error></p>
      </form>`;
    if (pay.status === "submitted") {
      // One tap to tell Zeen on WhatsApp (or Instagram) that the payment is done.
      const msg = `Hi ${S.name}! I've paid ${rupee(amt)} for order ${o.id}.\nUPI ref / UTR: ${pay.ref}\n${trackUrl(o.id)}`;
      const tell = S.whatsapp
        ? `<a class="btn btn--wa" href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${icon("whatsapp")} Send payment confirmation on WhatsApp</a>`
        : `<a class="btn btn--ig" href="${igDm}" target="_blank" rel="noopener">${icon("instagram")} Tell us on Instagram</a>`;
      return `<section class="pay pay--submitted">
        <div class="pay__head">${icon("clock")}<div><h2>Payment submitted</h2><p>${label} · Ref <b>${esc(pay.ref)}</b><br>Send us a quick confirmation so Zeen can verify it right away.</p></div></div>
        ${tell}
        <details class="pay__more"><summary>Entered the wrong ID?</summary>${refForm("Correct transaction ID")}</details>
      </section>`;
    }
    if (!canPay(o)) {
      return `<section class="pay pay--wait"><div class="pay__head">${icon("upi")}<div><h2>Pay by UPI</h2><p>${P.payAfter === "placed" ? `Zeen will confirm your delivery charge on chat, then you can pay ${label} here.` : `You can pay ${label} here as soon as Zeen confirms your order.`}</p></div></div></section>`;
    }
    if (!upiActive() && !P.qrImage) {
      return `<section class="pay pay--wait"><div class="pay__head">${icon("upi")}<div><h2>Pay ${label}</h2><p>Online UPI payment isn't active yet. Zeen will share payment details on chat.</p></div></div></section>`;
    }
    const mobile = matchMedia("(pointer: coarse)").matches;
    const upiBtn = (cls, text) => (upiActive() ? `<a class="btn ${cls}" href="${esc(upiLink(o))}">${icon("upi")} ${text}</a>` : "");
    const upiId = upiActive() ? `<div class="pay__id"><span>UPI ID <b>${esc(P.upiId)}</b></span><button class="chip-btn" type="button" data-copy-text="${esc(P.upiId)}">${icon("copy")} Copy</button></div>` : "";
    if (P.qrImage) {
      // Zeen's own QR is the main way to pay (it works in every UPI app); the app link is a backup.
      return `
      <section class="pay">
        <div class="pay__head">${icon("upi")}<div><h2>Pay ${label}</h2><p>Scan the QR with any UPI app, then enter the transaction ID below so Zeen can verify it.</p></div></div>
        <div class="pay__qr-wrap">
          <img class="pay__qr-img pay__qr-img--card" src="${esc(P.qrImage)}" alt="UPI QR code for ${esc(P.payeeName || S.name)}">
          <a class="${mobile ? "btn" : "chip-btn"} pay__save" href="${esc(P.qrImage)}" download="Sweetly-Yours-UPI-QR.jpg">${icon("download")} Save QR</a>
        </div>
        <ol class="pay__steps">
          <li>${mobile ? "Save the QR, open GPay / PhonePe / Paytm and choose <b>scan from gallery</b> (or scan it from another phone)." : "Scan the QR with GPay / PhonePe / Paytm on your phone."}</li>
          <li>Enter <b>${rupee(amt)}</b> and add <b>${esc(o.id)}</b> in the note.</li>
          <li>Enter the UPI transaction ID below.</li>
        </ol>
        ${upiId}
        ${upiBtn("btn--light pay__app", "Or open your UPI app with the amount filled in")}
        ${refForm("Paid? Enter the UPI transaction ID / UTR")}
      </section>`;
    }
    const qr = `<div class="pay__qr" data-qr></div><p class="fine">Scan with any UPI app. The amount is filled in.</p>`;
    return `
      <section class="pay">
        <div class="pay__head">${icon("upi")}<div><h2>Pay ${label}</h2><p>Pay by UPI, then enter the transaction ID below so Zeen can verify it.</p></div></div>
        ${upiBtn("btn--upi", "Pay with GPay / PhonePe / Paytm")}
        ${mobile && upiActive() ? `<details class="pay__more"><summary>Show QR code</summary>${qr}</details>` : `<div class="pay__qr-wrap">${qr}</div>`}
        ${upiId}
        ${refForm("Paid? Enter the UPI transaction ID / UTR")}
      </section>`;
  }

  async function drawQr(root, o) {
    const el = $("[data-qr]", root);
    if (!el || !upiActive()) return;
    try {
      if (!window.QRCode) await loadScript("https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js");
      el.innerHTML = "";
      new window.QRCode(el, { text: upiLink(o), width: 200, height: 200, colorDark: "#3f2018", colorLight: "#ffffff" });
    } catch (e) {
      el.innerHTML = `<p class="fine">QR code couldn't load. Use the UPI ID below.</p>`;
    }
  }

  function renderOrder(root, o) {
    const info = statusInfo(o);
    const reached = new Map(o.history.map((h) => [h.status, h.at]));
    const idx = STEPS.indexOf(o.status);
    const steps = o.status === "cancelled" ? "" : `
      <ol class="steps">${STEPS.map((st, i) => {
        const si = statusInfo({ ...o, status: st });
        const cls = i < idx ? "done" : i === idx ? "current" : "";
        return `<li class="${cls}"><span class="steps__dot">${icon(i <= idx ? "check" : si.icon)}</span>
          <span class="steps__label">${esc(si.label)}${reached.has(st) ? `<small>${fmtTime(reached.get(st))}</small>` : ""}</span></li>`;
      }).join("")}</ol>`;
    const canNotify = "Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied" && !["completed", "cancelled"].includes(o.status);
    const contact = S.whatsapp
      ? `<a class="btn btn--wa" href="https://wa.me/${S.whatsapp}?text=${encodeURIComponent(`Hi! About my order ${o.id}`)}" target="_blank" rel="noopener">${icon("whatsapp")} Message us</a>`
      : `<a class="btn btn--ig" href="${igDm}" target="_blank" rel="noopener">${icon("instagram")} Message us</a>`;
    root.innerHTML = `
      <section class="track-status track-status--${esc(o.status)}">
        <div class="track-status__icon">${icon(info.icon)}</div>
        <p class="track-status__id">Order ${esc(o.id)}</p>
        <h1>${esc(info.label)}</h1>
        <p>${esc(info.text)}</p>
        ${o.ownerNote ? `<blockquote class="owner-note"><b>A note from Zeen</b>${esc(o.ownerNote)}</blockquote>` : ""}
      </section>
      ${paymentHtml(o)}
      ${steps}
      <div class="track-actions">
        ${canNotify ? `<button class="chip-btn" type="button" data-notify>${icon("bell")} Notify me on this device</button>` : ""}
        <button class="chip-btn" type="button" data-refresh>${icon("refresh")} Refresh</button>
      </div>
      <section class="track-card">
        <h2>Order details</h2>
        <p class="fine">Placed ${fmtTime(o.createdAt)}</p>
        ${orderDetailsHtml(o)}
      </section>
      <div class="track-foot">${contact}<a class="btn btn--light" href="/menu">Order something else</a></div>
      <p class="fine" style="text-align:center;margin-top:14px">This page updates automatically. Bookmark it to check back anytime.</p>`;
    document.title = `${info.label} · Order ${o.id} · ${S.name}`;
    drawQr(root, o);
  }

  function renderError(root, msg) {
    root.innerHTML = `<section class="track-status track-status--cancelled"><div class="track-status__icon">${icon("receipt")}</div><h1>Hmm…</h1><p>${esc(msg)}</p></section>
      <div class="track-foot"><a class="btn" href="/menu">Back to the menu</a></div>`;
  }

  function renderMyOrders(root) {
    const list = store.get("orders", []);
    root.innerHTML = `
      <h1 class="page-title">My orders</h1>
      ${list.length ? `<p class="page-sub">Orders placed from this device.</p>
        <div class="my-orders">${list.map((o) => `
          <a class="my-order" href="/order?id=${encodeURIComponent(o.id)}">
            <span>${icon("receipt")}</span>
            <span class="my-order__main"><b>${esc(o.id)}</b><small>${fmtTime(o.at)} · ${o.items} item${o.items > 1 ? "s" : ""} · ${rupee(o.total)}</small></span>
            ${icon("right")}
          </a>`).join("")}</div>`
        : `<p class="page-sub">No orders from this device yet. If you have an order link from us, open it to see your order status.</p>
           <a class="btn" href="/menu" style="display:inline-flex;flex:none">Browse the menu</a>`}`;
  }

  async function enableNotifications(root) {
    try {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
        toast("We'll notify you here while this page is open");
        const b = $("[data-notify]", root);
        if (b) b.remove();
      }
    } catch (e) { /* unsupported */ }
  }

  async function notifyStatus(o) {
    const info = statusInfo(o);
    toast(`${info.label}! ${info.text}`);
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const opts = { body: info.text, icon: "assets/img/logo.png", badge: "assets/img/favicon.png", tag: o.id, data: { url: location.href } };
    try {
      const reg = "serviceWorker" in navigator && (await navigator.serviceWorker.getRegistration());
      if (reg) reg.showNotification(`${info.label} · ${S.name}`, opts);
      else new Notification(`${info.label} · ${S.name}`, opts);
    } catch (e) { /* notifications unsupported */ }
  }

  /* ---------- Gallery page ---------- */
  function initGallery() {
    const g = $(".gallery");
    g.innerHTML = S.gallery.map((src) => `<button type="button" data-src="${esc(src)}"><img src="${esc(src)}"${focus(src)} alt="" loading="lazy"></button>`).join("");
    g.addEventListener("click", (e) => {
      const b = e.target.closest("[data-src]");
      if (!b) return;
      const lb = document.createElement("div");
      lb.className = "lightbox";
      lb.innerHTML = `<button class="close-btn" type="button" aria-label="Close">${icon("x")}</button><img src="${esc(b.dataset.src)}" alt="">`;
      lb.addEventListener("click", () => lb.remove());
      document.body.appendChild(lb);
    });
    $$("[data-ig]").forEach((a) => { a.href = igUrl; });
  }

  // Shared with the owner dashboard (js/admin.js).
  window.SY = { $, $$, icon, esc, rupee, toast, store, statusInfo, orderDetailsHtml, fmtTime, fmtDate, orderTotal, trackUrl, hydrateIcons, STEPS, slotLabel, slotMinutes, amountDue, paymentOf, canPay, upiActive };

  /* ---------- Boot ---------- */
  // If something on the page breaks, customers still get a way to order: a bar with a WhatsApp link.
  function showRescue() {
    if (document.querySelector(".rescue") || document.body.dataset.page === "admin") return;
    const bar = document.createElement("div");
    bar.className = "rescue";
    bar.setAttribute("role", "alert");
    const chat = S.whatsapp ? `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(`Hi ${S.name}! I'd like to place an order 🍪`)}` : igUrl;
    bar.innerHTML = `<span>Something didn't load properly. You can still order with us directly.</span><a href="${esc(chat)}" target="_blank" rel="noopener">${S.whatsapp ? "Order on WhatsApp" : "Message us"}</a><button type="button" aria-label="Close">×</button>`;
    bar.querySelector("button").addEventListener("click", () => { bar.hidden = true; });
    document.body.appendChild(bar);
  }
  // Each part of the page starts on its own, so one failing (say, the gallery) doesn't stop the rest.
  const safely = (name, fn) => {
    try { fn(); } catch (e) { console.error(`[${name}]`, e); showRescue(); }
  };
  // Errors from our own code later on (not from Google, Meta or other outside scripts).
  window.addEventListener("error", (e) => { if (/\/js\/(app|config|areas)\.js/.test(e.filename || "")) showRescue(); });

  document.addEventListener("DOMContentLoaded", () => {
    safely("icons", hydrateIcons);
    safely("offer bar", renderOfferBar);
    safely("footer", renderFooter);
    const page = document.body.dataset.page;
    if (page === "landing") safely("home", initLanding);
    if (page === "menu") safely("menu", initMenu);
    if (page === "gallery") safely("gallery", initGallery);
    if (page === "order") safely("order", initOrder);
    safely("links", () => {
      $$("[data-ig]").forEach((a) => { a.href = igUrl; });
      $$("[data-fb]").forEach((a) => { if (S.facebook) a.href = S.facebook; else a.hidden = true; });
    });
    safely("cart", renderCartCount);
  });
})();
