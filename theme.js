'use strict';
/* Colour themes. Vanta (pure black) is the default; the choice is
   remembered in this browser. */
(() => {
  const root = document.documentElement;
  const allowed = ['vanta', 'midnight', 'original'];
  const tint = { vanta: '#000000', midnight: '#040608', original: '#0b1013' };
  const controls = document.querySelectorAll('[data-theme-choice]');
  function choose(theme, remember) {
    if (!allowed.includes(theme)) theme = 'vanta';
    root.dataset.theme = theme;
    controls.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme)));
    document.querySelector('meta[name="theme-color"]').content = tint[theme];
    if (remember) try { localStorage.setItem('atlas-theme', theme); } catch {}
  }
  controls.forEach(button => button.addEventListener('click', () => choose(button.dataset.themeChoice, true)));
  let saved = null; try { saved = localStorage.getItem('atlas-theme'); } catch {}
  choose(saved || 'vanta', false);
})();
