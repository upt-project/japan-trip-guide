/* Japan Trip Guide For Beginners - primary navigation behaviour.
   Desktop: horizontal bar with dropdown menus (click + hover intent).
   Mobile: slide-out drawer; dropdowns become accordions.
   Breakpoint must match the media query in styles.css (NAV_BP). */
(function () {
  var NAV_BP = 1100; /* px - set from measured fit width, matches styles.css */
  var header = document.querySelector('header.site');
  if (!header) return;
  var btn = header.querySelector('.nav-btn');
  var nav = header.querySelector('nav.main');
  var scrim = header.querySelector('.nav-scrim');
  var drops = Array.prototype.slice.call(header.querySelectorAll('.has-drop'));
  var mqDesktop = window.matchMedia('(min-width: ' + NAV_BP + 'px)');
  var mqHover = window.matchMedia('(hover: hover)');

  function isDesktop() { return mqDesktop.matches; }

  function setDrop(li, open) {
    li.classList.toggle('open', open);
    var b = li.querySelector('.nav-drop-btn');
    if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function closeDrops(except) {
    drops.forEach(function (li) { if (li !== except) setDrop(li, false); });
  }

  drops.forEach(function (li) {
    var b = li.querySelector('.nav-drop-btn');
    if (!b) return;
    b.addEventListener('click', function () {
      /* On hover-capable desktop pointers the menu is already open from
         hover intent; a click must not toggle it shut again. */
      if (isDesktop() && mqHover.matches) {
        closeDrops(li);
        setDrop(li, true);
        return;
      }
      var open = li.classList.contains('open');
      closeDrops(li);
      setDrop(li, !open);
    });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        closeDrops(li);
        setDrop(li, true);
        var first = li.querySelector('.nav-drop a');
        /* Wait a frame: the panel is visibility:hidden until the .open
           class takes effect, and hidden elements cannot take focus. */
        if (first) setTimeout(function () { first.focus(); }, 60);
      }
    });
    /* Hover intent (desktop pointers that can hover) */
    var timer = null;
    li.addEventListener('pointerenter', function () {
      if (!isDesktop() || !mqHover.matches) return;
      clearTimeout(timer);
      closeDrops(li);
      setDrop(li, true);
    });
    li.addEventListener('pointerleave', function () {
      if (!isDesktop() || !mqHover.matches) return;
      timer = setTimeout(function () { setDrop(li, false); }, 180);
    });
    /* Keyboard: close a desktop dropdown when focus leaves it entirely */
    li.addEventListener('focusout', function (e) {
      if (isDesktop() && !li.contains(e.relatedTarget)) setDrop(li, false);
    });
  });

  /* Click outside the header closes any open dropdown */
  document.addEventListener('click', function (e) {
    if (!header.contains(e.target)) closeDrops(null);
  });

  /* Mobile drawer */
  function openMenu() {
    document.body.classList.add('nav-open');
    if (btn) {
      btn.setAttribute('aria-expanded', 'true');
      btn.setAttribute('aria-label', 'Close menu');
    }
  }
  function closeMenu() {
    if (!document.body.classList.contains('nav-open')) return;
    document.body.classList.remove('nav-open');
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Open menu');
    }
    closeDrops(null);
  }
  if (btn) {
    btn.addEventListener('click', function () {
      if (document.body.classList.contains('nav-open')) closeMenu();
      else openMenu();
    });
  }
  if (scrim) scrim.addEventListener('click', closeMenu);
  if (nav) {
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
  }

  /* Escape: close an open dropdown first (refocus its button), then the drawer */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openLi = header.querySelector('.has-drop.open');
    if (openLi) {
      var b = openLi.querySelector('.nav-drop-btn');
      setDrop(openLi, false);
      if (b) b.focus();
      return;
    }
    if (document.body.classList.contains('nav-open')) {
      closeMenu();
      if (btn) btn.focus();
    }
  });

  /* Reset transient state when crossing the breakpoint */
  function onBreakpointChange() { closeMenu(); closeDrops(null); }
  if (mqDesktop.addEventListener) mqDesktop.addEventListener('change', onBreakpointChange);
  else if (mqDesktop.addListener) mqDesktop.addListener(onBreakpointChange);
})();

/* Table of contents: collapsed on mobile, expanded on wider screens. */
(function () {
  if (!window.matchMedia || !window.matchMedia('(min-width: 769px)').matches) return;
  var tocs = document.querySelectorAll('details.toc');
  for (var i = 0; i < tocs.length; i++) tocs[i].open = true;
})();
