'use strict';
/* Map legend (v1.2; v1.5 a link in the map's bottom-right corner). What the diamonds, leader lines and
   grey circles mean. Closed by default to keep the map clear; the link opens the panel upward.
   It closes on a second click, Escape or a click elsewhere. Swatches follow "Colour map by outcome". */
(() => {
  const stage = document.getElementById('mapStage');
  const box = document.createElement('div');
  box.className = 'map-legend'; box.id = 'mapLegend';
  box.innerHTML = '<div class="lg-panel" id="mapLegendPanel" hidden></div><button type="button" class="lg-link" aria-expanded="false" aria-controls="mapLegendPanel">◆ Map legend</button>';
  const panel = box.querySelector('.lg-panel'), link = box.querySelector('.lg-link');
  const diamond = c => `<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" transform="rotate(45 7 7)" fill="${c}"/></svg>`;
  function draw() {
    const byOutcome = state.colorBy === 'outcome';
    const swatches = (byOutcome ? Object.values(outcomes) : Object.values(categories)).map(x => `<span class="lg-swatch" title="${esc(x.label)}">${diamond(x.color)}<small>${esc(x.label)}</small></span>`).join('');
    if (window.ATLAS_SCP_LAYER?.isOn()) { panel.innerHTML = `<ul><li class="lg-scp"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 13.6 4.75v6.5L8 14.5 2.4 11.25v-6.5Z" fill="#0b0b0b" stroke="#e0574c" stroke-dasharray="2 1.2"/></svg><span><b>Dashed hexagon:</b> an SCP Foundation file (collaborative fiction). Colour shows its object class: <b style="color:#6fbf73">Safe</b>, <b style="color:#e2b74a">Euclid</b>, <b style="color:#e0574c">Keter</b>, <b style="color:#b48cf0">Thaumiel</b>. Fainter outline means the location is an estimate. Switch SCP off to see the real cases again.</span></li></ul>`; return; }
    panel.innerHTML = `<ul>
      <li><div class="lg-swatches">${swatches}</div><span>A case. Colour shows its ${byOutcome ? 'outcome' : 'category'}. Click for the details.</span></li>
      <li><svg viewBox="0 0 28 14" aria-hidden="true"><line x1="3" y1="11" x2="22" y2="4" stroke="#9a9a9a" stroke-width="1"/><circle cx="3" cy="11" r="1.8" fill="#9a9a9a"/><rect x="18.5" y="0.5" width="7" height="7" transform="rotate(45 22 4)" fill="#9a9a9a"/></svg><span>Cases close together are fanned out; the small dot marks the real spot.</span></li>
      <li><svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="#c4ced1" fill-opacity=".18" stroke="#c4ced1" stroke-opacity=".6"/></svg><span><b>Grey circle:</b> official records released by the U.S. government for that place. Bigger means more records. Click to read them on the side.</span></li>
    </ul>`;
  }
  function setOpen(open) {
    panel.hidden = !open; box.classList.toggle('open', open);
    link.setAttribute('aria-expanded', String(open));
    link.textContent = open ? '× Close legend' : '◆ Map legend';
  }
  link.addEventListener('click', e => { e.stopPropagation(); setOpen(panel.hidden); });
  document.addEventListener('click', e => { if (!panel.hidden && !box.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); link.focus(); } });
  stage.append(box);
  addEventListener('atlas:render', draw);
  addEventListener('atlas:scp', draw);
  draw();
})();
