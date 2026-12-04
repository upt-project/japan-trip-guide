// track.js - GA4 custom events for product CTAs, affiliate links and subscribe links.
// One delegated listener; links opt in with data-track attributes.
document.addEventListener('click', function (e) {
  var a = e.target.closest('a[data-track]');
  if (!a || typeof gtag !== 'function') return;
  var page = location.pathname.split('/').pop().replace('.html', '') || 'index';
  if (a.dataset.track === 'cta') gtag('event', 'cta_click', {
    product: a.dataset.product, placement: a.dataset.placement, page: page,
    checkout: a.href.indexOf('payhip') > -1 ? 'payhip' : 'stripe' });
  if (a.dataset.track === 'affiliate') gtag('event', 'affiliate_click', {
    provider: a.dataset.provider, experience: a.dataset.experience, page: page });
  if (a.dataset.track === 'subscribe') gtag('event', 'subscribe_click', {
    placement: a.dataset.placement, page: page });
});
