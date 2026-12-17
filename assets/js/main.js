/* Portfolio behaviour: hero typing effects, mobile nav, active-section highlight.
   No dependencies, no network calls, no cookies, no storage. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ---------- rotating specialities: type, hold, delete, next ---------- */
  var rot = document.querySelector('.rotator__text');
  if (rot && !reduceMotion) {
    var words = [];
    try { words = JSON.parse(rot.getAttribute('data-words')) || []; } catch (e) { /* keep static text */ }
    if (words.length > 1) {
      (async function loop() {
        var i = 0;
        await wait(2200);
        for (;;) {
          var current = words[i];
          for (var n = current.length; n >= 0; n--) { rot.textContent = current.slice(0, n); await wait(28); }
          i = (i + 1) % words.length;
          var next = words[i];
          await wait(260);
          for (var m = 1; m <= next.length; m++) { rot.textContent = next.slice(0, m); await wait(55 + Math.random() * 45); }
          await wait(2200);
        }
      })();
    }
  }

  /* ---------- terminal: type each command, then print its output ----------
     Lines are hidden with visibility (not display) so the window never resizes. */
  var term = document.querySelector('.term__body');
  if (term && !reduceMotion) {
    var lines = Array.prototype.slice.call(term.querySelectorAll('.ln'));
    lines.forEach(function (ln) { ln.classList.add('is-hidden'); });

    (async function run() {
      await wait(500);
      for (var j = 0; j < lines.length; j++) {
        var ln = lines[j];
        var cmd = ln.classList.contains('cmd') ? ln.querySelector('.c') : null;
        ln.classList.remove('is-hidden');
        if (cmd) {
          var text = cmd.textContent;
          cmd.textContent = '';
          ln.classList.add('is-typing');
          await wait(450);
          for (var k = 1; k <= text.length; k++) { cmd.textContent = text.slice(0, k); await wait(45 + Math.random() * 55); }
          await wait(320);
          ln.classList.remove('is-typing');
        } else {
          await wait(38);
        }
      }
    })();
  }

  /* ---------- mobile navigation ---------- */
  var navBtn = document.querySelector('.navtoggle');
  var navList = document.getElementById('navlinks');

  if (navBtn && navList) {
    var setNav = function (open) {
      navList.classList.toggle('is-open', open);
      navBtn.setAttribute('aria-expanded', String(open));
    };

    navBtn.addEventListener('click', function () {
      setNav(navBtn.getAttribute('aria-expanded') !== 'true');
    });

    navList.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') setNav(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setNav(false);
    });
  }

  /* ---------- highlight the section currently in view ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.navlinks a[href^="#"]'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    var mark = function (id) {
      links.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + id;
        a.style.color = on ? 'var(--ink)' : '';
        a.style.background = on ? 'var(--wash)' : '';
        if (on) { a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('aria-current'); }
      });
    };

    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) mark(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (s) { seen.observe(s); });
  }
})();
