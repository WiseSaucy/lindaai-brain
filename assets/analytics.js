/* LindaAI store — conversion tracking.
   GA4 runs on every page. Meta Pixel turns on when META_PIXEL_ID is filled in
   (and the Pixel hosts are added to the CSP on index.html and lite.html). */
(function () {
  var GA4_ID = 'G-741HW7WTKZ';
  var META_PIXEL_ID = '';

  var PRICES = { bronze: 500, silver: 1000, gold: 1500, platinum: 3000 };
  var params = new URLSearchParams(window.location.search);
  var tier = (params.get('tier') || '').toLowerCase();
  var value = PRICES[tier];
  var page = window.location.pathname.split('/').pop() || 'index.html';

  // GA4
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', GA4_ID);

  // Meta Pixel (off until an ID is set)
  if (META_PIXEL_ID) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', META_PIXEL_ID);
    window.fbq('track', 'PageView');
  }
  function fb(event, data) { if (window.fbq) window.fbq('track', event, data); }

  var item = tier && value ? [{ item_id: tier, item_name: 'LindaAI ' + tier.charAt(0).toUpperCase() + tier.slice(1), price: value, quantity: 1 }] : [];

  // Checkout page: viewing a tier, then clicking the Paddle button
  if (page === 'checkout.html' && value) {
    gtag('event', 'view_item', { currency: 'USD', value: value, items: item });
    fb('ViewContent', { currency: 'USD', value: value, content_ids: [tier], content_type: 'product' });
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('#checkout-button')) {
        gtag('event', 'begin_checkout', { currency: 'USD', value: value, items: item });
        fb('InitiateCheckout', { currency: 'USD', value: value, content_ids: [tier], content_type: 'product' });
      }
    });
  }

  // Thank-you page: Paddle sends buyers here after payment. Count it once per tab.
  if (page === 'thank-you.html' && value) {
    var key = 'linda_purchase_' + tier;
    try {
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        gtag('event', 'purchase', { transaction_id: tier + '-' + Date.now(), currency: 'USD', value: value, items: item });
        fb('Purchase', { currency: 'USD', value: value, content_ids: [tier], content_type: 'product' });
      }
    } catch (err) { /* storage blocked: skip rather than double-count */ }
  }

  // Free trial signups (home page trial form and Lite page form)
  document.addEventListener('submit', function (e) {
    var id = e.target && e.target.id;
    if (id === 'trial-form' || id === 'lite-form') {
      gtag('event', 'sign_up', { method: id === 'lite-form' ? 'lite' : 'trial' });
      fb('Lead');
    }
  });
})();
