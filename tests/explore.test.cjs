'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const grab=(file,re)=>{const m=fs.readFileSync(path.join(root,file),'utf8').match(re);assert.ok(m,`${file}: ${re}`);return Function('return ('+m[1]+')')();};

test('Every archive location is on the map or deliberately left off',()=>{
  const places=grab('archive-layer.js',/const places = (\{[\s\S]*?\});/),aliases=grab('archive-layer.js',/const aliases = (\{[\s\S]*?\});/);
  const offMap=new Set(['N/A','Not disclosed','Various','Moon','Low Earth Orbit','Low-Earth Orbit','Cislunar Space','Pacific Time Zone','']);
  for(const [lon,lat] of Object.values(places)){assert.ok(lon>=-180&&lon<=180&&lat>=-90&&lat<=90);}
  for(const target of Object.values(aliases))assert.ok(places[target],`alias target ${target}`);
  // runtime-data/ is only on the machine that runs the server; the public repo checks its saved archive snapshot.
  const live=path.join(root,'runtime-data/latest.json');
  const data=JSON.parse(fs.readFileSync(fs.existsSync(live)?live:path.join(root,'archive-seed.json'),'utf8'));
  const missing=[...new Set(data.records.map(r=>String(r.location||'').trim()))].filter(l=>!offMap.has(l)&&!places[aliases[l]||l]);
  assert.deepEqual(missing,[]);
});

test('Outcome buckets follow each case status',()=>{
  const outcomeOf=grab('app.js',/const outcomeOf=(status=>[^\n]*?);\n/);
  global.window={};require('../case-data.js');require('../expanded-cases.js');require('../world-cases.js');require('../more-cases.js');require('../strange-cases.js');
  const cases=window.ATLAS_CASES,by=k=>cases.filter(c=>outcomeOf(c.status)===k).map(c=>c.id);
  for(const c of cases)if(/^explained/i.test(c.status))assert.equal(outcomeOf(c.status),'explained',c.id);
  assert.ok(by('explained').includes('SRC-PHOENIX-1997'));
  assert.ok(by('disputed').includes('SRC-DYATLOV-1959'));
  assert.ok(by('unresolved').includes('SRC-TEHRAN-1976'));
  assert.ok(by('claim').includes('SRC-BLICKLING-LORE'));
  assert.equal(by('explained').length+by('disputed').length+by('unresolved').length+by('claim').length,cases.length);
});

test('World catalog entries are classified, sourced and placed on Earth',()=>{
  const ids=new Set();
  for(const c of window.ATLAS_CASES){
    assert.ok(!ids.has(c.id),c.id);ids.add(c.id);
    assert.ok(c.lat>=-90&&c.lat<=90&&c.lon>=-180&&c.lon<=180,c.id);
    assert.ok(/^https:\/\//.test(c.sourceUrl),c.id);
    assert.ok(c.hynek===''||window.ATLAS_HYNEK[c.hynek],c.id+' hynek '+c.hynek);
    for(const e of c.evidence)assert.ok(window.ATLAS_EVIDENCE[e],c.id+' evidence '+e);
  }
  assert.ok(window.ATLAS_CASES.find(c=>c.id==='SRC-ROSWELL-1947').wiki.endsWith('Roswell_incident'));
});

test('Case images are local, credited and freely licensed',()=>{
  require('../case-images.js');
  for(const [id,m] of Object.entries(window.ATLAS_CASE_IMAGES)){
    assert.ok(window.ATLAS_CASES.some(c=>c.id===id),id);
    assert.ok(fs.existsSync(path.join(root,m.src)),m.src);
    assert.match(m.license,/^(Public domain|CC0|CC BY(-SA)? [\d.]+)$/,id);
    assert.ok(m.credit&&m.caption&&m.page.startsWith('https://'),id);
  }
});

test('v1.1: Vanta is the default theme and the Mission control layout is wired in', () => {
  const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /<html lang="en" data-theme="vanta">/);
  for (const f of ['vanta.css', 'vanta-extra.css', 'mission.css', 'layout.js']) { assert.ok((html.includes(`"${f}"`) || html.includes(`"${f}?v=`)), f + ' linked'); assert.ok(fs.existsSync(path.join(root, f)), f + ' exists'); }
  assert.match(fs.readFileSync(path.join(root, 'theme.js'), 'utf8'), /saved \|\| 'vanta'/);
  // Data colours survive the greyscale conversion.
  const vanta = fs.readFileSync(path.join(root, 'vanta.css'), 'utf8');
  assert.ok(!/--uap:/.test(vanta));
});

test('v1.6: design themes are selectable and Vanta stays the default', () => {
  const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const theme = fs.readFileSync(path.join(root, 'theme.js'), 'utf8');
  for (const t of ['vanta', 'midnight', 'original', 'guide', 'bento', 'signal']) {
    assert.ok(html.includes(`<option value="${t}">`), t + ' in the Appearance drop-down');
    assert.ok(theme.includes(`${t}: '#`), t + ' allowed by theme.js');
  }
  for (const f of ['design-themes.css', 'design-themes-extra.css']) { assert.ok((html.includes(`"${f}"`) || html.includes(`"${f}?v=`)), f + ' linked'); assert.ok(fs.existsSync(path.join(root, f)), f + ' exists'); }
  assert.match(theme, /saved \|\| 'vanta'/);
  const css = fs.readFileSync(path.join(root, 'design-themes.css'), 'utf8');
  for (const t of ['guide', 'bento', 'signal']) assert.ok(css.includes(`html[data-theme=${t}]{--bg:`), t + ' generated');
});
