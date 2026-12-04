'use strict';
/* Investigator tools (v1.0): Hynek class and evidence filters, distance from a place,
   list sorting and CSV / JSON export of the current view. Sourced collection only. */
(() => {
  const $ = id => document.getElementById(id);
  const panel = $('investigator'), map = $('map');
  const ns = 'http://www.w3.org/2000/svg';
  const nearLayer = document.createElementNS(ns, 'g');
  nearLayer.id = 'nearLayer';
  $('mapContent').insertBefore(nearLayer, $('archiveDots'));
  let picking = false;

  function chips() {
    const official = state.layer === 'official';
    panel.hidden = !official;
    if (!official) return;
    const count = (key, val) => realCases.filter(r => key === 'hynek' ? r.hynek === val : (r.evidence || []).includes(val)).length;
    $('hynekChips').innerHTML = Object.entries(window.ATLAS_HYNEK).map(([k, label]) =>
      `<button class="inv-chip ${state.hynek.has(k) ? 'active' : ''}" data-hynek="${k}" aria-pressed="${state.hynek.has(k)}" title="${esc(label)}"><b>${k}</b> ${esc(label.split(' · ').pop())} <span class="count">${count('hynek', k)}</span></button>`).join('');
    $('evidenceChips').innerHTML = Object.entries(window.ATLAS_EVIDENCE).map(([k, label]) =>
      `<button class="inv-chip ${state.evidence.has(k) ? 'active' : ''}" data-evidence="${k}" aria-pressed="${state.evidence.has(k)}">${esc(label)} <span class="count">${count('evidence', k)}</span></button>`).join('');
    const active = state.hynek.size + state.evidence.size + (state.near ? 1 : 0);
    $('investigatorSummary').textContent = active ? `${active} active` : 'Hynek class · evidence · distance';
    $('nearStatus').textContent = state.near ? `Within ${state.near.km.toLocaleString()} km of ${state.near.label}` : picking ? 'Click or tap a spot on the map…' : 'Not set';
    $('nearClear').hidden = !state.near;
    $('nearKm').value = String(state.near?.km || $('nearKm').value);
    $('sortCases').querySelector('[value=near]').disabled = !state.near;
    $('sortCases').value = state.sort;
  }

  // The radius drawn on the map: an ellipse, because the map stretches east–west away from the equator.
  function drawNear() {
    if (!state.near || state.layer !== 'official') { nearLayer.innerHTML = ''; return; }
    const [x, y] = project([state.near.lon, state.near.lat]);
    const ry = state.near.km / 111.2 / 180 * 500, rx = ry / Math.max(.15, Math.cos(state.near.lat * Math.PI / 180));
    const w = 1 / camera.zoom;
    nearLayer.innerHTML = `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="near-ring" style="stroke-width:${1.2 * w}"/><circle cx="${x}" cy="${y}" r="${3 * w}" class="near-dot"/>`;
  }

  panel.addEventListener('click', e => {
    const h = e.target.closest('[data-hynek]'), ev = e.target.closest('[data-evidence]');
    if (h) { state.hynek.has(h.dataset.hynek) ? state.hynek.delete(h.dataset.hynek) : state.hynek.add(h.dataset.hynek); render(); }
    if (ev) { state.evidence.has(ev.dataset.evidence) ? state.evidence.delete(ev.dataset.evidence) : state.evidence.add(ev.dataset.evidence); render(); }
  });

  function setNear(lat, lon, label) {
    state.near = { lat: +lat.toFixed(3), lon: +lon.toFixed(3), km: Number($('nearKm').value), label };
    state.sort = 'near';
    picking = false; map.classList.remove('picking');
    render();
  }
  const fmt = (lat, lon) => `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? 'E' : 'W'}`;
  $('nearPick').addEventListener('click', () => { picking = !picking; map.classList.toggle('picking', picking); chips(); if (picking) document.querySelector('.map-panel').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  // In pick mode the next click on the map sets the centre, even on top of a marker.
  map.addEventListener('click', e => {
    if (!picking) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(map.getScreenCTM().inverse());
    const lon = pt.x / 1000 * 360 - 180, lat = 90 - (pt.y - 15) / 500 * 180;
    setNear(Math.max(-89, Math.min(89, lat)), lon, 'the spot ' + fmt(lat, lon));
  }, true);
  // "Near me" needs the browser's location, which browsers only allow on https or localhost.
  $('nearMe').addEventListener('click', () => {
    if (!navigator.geolocation || !isSecureContext) { $('nearStatus').textContent = 'Location needs https or localhost; pick a spot on the map instead.'; return; }
    $('nearStatus').textContent = 'Asking for your location…';
    navigator.geolocation.getCurrentPosition(p => setNear(p.coords.latitude, p.coords.longitude, 'you'), () => { $('nearStatus').textContent = 'Location unavailable; pick a spot on the map instead.'; }, { maximumAge: 600000, timeout: 10000 });
  });
  $('nearKm').addEventListener('change', () => { if (state.near) { state.near.km = Number($('nearKm').value); render(); } });
  $('nearClear').addEventListener('click', () => { state.near = null; if (state.sort === 'near') state.sort = 'new'; render(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && picking) { picking = false; map.classList.remove('picking'); chips(); } });

  $('sortCases').addEventListener('change', e => { state.sort = e.target.value; render(); });

  // Export what is in view, with the fields a researcher would want in a spreadsheet.
  function download(name, type, text) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const fields = ['id', 'title', 'year', 'dateLabel', 'place', 'lat', 'lon', 'cat', 'hynek', 'evidence', 'status', 'outcome', 'summary', 'assessment', 'source', 'sourceUrl', 'wiki'];
  const rows = () => sortReports(filtered()).filter(r => !r.synthetic).map(r => Object.fromEntries(fields.map(f => [f, Array.isArray(r[f]) ? r[f].join(' ') : r[f] ?? ''])));
  const csvCell = v => /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v);
  $('exportCsv').addEventListener('click', () => { const list = rows(); download(`anomaly-atlas-cases-${list.length}.csv`, 'text/csv;charset=utf-8', '﻿' + [fields.join(','), ...list.map(r => fields.map(f => csvCell(r[f])).join(','))].join('\r\n')); });
  $('exportJson').addEventListener('click', () => { const list = rows(); download(`anomaly-atlas-cases-${list.length}.json`, 'application/json', JSON.stringify({ exported: new Date().toISOString(), filters: location.hash, cases: list }, null, 2)); });

  addEventListener('atlas:render', () => { chips(); drawNear(); $('exportTools').hidden = state.layer !== 'official'; });
  addEventListener('atlas:camera', drawNear);
  chips(); drawNear();
})();
