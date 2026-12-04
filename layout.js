'use strict';
/* Mission control layout (v1.1). On wide screens the atlas becomes one screen with no page scroll:
   filters in a left rail, the map in the middle with the timeline docked under it, and the case
   list and dossier on the right. "Classic" restores the long page. The choice is remembered.
   Phones and narrow windows always get the stacked layout. */
(() => {
  const $ = id => document.getElementById(id);
  const wide = matchMedia('(min-width:1180px)');
  const header = document.querySelector('header'), main = document.querySelector('main');
  const workspace = document.querySelector('.workspace');
  const themes = document.querySelector('.theme-switcher'), themeHome = themes.parentElement;

  // The rail holds the filter blocks in their existing order, so the stacked layout is unchanged.
  const rail = document.createElement('aside');
  rail.className = 'rail'; rail.id = 'filterRail'; rail.setAttribute('aria-label', 'Filters');
  const grid = document.createElement('div');
  grid.className = 'mission-grid';
  workspace.before(grid);
  grid.append(rail, workspace);
  for (const el of [document.querySelector('.layer-bar'), document.querySelector('.toolbar'), $('outcomeBar'), $('investigator'), $('viewFacts')]) rail.append(el);

  const railHead = document.createElement('div');
  railHead.className = 'rail-head';
  railHead.innerHTML = '<span class="eyebrow">FILTERS</span><span id="railCount"></span>';
  rail.prepend(railHead);

  const toggle = document.createElement('button');
  toggle.id = 'layoutToggle'; toggle.className = 'layout-toggle'; toggle.type = 'button';
  const tools = document.createElement('div');
  tools.className = 'header-tools';
  header.querySelector('.version').before(tools);
  tools.append(toggle);

  let pref = 'mission';
  try { pref = localStorage.getItem('atlas-layout') || 'mission'; } catch {}
  function apply() {
    const on = wide.matches && pref === 'mission';
    document.body.classList.toggle('mission', on);
    toggle.hidden = !wide.matches;
    toggle.textContent = pref === 'mission' ? '☰ Classic layout' : '⊞ Mission control';
    toggle.title = pref === 'mission' ? 'Switch to the long, scrolling page' : 'Switch to the one-screen layout';
    // The theme picker moves into the header when the intro is hidden.
    if (on && themes.parentElement !== tools) tools.prepend(themes);
    if (!on && themes.parentElement !== themeHome) themeHome.append(themes);
    if (on) $('investigator').open = true;
    dispatchEvent(new Event('resize'));
  }
  toggle.addEventListener('click', () => {
    pref = pref === 'mission' ? 'classic' : 'mission';
    try { localStorage.setItem('atlas-layout', pref); } catch {}
    apply();
  });
  wide.addEventListener('change', apply);
  addEventListener('atlas:render', () => { $('railCount').textContent = $('mapCount')?.textContent || ''; });
  apply();
})();
