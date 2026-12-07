'use strict';
/* Colour themes. Vanta (pure black) is the default; the choice is remembered in this
   browser. v1.6 adds three design themes (Field guide, Bento, Night signal), chosen from
   the same Appearance drop-down. */
(() => {
  const root = document.documentElement;
  const tint = { vanta: '#000000', midnight: '#040608', original: '#0b1013', guide: '#efe7d6', bento: '#e8e6df', signal: '#040806' };
  const allowed = Object.keys(tint);
  const select = document.getElementById('themeSelect');
  function choose(theme, remember) {
    if (!allowed.includes(theme)) theme = 'vanta';
    root.dataset.theme = theme;
    if (select) select.value = theme;
    document.querySelector('meta[name="theme-color"]').content = tint[theme];
    if (remember) try { localStorage.setItem('atlas-theme', theme); } catch {}
    dispatchEvent(new CustomEvent('atlas:theme', { detail: { theme } }));
  }
  select?.addEventListener('change', () => choose(select.value, true));
  let saved = null; try { saved = localStorage.getItem('atlas-theme'); } catch {}
  choose(saved || 'vanta', false);
})();
