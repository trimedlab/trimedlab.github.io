/* groups3: People flattened — Alumni/Courses/Members are top-level */
(function () {
  if (window.TriMEDSiteNav) return;
  window.TriMEDSiteNav = true;

  function ensureStyles() {
    if (document.getElementById('trimed-site-nav-style')) return;
    var css = document.createElement('style');
    css.id = 'trimed-site-nav-style';
    css.textContent = [
      '.nav-links {',
      '  gap: 1.75rem; align-items: center; margin: 0; padding: 0;',
      '}',
      '.nav-links > li {',
      '  display: flex; align-items: center; height: 44px; margin: 0; padding: 0;',
      '  list-style: none;',
      '}',
      '.nav-links > li > a {',
      '  display: inline-flex; align-items: center; justify-content: center;',
      '  min-height: 44px; height: 44px; line-height: 1; padding: 0; margin: 0;',
      '  box-sizing: border-box;',
      '}',
      '.nav-dropdown { position: relative; list-style: none; }',
      '.nav-dropdown-toggle {',
      '  display: inline-flex; align-items: center; gap: 0.35rem;',
      '  background: none !important; border: none; cursor: pointer; font: inherit;',
      '  color: inherit; padding: 0; margin: 0; min-height: 44px; height: 44px;',
      '  line-height: 1; letter-spacing: 0.05em;',
      '  font-size: 0.85rem; font-weight: 500; position: relative;',
      '  -webkit-appearance: none; appearance: none; box-shadow: none;',
      '  box-sizing: border-box;',
      '}',
      '.nav-links .nav-dropdown-toggle { color: rgba(255,255,255,0.8); }',
      'nav.scrolled .nav-links .nav-dropdown-toggle,',
      'body:not(:has(.hero)) .nav-links .nav-dropdown-toggle { color: var(--text-light, #6b7280); }',
      '.nav-dropdown-toggle::after {',
      '  content: ""; position: absolute; bottom: -4px; left: 0; width: 0; height: 1px;',
      '  background: currentColor; transition: width 0.3s;',
      '}',
      '.nav-dropdown-toggle:hover::after, .nav-dropdown.open .nav-dropdown-toggle::after,',
      '.nav-dropdown-toggle.active-link::after { width: 100%; background: var(--accent, #3b82f6); }',
      '.nav-dropdown-toggle.active-link { color: var(--accent, #3b82f6) !important; }',
      '.nav-dropdown-toggle.active-link::after { width: 100%; }',
      '.nav-dropdown-toggle .nav-caret {',
      '  width: 0; height: 0; border-left: 4px solid transparent; border-right: 4px solid transparent;',
      '  border-top: 5px solid currentColor; opacity: 0.7; transition: transform 0.2s;',
      '}',
      '.nav-dropdown.open .nav-caret { transform: rotate(180deg); }',
      '.nav-dropdown-menu {',
      '  position: absolute; top: calc(100% + 0.65rem); left: 50%; transform: translateX(-50%);',
      '  min-width: 12.5rem; padding: 0.45rem 0; margin: 0; list-style: none;',
      '  background: #fff; border: 1px solid #e2e8f0; border-radius: 10px;',
      '  box-shadow: 0 12px 32px rgba(15,23,42,0.12); z-index: 1200;',
      '  display: none;',
      '}',
      '.nav-dropdown.open .nav-dropdown-menu { display: block; }',
      '.nav-dropdown-menu a {',
      '  display: flex; align-items: center; padding: 0.55rem 1rem;',
      '  color: #334155 !important; text-decoration: none; font-size: 0.82rem;',
      '  font-weight: 500; letter-spacing: 0.03em; white-space: nowrap;',
      '  min-height: 44px;',
      '}',
      '.nav-dropdown-menu a::after { display: none !important; }',
      '.nav-dropdown-menu a:hover, .nav-dropdown-menu a:focus-visible {',
      '  background: #eff6ff; color: #1d4ed8 !important;',
      '}',
      '.nav-dropdown-menu a.active-link { color: #1d4ed8 !important; background: #f8fafc; }',
      '@media (max-width: 768px) {',
      '  .nav-dropdown { display: none; }',
      '}'
    ].join('\n');
    document.head.appendChild(css);
  }

  function closeAll(except) {
    document.querySelectorAll('.nav-dropdown.open').forEach(function (el) {
      if (el !== except) {
        el.classList.remove('open');
        var btn = el.querySelector('.nav-dropdown-toggle');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function init() {
    ensureStyles();
    document.querySelectorAll('.nav-dropdown').forEach(function (drop) {
      var btn = drop.querySelector('.nav-dropdown-toggle');
      var menu = drop.querySelector('.nav-dropdown-menu');
      if (!btn || btn.dataset.navBound) return;
      btn.dataset.navBound = '1';
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-haspopup', 'true');
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var opening = !drop.classList.contains('open');
        closeAll(opening ? drop : null);
        drop.classList.toggle('open', opening);
        btn.setAttribute('aria-expanded', opening ? 'true' : 'false');
      });
      if (menu) {
        menu.addEventListener('click', function (e) { e.stopPropagation(); });
      }
    });
    document.addEventListener('click', function () { closeAll(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
