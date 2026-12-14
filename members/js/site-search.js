(function () {
  if (window.TriMEDSiteSearch) return;
  window.TriMEDSiteSearch = true;

  var INDEX_URL = 'search-index.json?v=public';
  var indexPromise = null;
  var activeIndex = -1;
  var currentHits = [];

  function ensureStyles() {
    if (document.getElementById('trimed-search-style')) return;
    var css = document.createElement('style');
    css.id = 'trimed-search-style';
    css.textContent = [
      '.site-search-btn {',
      '  display: inline-flex; align-items: center; gap: 0.4rem;',
      '  margin-right: 0.65rem; padding: 0.35rem 0.65rem;',
      '  border: 1px solid rgba(255,255,255,0.35); border-radius: 6px;',
      '  background: rgba(255,255,255,0.12); color: rgba(255,255,255,0.9);',
      '  font: 600 0.75rem/1 inherit; letter-spacing: 0.04em; cursor: pointer;',
      '  min-height: 36px;',
      '}',
      'nav.scrolled .site-search-btn, body:not(:has(.hero)) .site-search-btn {',
      '  border-color: rgba(15,23,42,0.12); background: rgba(0,0,0,0.04); color: #334155;',
      '}',
      '.site-search-btn kbd {',
      '  font: 600 0.68rem/1 inherit; opacity: 0.8; letter-spacing: 0.02em;',
      '}',
      '.site-search-btn svg { width: 16px; height: 16px; display: block; }',
      '.site-search-overlay {',
      '  position: fixed; inset: 0; z-index: 4000; background: rgba(15,23,42,0.45);',
      '  display: none; align-items: flex-start; justify-content: center;',
      '  padding: 12vh 1rem 1rem;',
      '}',
      '.site-search-overlay.open { display: flex; }',
      '.site-search-dialog {',
      '  width: min(640px, 100%); background: #fff; color: #0f172a;',
      '  border-radius: 12px; box-shadow: 0 18px 50px rgba(15,23,42,0.25);',
      '  overflow: hidden;',
      '}',
      '.site-search-dialog input {',
      '  width: 100%; border: 0; border-bottom: 1px solid #e2e8f0;',
      '  padding: 0.95rem 1.1rem; font: 400 1rem/1.4 inherit; outline: none;',
      '}',
      '.site-search-results { max-height: min(52vh, 420px); overflow: auto; }',
      '.site-search-results a {',
      '  display: block; padding: 0.75rem 1.1rem; text-decoration: none; color: inherit;',
      '  border-bottom: 1px solid #f1f5f9;',
      '}',
      '.site-search-results a:hover, .site-search-results a.active { background: #eff6ff; }',
      '.site-search-results .hit-title { font-weight: 600; font-size: 0.92rem; }',
      '.site-search-results .hit-meta { color: #64748b; font-size: 0.75rem; margin-top: 0.15rem; }',
      '.site-search-results .hit-snippet { color: #475569; font-size: 0.82rem; margin-top: 0.25rem; }',
      '.site-search-empty { padding: 1rem 1.1rem; color: #64748b; font-size: 0.9rem; }',
      '@media (max-width: 768px) {',
      '  .site-search-btn { margin-right: 0.25rem; margin-left: auto; }',
      '  .site-search-btn kbd { display: none; }',
      '  nav { gap: 0.25rem; }',
      '}'
    ].join('\n');
    document.head.appendChild(css);
  }

  function buttonHtml() {
    return '<button type="button" class="site-search-btn" id="search-toggle" title="Search (⌘ K)" aria-label="Search site content, ⌘ K">' +
      '<kbd>⌘ K</kbd>' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>' +
      '</button>';
  }

  function mountButton() {
    var nav = document.getElementById('navbar');
    if (!nav || document.getElementById('search-toggle')) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = buttonHtml();
    var btn = wrap.firstChild;
    var lang = nav.querySelector('.lang-toggle');
    if (lang) nav.insertBefore(btn, lang);
    else nav.appendChild(btn);
    btn.addEventListener('click', openSearch);
  }

  function ensureDialog() {
    var overlay = document.getElementById('site-search-overlay');
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'site-search-overlay';
    overlay.className = 'site-search-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Search site content');
    overlay.innerHTML = '<div class="site-search-dialog">' +
      '<input id="site-search-input" type="search" placeholder="Search keywords" autocomplete="off">' +
      '<div class="site-search-results" id="site-search-results"></div>' +
      '</div>';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeSearch();
    });
    overlay.querySelector('#site-search-input').addEventListener('input', function () {
      runSearch(this.value);
    });
    overlay.querySelector('#site-search-input').addEventListener('keydown', onInputKey);
    return overlay;
  }

  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch(INDEX_URL, { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error('search index unavailable');
        return r.json();
      });
    }
    return indexPromise;
  }

  function openSearch() {
    ensureStyles();
    var overlay = ensureDialog();
    overlay.classList.add('open');
    var input = document.getElementById('site-search-input');
    input.value = '';
    currentHits = [];
    activeIndex = -1;
    document.getElementById('site-search-results').innerHTML = '<div class="site-search-empty">Type a keyword to search this site.</div>';
    setTimeout(function () { input.focus(); }, 0);
    loadIndex().catch(function () {
      document.getElementById('site-search-results').innerHTML = '<div class="site-search-empty">Search index could not be loaded.</div>';
    });
  }

  function closeSearch() {
    var overlay = document.getElementById('site-search-overlay');
    if (overlay) overlay.classList.remove('open');
  }

  function tokens(q) {
    return String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
  }

  function snippet(text, query) {
    var lower = text.toLowerCase();
    var needle = tokens(query)[0] || '';
    var at = needle ? lower.indexOf(needle) : 0;
    if (at < 0) at = 0;
    var start = Math.max(0, at - 50);
    var piece = text.slice(start, start + 160).replace(/\s+/g, ' ').trim();
    return (start > 0 ? '…' : '') + piece + (start + 160 < text.length ? '…' : '');
  }

  function runSearch(query) {
    var box = document.getElementById('site-search-results');
    var parts = tokens(query);
    if (!parts.length) {
      currentHits = [];
      box.innerHTML = '<div class="site-search-empty">Type a keyword to search this site.</div>';
      return;
    }
    loadIndex().then(function (rows) {
      var hits = [];
      for (var i = 0; i < rows.length; i++) {
        var row = rows[i];
        var url = String(row.url || '');
        if (url.indexOf('members.html') === 0 || url.indexOf('members/') === 0) continue;
        var title = (row.title || '').toLowerCase();
        var hay = (title + ' ' + (row.text || '')).toLowerCase();
        var ok = parts.every(function (p) { return hay.indexOf(p) !== -1; });
        if (!ok) continue;
        var score = 0;
        parts.forEach(function (p) {
          if (title.indexOf(p) !== -1) score += 4;
          if (title === parts.join(' ')) score += 6;
        });
        hits.push({ row: row, score: score, order: i });
      }
      hits.sort(function (a, b) { return b.score - a.score || a.order - b.order; });
      hits = hits.slice(0, 20).map(function (item) { return item.row; });
      currentHits = hits;
      activeIndex = hits.length ? 0 : -1;
      if (!hits.length) {
        box.innerHTML = '<div class="site-search-empty">No matches for “' + escapeHtml(query.trim()) + '”.</div>';
        return;
      }
      box.innerHTML = hits.map(function (hit, idx) {
        return '<a href="' + escapeAttr(hit.url) + '" class="' + (idx === 0 ? 'active' : '') + '" data-idx="' + idx + '">' +
          '<div class="hit-title">' + escapeHtml(hit.title || hit.url) + '</div>' +
          '<div class="hit-meta">' + escapeHtml(hit.page || '') + '</div>' +
          '<div class="hit-snippet">' + escapeHtml(snippet(hit.text || '', query)) + '</div>' +
          '</a>';
      }).join('');
    }).catch(function () {
      box.innerHTML = '<div class="site-search-empty">Search index could not be loaded.</div>';
    });
  }

  function onInputKey(e) {
    var links = document.querySelectorAll('#site-search-results a');
    if (e.key === 'Escape') {
      closeSearch();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!links.length) return;
      if (e.key === 'ArrowDown') activeIndex = (activeIndex + 1) % links.length;
      else activeIndex = (activeIndex - 1 + links.length) % links.length;
      links.forEach(function (a, i) { a.classList.toggle('active', i === activeIndex); });
      links[activeIndex].scrollIntoView({ block: 'nearest' });
      return;
    }
    if (e.key === 'Enter' && activeIndex >= 0 && links[activeIndex]) {
      e.preventDefault();
      window.location.href = links[activeIndex].getAttribute('href');
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function escapeAttr(s) { return escapeHtml(s); }

  function revealMemberHash() {
    var id = (location.hash || '').replace(/^#/, '');
    if (!id) return;
    var panel = document.getElementById(id);
    if (!panel || !panel.classList.contains('member-dropdown')) return;
    var btn = document.querySelector('[aria-controls="' + id + '"]');
    if (btn && btn.getAttribute('aria-expanded') !== 'true') btn.click();
    panel.scrollIntoView({ block: 'center' });
  }

  function init() {
    ensureStyles();
    mountButton();
    revealMemberHash();
    window.addEventListener('hashchange', revealMemberHash);
    document.addEventListener('keydown', function (e) {
      if (e.metaKey && !e.ctrlKey && String(e.key).toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      } else if (e.key === 'Escape') {
        closeSearch();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
