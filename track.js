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
