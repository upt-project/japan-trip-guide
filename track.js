// track.js - GA4 custom events for product CTAs, affiliate links and subscribe links.
// One delegated listener; links opt in with data-track attributes.
// Every event carries link_url so the exact destination is identifiable.
// Diagnostic mode: append ?ga_debug=1 to any page URL and that page's events
// are sent with debug_mode, so they appear in GA4 DebugView. Normal visitors
// are unaffected.
if (location.search.indexOf('ga_debug=1') > -1 && typeof gtag === 'function') {
  gtag('config', 'G-9BP8M7MGV9', { debug_mode: true });
}
document.addEventListener('click', function (e) {
  var a = e.target.closest('a[data-track]');
  if (!a || typeof gtag !== 'function') return;
  var page = location.pathname.split('/').pop().replace('.html', '') || 'index';
  var debug = location.search.indexOf('ga_debug=1') > -1;
  function send(name, params) {
    params.link_url = a.href;
    params.transport_type = 'beacon';
    if (debug) params.debug_mode = true;
    gtag('event', name, params);
  }
  if (a.dataset.track === 'cta') send('cta_click', {
    product: a.dataset.product, placement: a.dataset.placement, page: page,
    checkout: a.href.indexOf('payhip') > -1 ? 'payhip' : 'stripe' });
  if (a.dataset.track === 'affiliate') send('affiliate_click', {
    provider: a.dataset.provider, experience: a.dataset.experience, page: page });
  if (a.dataset.track === 'subscribe') send('subscribe_click', {
    placement: a.dataset.placement, page: page });
});

// Funnel measurement (2026-12-14): top -> category -> article -> product/Substack.
// Sends funnel_click with a step parameter; existing cta_click / affiliate_click /
// subscribe_click events above are unchanged.
document.addEventListener('click', function (e) {
  var a = e.target.closest('a[href]');
  if (!a || typeof gtag !== 'function') return;
  var page = location.pathname.split('/').pop().replace('.html', '') || 'index';
  var cats = ['destinations','trip-planning','transportation','money-payments','food-culture','connectivity-booking'];
  var debug = location.search.indexOf('ga_debug=1') > -1;
  var step = null, dest = '';
  try { dest = new URL(a.href).pathname.split('/').pop().replace('.html',''); } catch (err) {}
  if (page === 'index' && cats.indexOf(dest) > -1) step = 'top_to_category';
  else if (cats.indexOf(page) > -1 && dest && cats.indexOf(dest) === -1 && dest !== 'index' && a.href.indexOf(location.host) > -1) step = 'category_to_article';
  else if (a.href.indexOf('payhip.com') > -1 || a.href.indexOf('buy.stripe.com') > -1) step = 'article_to_product';
  else if (a.href.indexOf('substack.com') > -1) step = 'to_substack';
  if (!step) return;
  var params = { step: step, page: page, destination: dest || a.href,
    link_url: a.href, transport_type: 'beacon' };
  if (debug) params.debug_mode = true;
  gtag('event', 'funnel_click', params);
});
