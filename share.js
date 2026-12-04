'use strict';
/* Shareable links and "Surprise me" (v0.9).
   The address bar keeps the current view in its #hash: the selected case, layer, filters, time
   window, colouring and zoom. Opening that address restores it. "Copy link" on a case copies a short
   #case=ID link, which opens the atlas focused on that case. */
(() => {
  const $ = id => document.getElementById(id);
  const phone = matchMedia('(max-width:700px)');
  let applying = false, timer = null;

  function toHash() {
    const p = new URLSearchParams(), official = state.layer === 'official';
    if (!official) p.set('layer', 'demo');
    if (state.archiveSpot) p.set('spot', state.archiveSpot); else if (state.selected) p.set('case', state.selected);
    if (state.cats.size) p.set('cats', [...state.cats].join(','));
    if (state.query) p.set('q', state.query);
    if (official && state.decade) p.set('decade', '1');
    if (state.cutoff !== (official ? window.ATLAS_YEARS.max : 31)) p.set('to', state.cutoff);
    if (state.outcome) p.set('outcome', state.outcome);
    if (state.hynek.size) p.set('class', [...state.hynek].join(','));
    if (state.evidence.size) p.set('ev', [...state.evidence].join(','));
    if (state.near) p.set('near', [state.near.lat, state.near.lon, state.near.km].join(','));
    if (state.sort !== 'new') p.set('sort', state.sort);
    if (state.colorBy === 'outcome') p.set('color', 'outcome');
    if (!state.archive) p.set('archive', '0');
    if (camera.zoom > 1.001) { const [x, y, w, h] = camera.view(); p.set('view', [camera.zoom, x + w / 2, y + h / 2].map(n => +n.toFixed(2)).join(',')); }
    return p.toString().replace(/%2C/g, ',');
  }
  function save() {
    if (applying) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      const hash = toHash(), url = location.pathname + location.search + (hash ? '#' + hash : '');
      if (url !== location.pathname + location.search + location.hash) history.replaceState(history.state, '', url);
    }, 250);
  }

  function apply(hash) {
    const p = new URLSearchParams(hash.replace(/^#/, ''));
    if (![...p.keys()].length) return false;
    applying = true;
    try {
      const id = p.get('case'), r = id && window.ATLAS_FIND_REPORT(id);
      // A bare #case=ID link: open on that case, as "Focus on map" would.
      if (r && [...p.keys()].length === 1) { window.ATLAS_FOCUS_CASE(r.id); return 'case'; }
      state.layer = 'official'; // The synthetic demo layer was retired in v1.2.
      const official = state.layer === 'official';
      state.cats = new Set((p.get('cats') || '').split(',').filter(c => categories[c]));
      state.query = (p.get('q') || '').toLowerCase().trim(); $('search').value = state.query;
      state.decade = official && p.get('decade') === '1';
      const to = Number(p.get('to'));
      state.cutoff = Number.isFinite(to) && p.has('to') ? to : (official ? window.ATLAS_YEARS.max : 31);
      state.outcome = official && outcomes[p.get('outcome')] ? p.get('outcome') : null;
      state.colorBy = p.get('color') === 'outcome' ? 'outcome' : 'category';
      state.archive = p.get('archive') !== '0';
      state.hynek = new Set((p.get('class') || '').split(',').filter(k => window.ATLAS_HYNEK[k]));
      state.evidence = new Set((p.get('ev') || '').split(',').filter(k => window.ATLAS_EVIDENCE[k]));
      const n = (p.get('near') || '').split(',').map(Number);
      state.near = official && n.length === 3 && n.every(Number.isFinite) ? { lat: n[0], lon: n[1], km: n[2], label: `${Math.abs(n[0]).toFixed(1)}°${n[0] >= 0 ? 'N' : 'S'} ${Math.abs(n[1]).toFixed(1)}°${n[1] >= 0 ? 'E' : 'W'}` } : null;
      state.sort = ['new', 'old', 'az', 'near'].includes(p.get('sort')) && (p.get('sort') !== 'near' || state.near) ? p.get('sort') : 'new';
      if (state.near || state.hynek.size || state.evidence.size) $('investigator').open = true;
      state.archiveSpot = official ? p.get('spot') : null;
      if (r) state.selected = r.id; else if (!activeReports().some(x => x.id === state.selected)) state.selected = activeReports()[0].id;
      render();
      const v = (p.get('view') || '').split(',').map(Number);
      if (v.length === 3 && v.every(Number.isFinite)) camera.focus([v[1], v[2]], v[0]); else camera.reset();
      applyCamera();
      return 'view';
    } finally { applying = false; }
  }

  addEventListener('atlas:render', save);
  addEventListener('atlas:camera', save);
  // A link pasted into the same tab (only the hash changes) is applied too.
  addEventListener('hashchange', () => apply(location.hash));
  if (location.hash && apply(location.hash) === 'case' && phone.matches) setTimeout(() => window.ATLAS_OPEN_SHEET?.(), 500);

  // Copy link. Clipboard access needs a secure page; plain http on the LAN falls back to a hidden text field.
  async function copy(text) {
    try { if (navigator.clipboard && isSecureContext) { await navigator.clipboard.writeText(text); return true; } } catch {}
    const field = document.createElement('textarea');
    field.value = text; field.setAttribute('readonly', ''); field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.append(field); field.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {}
    field.remove();
    return ok;
  }
  $('detail').addEventListener('click', async e => {
    const button = e.target.closest('[data-share-case]');
    if (!button) return;
    const url = location.href.split('#')[0] + '#case=' + encodeURIComponent(button.dataset.shareCase);
    if (await copy(url)) {
      button.textContent = '✓ Link copied';
      button.classList.add('copied');
      setTimeout(() => { if (button.isConnected) { button.textContent = '🔗 Copy link'; button.classList.remove('copied'); } }, 2200);
      return;
    }
    // The browser refused to copy: show the link in a field, selected, so it can be copied by hand.
    let field = button.parentElement.querySelector('.share-field');
    if (!field) { field = document.createElement('input'); field.className = 'share-field'; field.readOnly = true; field.setAttribute('aria-label', 'Link to this case'); button.parentElement.append(field); }
    field.value = url; field.focus(); field.select();
  });

  // Surprise me: a random sourced case, never the one already open.
  $('randomCase').addEventListener('click', () => {
    const pool = window.ATLAS_CASES.filter(r => r.id !== state.selected);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    window.ATLAS_FOCUS_CASE(pick.id);
    if (phone.matches) setTimeout(() => window.ATLAS_OPEN_SHEET?.($('randomCase')), 450);
  });
})();
