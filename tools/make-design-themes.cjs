'use strict';
/* Builds design-themes.css: the Field guide, Bento and Night signal themes (v1.6).
   Like tools/make-vanta.cjs, it rescopes every rule that sets a colour and recolours it:
   interface greys are mapped by lightness onto each theme's own scale (paper to ink for the
   light themes), the mint accent becomes the theme accent, and data colours (categories and
   outcomes) become the theme's data palette. Colours set inline by the scripts are remapped
   with attribute selectors. Hand tweaks (fonts, shapes, the map) live in design-themes-extra.css.
   Run after changing a stylesheet:  node tools/make-design-themes.cjs  */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const files = ['style.css', 'enhancements.css', 'themes.css', 'archive.css', 'refinements.css', 'collection.css', 'explore.css', 'mission.css', 'mobile.css'];

// Original interface scale (by luminance) and data colours.
const ANCHOR_SRC = ['0b1013', '10171b', '233035', '87999d', 'e4e9e6'];
const CAT_SRC = { uap: '9ed9c0', cryptid: 'd7b77a', paranormal: 'b5a2dc', unexplained: '7faecb', ancient: 'e39a7b' };
const OUT_SRC = { explained: '86c47c', disputed: 'e0b45c', unresolved: 'e47f6c', claims: 'a99ad8' };
const EXTRA_SRC = { e0b45c: 'disputed', e47f6c: 'unresolved', a99ad8: 'claims', '86c47c': 'explained' };

const THEMES = {
  guide: {
    scale: ['efe7d6', 'f8f2e4', 'cdbf9f', '6a604f', '1c1813'], below: 'efe7d6', above: '120f0b', light: true,
    accent: 'b42d1a', accentFill: 'b42d1a',
    cat: { uap: '1d4ea6', cryptid: '8a5a10', paranormal: '7b3a8f', unexplained: '0b6f70', ancient: 'b5501f' },
    out: { explained: '4f6f46', disputed: 'a0690a', unresolved: 'b42d1a', claims: '4b5191' },
  },
  bento: {
    scale: ['e8e6df', 'ffffff', 'dcdad2', '5f5e58', '0e0e0f'], below: 'e8e6df', above: '000000', light: true,
    accent: '0e0e0f', accentFill: '0e0e0f',
    cat: { uap: '3d5afe', cryptid: '0f9f6e', paranormal: 'e0408f', unexplained: 'd99100', ancient: 'f0561d' },
    out: { explained: '1f7a4d', disputed: '9a6400', unresolved: 'c4261c', claims: '4152b8' },
  },
  signal: {
    scale: ['040806', '08110d', '18382a', '82ab96', 'd9f7e6'], below: '010302', above: 'eefff5', light: false,
    accent: '57f2a0', accentFill: '57f2a0',
    cat: { uap: '57f2a0', cryptid: 'ffd166', paranormal: 'ff7ad9', unexplained: '5ad1ff', ancient: 'ff8a4c' },
    out: { explained: '6fa58a', disputed: 'ffd166', unresolved: 'ff5f56', claims: '5ad1ff' },
  },
};

const rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
const hex2 = n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
const lum = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function hsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function fromHsl(h, s, l) {
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  return [0, 8, 4].map(n => 255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
}
const srcLum = ANCHOR_SRC.map(h => lum(rgb(h)));

function recolour(hex, theme, ctx) {
  let s = hex.slice(1); let alpha = '';
  if (s.length === 4 || s.length === 8) { alpha = s.length === 4 ? s[3] + s[3] : s.slice(6); s = s.length === 4 ? s.slice(0, 3) : s.slice(0, 6); }
  if (s.length === 3) s = s.split('').map(c => c + c).join('');
  s = s.toLowerCase();
  const T = THEMES[theme];
  // Data colours: categories (only in data contexts for the shared mint), then outcomes.
  for (const [k, v] of Object.entries(CAT_SRC)) if (v === s && (k !== 'uap' || ctx.data)) return '#' + T.cat[k] + alpha;
  if (EXTRA_SRC[s]) return '#' + T.out[EXTRA_SRC[s]] + alpha;
  const c = rgb(s), [h, sat, l] = hsl(c);
  // The mint accent family.
  if (sat > .2 && l > .3 && h >= 130 && h <= 190) return '#' + (ctx.fill ? T.accentFill : T.accent) + alpha;
  // Other saturated colours (warnings, archive gold): keep for dark themes, deepen for paper.
  if (sat > .35 && l > .25) {
    if (!T.light) return '#' + s + alpha;
    return '#' + fromHsl(h, Math.min(1, sat * 1.1), Math.min(.42, Math.max(.28, 1 - l))).map(hex2).join('') + alpha;
  }
  // Interface greys: piecewise along the theme scale by luminance.
  const y = lum(c), scale = T.scale.map(rgb);
  let out;
  if (y <= srcLum[0]) out = mix(rgb(T.below), scale[0], srcLum[0] ? y / srcLum[0] : 1);
  else if (y >= srcLum[4]) out = mix(scale[4], rgb(T.above), Math.min(1, (y - srcLum[4]) / (255 - srcLum[4])));
  else { let i = 0; while (y > srcLum[i + 1]) i++; out = mix(scale[i], scale[i + 1], (y - srcLum[i]) / (srcLum[i + 1] - srcLum[i])); }
  return '#' + out.map(hex2).join('') + alpha;
}
const rgbaToHex = m => {
  const p = m.slice(m.indexOf('(') + 1, -1).split(/[\s,/]+/).filter(Boolean);
  const a = p[3] === undefined ? '' : hex2(parseFloat(p[3]) * (p[3].endsWith('%') ? 2.55 : 255));
  return '#' + p.slice(0, 3).map(v => hex2(parseFloat(v))).join('') + a;
};

const dataSelector = /\.(swatch|marker|legend-dot|key-dot|category-tag|seg|outcome)\b|\[data-(cat|outcome)\b|--cat|--oc/i;
const splitSel = sel => { const out = []; let d = 0, cur = ''; for (const ch of sel) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; };
const scope = (sel, theme) => splitSel(sel).map(p => {
  p = p.trim(); if (!p) return null;
  if (/^html\[data-theme/.test(p)) return null;   // other themes' own rules
  if (/^(html|:root)\b/.test(p)) return p.replace(/^(html|:root)/, `html[data-theme=${theme}]`);
  return `html[data-theme=${theme}] ` + p;
}).filter(Boolean).join(',');
const COLOUR = /rgba?\([^)]*\)|#[0-9a-f]{8}\b|#[0-9a-f]{6}\b|#[0-9a-f]{3,4}\b/gi;

function walk(css, theme, emit) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let i = 0, out = '';
  while (i < css.length) {
    const open = css.indexOf('{', i); if (open < 0) break;
    const head = css.slice(i, open).trim();
    if (/^@(media|supports)/.test(head)) {
      let depth = 1, j = open + 1; while (depth && j < css.length) { if (css[j] === '{') depth++; else if (css[j] === '}') depth--; j++; }
      const inner = walk(css.slice(open + 1, j - 1), theme);
      if (inner) out += head + '{' + inner + '}\n';
      i = j; continue;
    }
    if (head.startsWith('@')) { // skip keyframes and other blocks whole
      let depth = 1, j = open + 1; while (depth && j < css.length) { if (css[j] === '{') depth++; else if (css[j] === '}') depth--; j++; }
      i = j; continue;
    }
    const close = css.indexOf('}', open); if (close < 0) break;
    const body = css.slice(open + 1, close); i = close + 1;
    const decls = body.split(';').map(d => d.trim()).filter(d => COLOUR.test(d) && (COLOUR.lastIndex = 0, true));
    COLOUR.lastIndex = 0;
    if (!decls.length) continue;
    const sel = scope(head, theme); if (!sel) continue;
    const data = dataSelector.test(head);
    out += `${sel}{${decls.map(d => {
      const prop = d.slice(0, d.indexOf(':')).trim();
      const ctx = { data: data || /^--(uap|cryptid|paranormal|unexplained|ancient|cat|oc)\b/.test(prop), fill: /^(background|fill)/.test(prop) };
      return d.replace(COLOUR, m => recolour(m.startsWith('rgb') ? rgbaToHex(m) : m, theme, ctx));
    }).join(';')}}\n`;
  }
  return out;
}

let css = '/* Generated by tools/make-design-themes.cjs. Edit design-themes-extra.css for hand tweaks. */\n';
for (const theme of Object.keys(THEMES)) {
  const T = THEMES[theme];
  css += `\n/* ===== ${theme} ===== */\n`;
  for (const f of files) { const part = walk(fs.readFileSync(path.join(root, f), 'utf8'), theme); if (part) css += `/* ${f} */\n` + part; }
  // Colours the scripts write inline (category and outcome tags, map markers, histogram).
  const pairs = [...Object.entries(CAT_SRC).map(([k, v]) => [v, T.cat[k]]), ...Object.entries(OUT_SRC).map(([k, v]) => [v, T.out[k]]),
    ['e0b45c', T.out.disputed], ['e47f6c', T.out.unresolved], ['a99ad8', T.out.claims]];
  const seen = new Set();
  css += '/* inline colours from the scripts */\n';
  for (const [from, to] of pairs) {
    if (seen.has(from)) continue; seen.add(from);
    const p = `html[data-theme=${theme}]`;
    css += `${p} [style*="--cat:#${from}"]{--cat:#${to}!important}${p} [style*="--oc:#${from}"]{--oc:#${to}!important}` +
      `${p} [stroke="#${from}"]{stroke:#${to}}${p} [fill="#${from}"]{fill:#${to}}\n`;
  }
}
fs.writeFileSync(path.join(root, 'design-themes.css'), css);
console.log('design-themes.css', css.length, 'bytes,', css.split('\n').length, 'lines');
