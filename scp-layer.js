'use strict';
/* SCP fiction layer (v1.5): a toggle beside "Archive records", hexagon markers and a classified-file
   card. Off by default. It never touches the real collection: no counts, filters, tour, export or
   "Surprise me". Every card is stamped FICTION and credits the SCP Wiki authors (CC BY-SA 3.0). */
(() => {
  const list = window.ATLAS_SCP || [];
  if (!list.length) return;
  const $ = id => document.getElementById(id);
  const ns = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const CLS = { Safe: '#6fbf73', Euclid: '#e2b74a', Keter: '#e0574c', Thaumiel: '#b48cf0', Neutralized: '#9a9a9a' };
  let on = false;
  try { on = localStorage.getItem('atlas-scp') === 'on'; } catch {}

  // Toggle button, next to Archive records.
  const toggle = document.createElement('button');
  toggle.id = 'scpToggle'; toggle.className = 'map-tool scp-toggle';
  toggle.title = 'Show only SCP Foundation files (collaborative fiction, not real reports)';
  toggle.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 13.6 4.75v6.5L8 14.5 2.4 11.25v-6.5Z"/></svg>SCP <span>${list.length}</span>`;
  $('archiveToggle').after(toggle);

  // Marker layer, under the real case markers.
  const layer = document.createElementNS(ns, 'g');
  layer.id = 'scpLayer';
  $('mapContent').insertBefore(layer, $('markers'));

  // Card shown when a marker is clicked.
  const card = document.createElement('article');
  card.className = 'scp-card'; card.hidden = true; card.setAttribute('aria-live', 'polite');
  $('mapStage').append(card);

  // Several entries share a place (Site-19): spread them in a small ring so each can be clicked.
  const groups = {};
  list.forEach(s => { const k = s.lat + ',' + s.lon; (groups[k] ||= []).push(s); });
  const hex = r => [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 3 * i - Math.PI / 2; return `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`; }).join(' ');

  function draw() {
    layer.innerHTML = '';
    layer.style.display = on ? '' : 'none';
    if (!on) return;
    const z = camera.zoom, r = 7 / z;
    for (const g of Object.values(groups)) {
      g.forEach((s, i) => {
        let [x, y] = project([s.lon, s.lat]);
        if (g.length > 1) { const a = 2 * Math.PI * i / g.length - Math.PI / 2, d = 16 / z; x += d * Math.cos(a); y += d * Math.sin(a); }
        const m = document.createElementNS(ns, 'g');
        m.setAttribute('class', `scp-marker loc-${s.loc}`); m.setAttribute('transform', `translate(${x} ${y})`);
        m.setAttribute('tabindex', '0'); m.setAttribute('role', 'button'); m.dataset.scp = s.id;
        m.setAttribute('aria-label', `${s.id}, ${s.name}. Fiction.`);
        m.innerHTML = `<title>${esc(s.id)} · ${esc(s.name)} (fiction)</title><polygon class="scp-glow" points="${hex(r * 1.7)}"/><polygon class="scp-hex" points="${hex(r)}" style="stroke:${CLS[s.cls]};stroke-width:${1.3 / z}"/><circle r="${1.2 / z}" fill="${CLS[s.cls]}"/>`;
        layer.append(m);
      });
    }
  }

  // The "censored" graphic for entries without a free image: an original drawing, never the real art.
  const shapes = {
    figure: '<path d="M200 40c22 0 34 18 34 40s-14 40-34 40-34-18-34-40 12-40 34-40Zm-58 96c18-10 40-12 58-12s40 2 58 12c14 8 20 40 24 90l-30 4-8-60-8 120h-72l-8-120-8 60-30-4c4-50 10-82 24-90Z"/>',
    statue: '<path d="M200 46c26 0 40 20 40 44 0 18-8 32-22 38l30 18c10 30 12 70 10 110h-116c-2-40 0-80 10-110l30-18c-14-6-22-20-22-38 0-24 14-44 40-44Z"/>',
    machine: '<rect x="138" y="40" width="124" height="216" rx="6"/><rect x="232" y="90" width="18" height="40" fill="#222"/>',
    blob: '<path d="M90 230c-8-60 40-110 110-110s122 50 112 110Z"/>',
    door: '<path d="M140 256V60h120v196Z"/><rect x="150" y="70" width="100" height="186" fill="#000"/>',
    shelves: '<path d="M40 256V70h70v186M150 256V70h100v186M290 256V70h70v186" fill="none" stroke="#bbb" stroke-width="10"/>'
  };
  function censored(s) {
    const tilt = ((parseInt(s.n, 10) * 37) % 11) - 5, top = 38 + (parseInt(s.n, 10) * 13) % 26;
    const stamp = new Date(Date.UTC(1990 + parseInt(s.n, 10) % 30, parseInt(s.n, 10) % 12, 1 + parseInt(s.n, 10) % 27)).toISOString().slice(0, 10);
    return `<div class="scp-art censored"><svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><filter id="blur-${s.n}"><feGaussianBlur stdDeviation="7"/></filter>
      <filter id="grain-${s.n}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${s.n}"/><feColorMatrix values="0 0 0 0 .6 0 0 0 0 .6 0 0 0 0 .6 0 0 0 .35 0"/></filter>
      <radialGradient id="vig-${s.n}"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient></defs>
      <rect width="400" height="260" fill="#16191a"/><g fill="#8a9094" opacity=".55" filter="url(#blur-${s.n})">${shapes[s.shape] || shapes.figure}</g>
      <rect width="400" height="260" filter="url(#grain-${s.n})"/><rect width="400" height="260" fill="url(#vig-${s.n})"/>
      <text x="12" y="250" class="cam">CAM-${String(parseInt(s.n, 10) % 40 + 1).padStart(2, '0')} · ${stamp} · REC ●</text></svg>
      <span class="sticker" style="top:${top}%;transform:translateY(-50%) rotate(${tilt}deg)">${esc(s.censor || 'DATA EXPUNGED')}</span></div>`;
  }

  function open(id) {
    const s = list.find(x => x.id === id); if (!s) return;
    const L = window.ATLAS_SCP_LICENSE;
    const where = s.loc === 'story' ? 'Location from the story' : s.loc === 'region' ? 'Region from the story; exact spot estimated' : 'Estimated location: not stated in the story';
    const art = s.img ? `<figure class="scp-art"><img src="${esc(s.img.src)}" alt=""><figcaption>Image: ${esc(s.img.credit)} · ${esc(s.img.license)}</figcaption></figure>` : censored(s);
    card.innerHTML = `<div class="scp-top"><span class="scp-fiction">FICTION · SCP FOUNDATION</span><button class="scp-close" aria-label="Close file">×</button></div>
      ${art}<div class="scp-scan" aria-hidden="true"></div>
      <div class="scp-body"><div class="scp-id">ITEM #: ${esc(s.id)} <b class="scp-class" style="--c:${CLS[s.cls]}">${esc(s.cls.toUpperCase())}</b></div>
      <h3>${esc(s.name)}</h3><p>${esc(s.text)}</p>
      <div class="scp-meta">⌖ ${esc(s.place)} · <i>${where}</i></div>
      <div class="scp-credit">Fiction from the <a href="${esc(s.url)}" target="_blank" rel="noopener">SCP Wiki article ${esc(s.id)}</a> by ${esc(s.authors)}. Text summarised in our own words; licensed <a href="${L.url}" target="_blank" rel="noopener">${L.name}</a>.</div></div>`;
    card.hidden = false; card.classList.remove('scanning'); void card.offsetWidth; if (!reduce.matches) card.classList.add('scanning');
    card.querySelector('.scp-close').focus({ preventScroll: true });
  }
  const close = () => { card.hidden = true; };

  layer.addEventListener('click', e => { const m = e.target.closest('[data-scp]'); if (m) { e.stopPropagation(); open(m.dataset.scp); } });
  layer.addEventListener('keydown', e => { const m = e.target.closest('[data-scp]'); if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(m.dataset.scp); } });
  card.addEventListener('click', e => { if (e.target.closest('.scp-close')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden) close(); });

  function set(v) {
    on = v; toggle.setAttribute('aria-pressed', String(on)); toggle.classList.toggle('active', on);
    document.body.classList.toggle('scp-on', on);
    try { localStorage.setItem('atlas-scp', on ? 'on' : 'off'); } catch {}
    if (!on) close();
    draw(); window.dispatchEvent(new Event('atlas:scp'));
  }
  toggle.addEventListener('click', () => set(!on));
  addEventListener('atlas:camera', draw);
  addEventListener('atlas:render', draw);
  window.ATLAS_SCP_LAYER = { isOn: () => on, open };
  set(on);
})();
