'use strict';
/* Official archive layer (v0.9). Each war.gov release names a place; the records are grouped by that
   place and drawn as faint dots under the case markers, sized by how many records are in view.
   Places are approximate centres (a state, a sea, a command's area), not incident coordinates.
   Records that name no place, or somewhere off the map (the Moon, orbit), are counted but not drawn. */
(() => {
  const $ = id => document.getElementById(id);
  // [lon, lat] for each place name the archive uses. Misspellings and variants point at one entry.
  const places = {
    'Western United States': [-115, 39], 'Las Vegas, Nevada': [-115.14, 36.17], 'CENTCOM': [47, 27],
    'Washington, D.C.': [-77.04, 38.9], 'Middle East': [43, 31.5], 'Iraq': [44, 33], 'Arabian Gulf': [51.5, 27.2],
    'Northeastern United States': [-73, 42.5], 'Syria': [38.5, 35], 'Yellow Sea': [123.5, 36], 'Eastern United States': [-79, 37],
    'California': [-119.5, 37], 'Colorado': [-105.5, 39], 'Texas': [-99, 31], 'New Mexico': [-106, 34.5],
    'Pacific Ocean': [-150, 20], 'United States': [-98, 39], 'East China Sea': [126, 29], 'Mediterranean Sea': [18, 35],
    'Virginia': [-78.6, 37.5], 'Catalina Island, California': [-118.42, 33.39], 'NORTHCOM': [-100, 48],
    'Colorado Springs, Colorado': [-104.82, 38.83], 'Germany': [10.4, 51.2], 'USSR': [60, 58], 'Bahia, Brazil': [-41.7, -12.6],
    'Iran': [53.7, 32.4], 'Atlantic Ocean': [-40, 30], 'Tremonton, Utah': [-112.17, 41.71], 'Japan': [138.3, 36.2],
    'Greece': [22, 39], 'Southeastern United States': [-84, 32.5], 'North Atlantic Ocean': [-35, 45],
    'Cape Kennedy, Florida': [-80.6, 28.4], 'Azerbaijan': [47.6, 40.3], 'Budapest, Hungary': [19.04, 47.5],
    'Caribbean Sea': [-75, 15], 'Gulf of Oman': [58.5, 24.5], 'Aegean Sea': [25, 38.5], 'Arabian Sea': [64, 16],
    'Gulf of Aden': [48, 12.5], 'Strait of Hormuz': [56.3, 26.6], 'Sweden': [16, 62], 'Boston, Massachusetts': [-71.06, 42.36],
    'Canada': [-100, 58], 'Alaska': [-152, 64], 'Peru': [-75, -9.2], 'United Arab Emirates': [54, 24], 'Kazakhstan': [67, 48],
    'AFRICOM': [20, 5], 'Houston, Texas': [-95.37, 29.76], 'Massachusetts': [-71.8, 42.3], 'Michigan': [-84.6, 43.8],
    'Netherlands': [5.3, 52.1], 'Detroit, Michigan': [-83.05, 42.33], 'Baku, Azerbaijan': [49.87, 40.41],
    'Himalayas (Ladakh, Nepal, Sikkim, Bhutan)': [85, 28], 'Harare, Zimbabwe': [31.05, -17.83], 'Hungary': [19.5, 47.2],
    'Australia': [134, -25], 'Montana and Utah': [-111.5, 44], 'Saudi Arabia': [45, 24], 'Guam': [144.79, 13.44],
    'Italy': [12.5, 42.8], 'Morocco': [-6.5, 32], 'San Francisco, California': [-122.42, 37.77], 'Nebraska': [-99.8, 41.5],
    'Washington State': [-120.5, 47.4], 'Djibouti': [43.1, 11.6], 'Southern United States': [-90, 32],
    'INDOPACOM': [150, 10], 'North America': [-100, 45], 'EUCOM': [15, 50], 'Midwestern United States': [-90, 41.5],
    'South China Sea': [114, 13], 'Gulf of America (Gulf of Mexico)': [-90, 25], 'New Jersey': [-74.5, 40.1],
    'Afghanistan': [66, 33.9], 'Papua New Guinea': [145, -6.3], 'Tbilisi, Georgia': [44.8, 41.7], 'Turkmenistan': [59.5, 39],
    'Mexico': [-102, 23.6]
  };
  const aliases = {
    'Westen United States': 'Western United States', 'Colorado Springs, Colorado, U.S.': 'Colorado Springs, Colorado',
    'Detroit, MI': 'Detroit, Michigan', 'Ladakh, Nepal | Sikkim, India | Bhutam': 'Himalayas (Ladakh, Nepal, Sikkim, Bhutan)',
    'Montana, Utah': 'Montana and Utah', 'San Fransisco, California': 'San Francisco, California',
    'Washington': 'Washington State', 'Washington State, United States': 'Washington State', 'New Jersey, United States': 'New Jersey',
    'Indo-PACOM': 'INDOPACOM', 'Gulf of America': 'Gulf of America (Gulf of Mexico)', 'Georgia': 'Tbilisi, Georgia',
    'Northeastern U.S.; Afghanistan': 'Afghanistan'
  };
  const placeOf = loc => { const name = aliases[loc] || loc; return places[name] ? name : null; };
  const yearOf = r => { const m = String(r.incidentDate || '').match(/\b(1[89]\d\d|20\d\d)\b/) || String(r.title || '').match(/\b(19[4-9]\d|20[0-2]\d)\b/); return m ? Number(m[1]) : null; };
  const safeLink = u => { try { const url = new URL(u); return url.protocol === 'https:' && ['www.war.gov', 'www.dvidshub.net'].includes(url.hostname) ? url.href : null; } catch { return null; } };

  let records = [];
  function load(data) {
    records = (data?.records || []).filter(r => r.sourcePresent !== false).map(r => ({ ...r, year: yearOf(r), place: placeOf(String(r.location || '').trim()) }));
  }
  load(window.ATLAS_CURRENT || window.ATLAS_SEED);
  addEventListener('atlas:archive-updated', e => { load(e.detail); draw(); });

  const layer = $('archiveDots'), toggle = $('archiveToggle');
  // Archive records follow the same time window, search and category filters as the cases.
  // Undated records appear only when the slider is at its end in the "through" view.
  function inView() {
    // Archive records carry no outcome, class or evidence tags, so those filters hide the layer.
    if (state.layer !== 'official' || !state.archive || (state.cats.size && !state.cats.has('uap')) || state.outcome || state.hynek.size || state.evidence.size) return [];
    const w = timeWindow();
    return records.filter(r => (r.year === null ? w.atEnd && w.undated : r.year >= w.from && r.year <= w.to) &&
      textMatches(`${r.title} ${r.location} ${r.agency} ${r.description} ${r.id}`) &&
      (!state.near || (r.place && distanceKm(state.near, { lat: places[r.place][1], lon: places[r.place][0] }) <= state.near.km)));
  }

  function draw() {
    const official = state.layer === 'official';
    toggle.hidden = !official;
    toggle.setAttribute('aria-pressed', String(state.archive));
    const view = inView(), groups = new Map();
    for (const r of view) if (r.place) { if (!groups.has(r.place)) groups.set(r.place, []); groups.get(r.place).push(r); }
    $('archiveInView').textContent = state.archive && official ? view.length : 'off';
    layer.innerHTML = [...groups].sort((a, b) => b[1].length - a[1].length).map(([name, list]) => {
      const [x, y] = project(places[name]), r = 2.4 + Math.sqrt(list.length) * 1.5, sel = state.archiveSpot === name;
      return `<g class="archive-dot ${sel ? 'selected' : ''}" data-archive-spot="${esc(name)}" data-x="${x}" data-y="${y}" tabindex="0" role="button" aria-pressed="${sel}" aria-label="${esc(name)}: ${list.length} official archive record${list.length === 1 ? '' : 's'}"><title>${esc(name)} · ${list.length} archive record${list.length === 1 ? '' : 's'}</title><circle class="hit" r="${Math.max(9, r + 3)}"/><circle class="body" r="${r}"/></g>`;
    }).join('');
    place();
    if (state.archiveSpot) showSpot(state.archiveSpot, groups.get(state.archiveSpot) || []);
  }
  // Dots keep a constant on-screen size, like the case markers.
  function place() {
    const s = markerGrowth() / camera.zoom;
    for (const g of layer.children) g.setAttribute('transform', `translate(${g.dataset.x} ${g.dataset.y}) scale(${s})`);
  }

  function showSpot(name, list) {
    const detail = $('detail'), total = records.filter(r => r.place === name).length, offMap = records.filter(r => !r.place).length;
    detail.dataset.report = 'archive:' + name;
    const items = [...list].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999)).map(r => {
      const doc = safeLink(r.documentUrl) || safeLink(r.sourceUrl), video = safeLink(r.videoUrl);
      return `<li><a href="${esc(doc)}" target="_blank" rel="noopener noreferrer">${esc(r.title)}</a><small>${esc(r.agency)} · ${esc(r.type)} · ${esc(r.incidentDate || 'date not given')}${video ? ` · <a href="${esc(video)}" target="_blank" rel="noopener noreferrer">video ↗</a>` : ''}</small></li>`;
    }).join('');
    detail.innerHTML = `<div class="detail-top"><span class="category-tag" style="--cat:#c4ced1">Official archive</span><span class="source-label">U.S. government releases</span></div><h2 class="case-title">${esc(name)}</h2><p class="detail-location">⌖ Approximate centre of the place the releases name</p><div class="detail-id">${list.length} record${list.length === 1 ? '' : 's'} in this view · ${total} in the archive</div><ul class="archive-spot-list">${items || '<li class="none">No records from this place in the current time window or search.</li>'}</ul><div class="detail-bottom">These are release records from war.gov/UFO, not case write-ups. Publication documents a report; it does not confirm an explanation. ${offMap} records name no mappable place (not disclosed, various, the Moon, orbit) and are not drawn.</div>`;
  }

  function choose(el) {
    if (!el) return;
    state.archiveSpot = el.dataset.archiveSpot;
    render();
    layer.querySelector(`[data-archive-spot="${CSS.escape(state.archiveSpot)}"]`)?.focus({ preventScroll: true });
  }
  layer.addEventListener('click', e => choose(e.target.closest('[data-archive-spot]')));
  layer.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(e.target.closest('[data-archive-spot]')); } });
  toggle.addEventListener('click', () => { state.archive = !state.archive; if (!state.archive) state.archiveSpot = null; render(); });

  addEventListener('atlas:render', draw);
  addEventListener('atlas:camera', place);
  draw();
})();
