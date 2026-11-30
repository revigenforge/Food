/*
 * Marketing tracking: Google Tag Manager, Google Analytics 4 and Meta Pixel.
 * Loaded in the <head> of the customer pages only (never on the owner dashboard).
 * Tags added inside GTM are managed by the marketing team; GA4 and the Pixel are set up here,
 * so they shouldn't be added again inside GTM (that would count every visit twice).
 *
 * Shop events (window.syTrack, called from js/app.js):
 *   view_item / ViewContent, add_to_cart / AddToCart, begin_checkout / InitiateCheckout,
 *   purchase / Purchase (when an order is placed). Values are in INR.
 */
(function () {
  var GTM_ID = "GTM-5MBJM82P";
  var GA4_ID = "G-JRQDDJSJTQ";
  var PIXEL_ID = "1711631177043809";

  var w = window, d = document;
  function load(src) {
    var s = d.createElement("script");
    s.async = true;
    s.src = src;
    d.head.appendChild(s);
  }

  // Google Tag Manager
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
  load("https://www.googletagmanager.com/gtm.js?id=" + GTM_ID);

  // Google Analytics 4
  w.gtag = w.gtag || function () { w.dataLayer.push(arguments); };
  w.gtag("js", new Date());
  w.gtag("config", GA4_ID);
  load("https://www.googletagmanager.com/gtag/js?id=" + GA4_ID);

  // Meta Pixel
  if (!w.fbq) {
    var n = (w.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); });
    if (!w._fbq) w._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    load("https://connect.facebook.net/en_US/fbevents.js");
  }
  w.fbq("init", PIXEL_ID);
  w.fbq("track", "PageView");

  // Shop events: GA4 recommended e-commerce names + the matching Meta Pixel events.
  var PIXEL = { view_item: "ViewContent", add_to_cart: "AddToCart", begin_checkout: "InitiateCheckout", purchase: "Purchase" };
  w.syTrack = function (name, data) {
    try {
      data = data || {};
      var items = (data.items || []).map(function (i) {
        return { item_id: i.id, item_name: i.name, item_variant: i.variant || "", price: i.price, quantity: i.quantity || 1 };
      });
      var ecommerce = { currency: "INR", value: data.value || 0, items: items };
      if (data.transaction_id) ecommerce.transaction_id = data.transaction_id;
      w.dataLayer.push({ ecommerce: null });
      w.dataLayer.push({ event: name, ecommerce: ecommerce });
      w.gtag("event", name, ecommerce);
      if (PIXEL[name]) {
        w.fbq("track", PIXEL[name], {
          currency: "INR",
          value: data.value || 0,
          content_type: "product",
          content_ids: items.map(function (i) { return i.item_id; }),
          contents: items.map(function (i) { return { id: i.item_id, quantity: i.quantity }; }),
          num_items: items.reduce(function (n, i) { return n + i.quantity; }, 0)
        }, data.transaction_id ? { eventID: data.transaction_id } : undefined);
      }
    } catch (e) { /* tracking must never break the shop */ }
  };
})();
