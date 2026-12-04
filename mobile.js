'use strict';
/* Phone behaviour (v0.8): on narrow screens the case detail panel becomes a slide-up sheet.
   Choosing a case from the list or the map opens it; the ×, the backdrop, Escape, the
   Back button or a downward swipe on its top bar closes it. Wider screens are untouched. */
(() => {
  const phone = matchMedia('(max-width:700px)');
  const detail = document.getElementById('detail');
  const body = document.body;
  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  body.append(backdrop);
  let opener = null;

  // render() replaces the panel's contents each time, so the sheet's top bar is added back after every render.
  function addBar() {
    if (!phone.matches || detail.querySelector('.sheet-bar') || !detail.dataset.report) return;
    const bar = document.createElement('div');
    bar.className = 'sheet-bar';
    bar.innerHTML = '<i class="sheet-grip" aria-hidden="true"></i><span>' + (detail.dataset.report.startsWith('archive:') ? 'ARCHIVE RECORDS' : 'CASE DETAILS') + '</span><button type="button" class="sheet-close" aria-label="Close case details">×</button>';
    detail.prepend(bar);
  }
  new MutationObserver(addBar).observe(detail, { childList: true });

  function open(from) {
    if (!phone.matches || !detail.dataset.report) return;
    opener = from || document.activeElement;
    addBar();
    detail.scrollTop = 0;
    detail.setAttribute('role', 'dialog');
    detail.setAttribute('aria-modal', 'true');
    body.classList.add('sheet-open');
    if (history.state?.sheet !== true) history.pushState({ sheet: true }, '');
    requestAnimationFrame(() => detail.querySelector('.sheet-close')?.focus({ preventScroll: true }));
  }
  function close({ fromHistory = false, restoreFocus = true } = {}) {
    if (!body.classList.contains('sheet-open')) return;
    body.classList.remove('sheet-open');
    detail.removeAttribute('role');
    detail.removeAttribute('aria-modal');
    if (!fromHistory && history.state?.sheet === true) history.back();
    if (restoreFocus && opener?.isConnected) opener.focus({ preventScroll: true });
  }

  // Open after app.js has handled the same click and rendered the chosen case.
  for (const [id, attr] of [['reportList', 'data-report'], ['markers', 'data-report'], ['archiveDots', 'data-archive-spot']]) {
    const el = document.getElementById(id);
    el.addEventListener('click', e => {
      const item = e.target.closest(`[${attr}]`);
      if (item) setTimeout(() => open(document.querySelector(`#${id} [${attr}="${CSS.escape(item.getAttribute(attr))}"]`)), 0);
    });
    if (id !== 'reportList') el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') setTimeout(() => open(document.activeElement), 0);
    });
  }
  window.ATLAS_OPEN_SHEET = open;

  detail.addEventListener('click', e => { if (e.target.closest('.sheet-close')) close(); });
  backdrop.addEventListener('click', () => close());
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  addEventListener('popstate', () => close({ fromHistory: true }));
  // "Focus on map" closes the sheet and brings the map into view.
  addEventListener('atlas:show-case', () => {
    if (!phone.matches) return;
    close({ restoreFocus: false });
    document.querySelector('.map-panel').scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
  // Switching filters or layers can change the selected case; keep the sheet only while it has one.
  new MutationObserver(() => { if (!detail.dataset.report) close({ restoreFocus: false }); }).observe(detail, { attributes: true, attributeFilter: ['data-report'] });
  phone.addEventListener('change', () => { if (!phone.matches) close({ restoreFocus: false }); else addBar(); });

  // Swipe down on the top bar to dismiss.
  let swipe = null;
  detail.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || !e.target.closest('.sheet-bar') || e.target.closest('.sheet-close')) return;
    swipe = { id: e.pointerId, y: e.clientY };
  });
  detail.addEventListener('pointermove', e => {
    if (!swipe || e.pointerId !== swipe.id) return;
    const dy = Math.max(0, e.clientY - swipe.y);
    detail.style.transition = 'none';
    detail.style.transform = `translateY(${dy}px)`;
  });
  const endSwipe = e => {
    if (!swipe || e.pointerId !== swipe.id) return;
    const dy = e.clientY - swipe.y;
    swipe = null;
    detail.style.transition = '';
    detail.style.transform = '';
    if (dy > 80) close();
  };
  detail.addEventListener('pointerup', endSwipe);
  detail.addEventListener('pointercancel', endSwipe);

  // Touch screens get a hint that mentions pinching.
  if (matchMedia('(pointer:coarse)').matches) {
    const hint = document.getElementById('mapHint');
    new MutationObserver(() => {
      if (hint.textContent === 'Zoom in, then drag to explore') hint.textContent = 'Pinch to zoom · tap a marker';
    }).observe(hint, { childList: true, characterData: true, subtree: true });
    hint.textContent = 'Pinch to zoom · tap a marker';
  }
})();
