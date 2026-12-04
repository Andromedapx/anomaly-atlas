'use strict';
/* Map legend (v1.2): what the diamonds, leader lines and grey circles mean. Collapsible; the
   open/closed state is remembered. The marker swatches follow "Colour map by outcome". */
(() => {
  const stage = document.getElementById('mapStage');
  const box = document.createElement('details');
  box.className = 'map-legend'; box.id = 'mapLegend';
  // Open by default on wide screens; closed on phones, where it would cover the map.
  let open = !matchMedia('(max-width:700px)').matches;
  try { const saved = localStorage.getItem('atlas-legend'); if (saved) open = saved === 'open'; } catch {}
  box.open = open;
  const diamond = c => `<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" transform="rotate(45 7 7)" fill="${c}"/></svg>`;
  function draw() {
    const byOutcome = state.colorBy === 'outcome';
    const swatches = (byOutcome ? Object.values(outcomes) : Object.values(categories)).map(x => `<span class="lg-swatch" title="${esc(x.label)}">${diamond(x.color)}<small>${esc(x.label)}</small></span>`).join('');
    box.innerHTML = `<summary>Legend</summary><ul>
      <li><div class="lg-swatches">${swatches}</div><span>A case. Colour shows its ${byOutcome ? 'outcome' : 'category'}. Click for the details.</span></li>
      <li><svg viewBox="0 0 28 14" aria-hidden="true"><line x1="3" y1="11" x2="22" y2="4" stroke="#9a9a9a" stroke-width="1"/><circle cx="3" cy="11" r="1.8" fill="#9a9a9a"/><rect x="18.5" y="0.5" width="7" height="7" transform="rotate(45 22 4)" fill="#9a9a9a"/></svg><span>Cases close together are fanned out; the small dot marks the real spot.</span></li>
      <li><svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="#c4ced1" fill-opacity=".18" stroke="#c4ced1" stroke-opacity=".6"/></svg><span><b>Grey circle:</b> official records released by the U.S. government for that place. Bigger means more records. Click to read them on the side.</span></li>
    </ul>`;
  }
  box.addEventListener('toggle', () => { try { localStorage.setItem('atlas-legend', box.open ? 'open' : 'closed'); } catch {} });
  stage.append(box);
  addEventListener('atlas:render', draw);
  draw();
})();
