'use strict';
const demoReports=window.ATLAS_REPORTS.map(r=>({...r,synthetic:true,year:2026}));
const realCases=window.ATLAS_CASES;
const categories={uap:{label:'UFO / UAP',color:'#9ed9c0'},cryptid:{label:'Cryptid',color:'#d7b77a'},paranormal:{label:'Paranormal',color:'#b5a2dc'},unexplained:{label:'Unexplained',color:'#7faecb'},ancient:{label:'Ancient enigmas',color:'#e39a7b'}};
const camera=new window.AtlasCamera();
// Outcome buckets come from each case's status line. Order matters: "Explained · … (disputed)" counts as explained.
const outcomes={explained:{label:'Explained',color:'#86c47c'},disputed:{label:'Disputed',color:'#e0b45c'},unresolved:{label:'Unresolved',color:'#e47f6c'},claim:{label:'Claims & folklore',color:'#a99ad8'}};
const outcomeOf=status=>/^(explained|likely explained|likely sky|likely hoax|hoax|no anomalous)/i.test(status)?'explained':/disputed|debated/i.test(status)?'disputed':/unverified|folklore|witness claim/i.test(status)?'claim':'unresolved';
for(const r of realCases)r.outcome=outcomeOf(r.status||'');
const state={layer:'official',cats:new Set(),query:'',cutoff:window.ATLAS_YEARS.max,decade:false,outcome:null,hynek:new Set(),evidence:new Set(),near:null,sort:'new',colorBy:'category',archive:true,archiveSpot:null,selected:realCases[0].id,zoom:1};
const freshUntil=new Map();
const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const project=([lon,lat])=>[(lon+180)/360*1000,(90-lat)/180*500+15];
const activeReports=()=>state.layer==='official'?realCases:demoReports;
window.ATLAS_FIND_REPORT=id=>[...realCases,...demoReports].find(r=>r.id===id);
// Natural Earth coastline and country-boundary geometry, projected with the incident coordinates.
const ns='http://www.w3.org/2000/svg';
const geo=window.ATLAS_WORLD;
const clip=document.createElementNS(ns,'clipPath');clip.id='landClip';
for(const d of geo.landPaths){
  const p=document.createElementNS(ns,'path');p.setAttribute('d',d);p.setAttribute('fill-rule','evenodd');$('land').append(p);
  const cp=p.cloneNode();cp.setAttribute('clip-rule','evenodd');clip.append(cp);
}
$('map').querySelector('defs').append(clip);
const borders=document.createElementNS(ns,'g');borders.id='countryBorders';borders.setAttribute('clip-path','url(#landClip)');borders.setAttribute('aria-hidden','true');
for(const d of geo.borderPaths){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);borders.append(p);}
$('mapContent').insertBefore(borders,$('markers'));
// Search matches every word, in any order, ignoring case, accents and punctuation: "roswell new mexico" finds Roswell.
const fold=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’'`]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const textMatches=(text,query=state.query)=>{const words=fold(query).split(' ').filter(Boolean);if(!words.length)return true;const hay=' '+fold(text)+' ';return words.every(w=>hay.includes(w));};
// US state abbreviations are searchable too ("roswell nm").
const usStates={Alabama:'AL',Alaska:'AK',Arizona:'AZ',Arkansas:'AR',California:'CA',Colorado:'CO',Connecticut:'CT',Delaware:'DE',Florida:'FL',Georgia:'GA',Hawaii:'HI',Idaho:'ID',Illinois:'IL',Indiana:'IN',Iowa:'IA',Kansas:'KS',Kentucky:'KY',Louisiana:'LA',Maine:'ME',Maryland:'MD',Massachusetts:'MA',Michigan:'MI',Minnesota:'MN',Mississippi:'MS',Missouri:'MO',Montana:'MT',Nebraska:'NE',Nevada:'NV','New Hampshire':'NH','New Jersey':'NJ','New Mexico':'NM','New York':'NY','North Carolina':'NC','North Dakota':'ND',Ohio:'OH',Oklahoma:'OK',Oregon:'OR',Pennsylvania:'PA','Rhode Island':'RI','South Carolina':'SC','South Dakota':'SD',Tennessee:'TN',Texas:'TX',Utah:'UT',Vermont:'VT',Virginia:'VA',Washington:'WA','West Virginia':'WV',Wisconsin:'WI',Wyoming:'WY'};
const placeAliases=place=>/United States/.test(place)?Object.entries(usStates).filter(([n])=>new RegExp('\\b'+n+'\\b').test(place)).map(([,a])=>a+' usa us').join(' '):/United Kingdom|England|Scotland|Wales/.test(place)?'uk britain':'';
const haystack=r=>r._hay??=`${placeAliases(r.place||'')} ${r.title} ${r.place} ${r.id} ${r.summary} ${r.source||''} ${r.status||''} ${categories[r.cat].label} ${r.dateLabel||''} ${r.year??''} ${r.hynek||''} ${window.ATLAS_HYNEK?.[r.hynek]||''} ${(r.evidence||[]).map(e=>window.ATLAS_EVIDENCE?.[e]||e).join(' ')} ${r.assessment||''} ${r.note||''}`;
// Great-circle distance in km, for "near a place".
const distanceKm=(a,b)=>{const rad=Math.PI/180,dl=(b.lat-a.lat)*rad,dn=(b.lon-a.lon)*rad,h=Math.sin(dl/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dn/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(h)));};
function matches(r,ignoreOutcome){
  if(state.cats.size&&!state.cats.has(r.cat))return false;
  if(!ignoreOutcome&&state.outcome&&r.outcome!==state.outcome)return false;
  if(state.hynek.size&&!state.hynek.has(r.hynek))return false;
  if(state.evidence.size&&![...state.evidence].every(e=>(r.evidence||[]).includes(e)))return false;
  if(state.near&&distanceKm(state.near,r)>state.near.km)return false;
  return textMatches(haystack(r));
}
const sorters={new:(a,b)=>(b.synthetic?b.day:b.year??-1e5)-(a.synthetic?a.day:a.year??-1e5),old:(a,b)=>(a.synthetic?a.day:a.year??1e5)-(b.synthetic?b.day:b.year??1e5),az:(a,b)=>a.title.localeCompare(b.title),near:(a,b)=>state.near?distanceKm(state.near,a)-distanceKm(state.near,b):0};
const sortReports=list=>[...list].sort((a,b)=>sorters[state.sort]?.(a,b)||a.title.localeCompare(b.title));
// The slider moves through "stops". Sourced cases: one stop per decade before 1900, then one per year,
// so the sparse early centuries take about a fifth of the track. Decade view: "Before 1900", then each decade.
function timeStops(){
  if(state.layer!=='official')return Array.from({length:31},(_,i)=>({v:i+1,from:1,to:i+1,label:String(i+1).padStart(2,'0')+' OCT'}));
  const {min,max}=window.ATLAS_YEARS,s=[];
  if(state.decade){s.push({v:Math.min(1899,max),from:-Infinity,to:1899,label:'Before 1900'});for(let d=1900;d<=max;d+=10)s.push({v:Math.min(d+9,max),from:d,to:d+9,label:d+'s'});return s;}
  const add=y=>s.push({v:y,from:-Infinity,to:y,label:String(y)});
  // Before 1900 there is one stop per dated case year, so a handful of early cases take only a sliver of the track.
  const early=[...new Set(realCases.map(r=>r.year).filter(y=>y!==null&&y<1900))].sort((a,b)=>a-b);
  add(min);for(const y of early)if(y>min)add(y);for(let y=Math.max(1900,min+1);y<=max;y++)add(y);return s;
}
function stopIndex(stops,cutoff){const i=stops.findIndex(s=>s.v>=cutoff);return i<0?stops.length-1:i;}
// Through-mode keeps undated folklore visible; the decade view shows dated cases only.
function timeWindow(){const stops=timeStops(),i=stopIndex(stops,state.cutoff);return {...stops[i],undated:!state.decade&&state.layer==='official',atEnd:i===stops.length-1};}
const inWindow=(v,w)=>v===null?w.undated:v>=w.from&&v<=w.to;
function filtered(){const w=timeWindow();return activeReports().filter(r=>matches(r)&&inWindow(r.synthetic?r.day:r.year,w));}
const markerColor=r=>state.colorBy==='outcome'&&r.outcome?outcomes[r.outcome].color:categories[r.cat].color;
// The decade (or year) that shows a given case, used when jumping straight to one.
function cutoffShowing(r){if(r.synthetic)return 31;if(!state.decade||r.year===null)return window.ATLAS_YEARS.max;const s=timeStops();return s[s.findIndex(x=>r.year<=x.to)].v;}
function renderCategories(){const reports=activeReports();$('categories').innerHTML=`<button class="category ${!state.cats.size?'active':''}" data-cat="all" aria-pressed="${!state.cats.size}">All signals <span class="count">${reports.length}</span></button>`+Object.entries(categories).map(([key,c])=>{const count=reports.filter(r=>r.cat===key).length;return `<button class="category ${state.cats.has(key)?'active':''}" style="--cat:${c.color}" data-cat="${key}" aria-pressed="${state.cats.has(key)}" ${!count?'disabled title="Available in the synthetic demo layer"':''}>${window.ATLAS_ICON(key)}${c.label}<span class="count">${count}</span></button>`;}).join('');}
function render(){const official=state.layer==='official';{const s=timeStops();state.cutoff=s[stopIndex(s,state.cutoff)].v;}const visible=sortReports(filtered());$('map').setAttribute('aria-label',official?'World map with approximate sourced case locations':'World map with synthetic incident markers');if(!visible.some(r=>r.id===state.selected))state.selected=visible[0]?.id||null;renderCategories();renderOutcomes(official);$('mapCount').textContent=visible.length;$('feedCount').textContent=String(visible.length).padStart(2,'0');
document.querySelectorAll('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layer===state.layer)));
$('layerNote').textContent=official?'Curated claims, folklore & research · approximate locations':'Fictional reports and synthetic illustrations · October 2026 demo';
$('dataBadgeTitle').textContent=official?'SOURCED CASES':'MAP: SYNTHETIC DEMO DATA';$('dataBadgeNote').textContent=official?'Source types and assessments disclosed.':'Fictional reports. No live reporting.';$('mapEnvironment').textContent=official?'SOURCED COLLECTION':'SYNTHETIC DEMO ENVIRONMENT';
$('reportList').innerHTML=visible.length?visible.map(r=>`<button class="report ${r.id===state.selected?'selected':''}" data-report="${r.id}" aria-pressed="${r.id===state.selected}"><div class="report-meta"><span class="category-tag" style="--cat:${categories[r.cat].color}">${categories[r.cat].label}</span><span>${r.hynek?`<b class="hynek-tag" title="${esc(window.ATLAS_HYNEK[r.hynek])}">${r.hynek}</b>`:''}${state.near&&state.sort==='near'?Math.round(distanceKm(state.near,r))+' km · ':''}${r.synthetic?String(r.day).padStart(2,'0')+' OCT':(r.year??'Undated')}</span></div><h3 class="case-title">${window.ATLAS_ICON(r.cat)}<span>${esc(r.title)}</span></h3><p>${esc(r.place)}<span class="arrow">↗</span></p></button>`).join(''):'<div class="empty"><strong>No signals in this view.</strong>Try another search, a later date, or reset the filters.</div>';
const now=performance.now();
$('markers').innerHTML=[...visible].sort((a,b)=>(a.id===state.selected)-(b.id===state.selected)).map(r=>{const [x,y]=project([r.lon,r.lat]),c=markerColor(r),selected=r.id===state.selected&&!state.archiveSpot,age=now-(freshUntil.get(r.id)??-1e9);return `<g class="marker ${selected?'selected':''} ${age<1600?'fresh':''}" style="${age<1600?`--age:-${Math.round(age)}ms`:''}" transform="translate(${x} ${y})" data-x="${x}" data-y="${y}" data-report="${esc(r.id)}" tabindex="0" role="button" aria-label="${esc(r.title)}, ${esc(r.place)}, ${r.synthetic?'synthetic report':'sourced record, approximate location'}" aria-pressed="${selected}"><title>${esc(r.title)} · ${r.synthetic?'Fictional report':'Approximate location'}</title><line class="leader" x1="0" y1="0" x2="0" y2="0" stroke="${c}"/><circle class="anchor" r="1.6" fill="${c}"/><circle class="pulse" r="10" stroke="${c}"/><circle r="15" fill="transparent"/><circle class="halo" r="${selected?18:11}" fill="${c}"/><circle class="ring" r="${selected?12:7}" stroke="${c}"/>${r.synthetic?`<circle r="${selected?4:3}" fill="${c}"/>`:`<path d="M0 -4.5L4.5 0L0 4.5L-4.5 0Z" fill="${c}"/>`}${selected?'<path d="M-23 0h6M17 0h6M0-23v6M0 17v6" stroke="'+c+'" stroke-width=".8"/>':''}</g>`;}).join('');
placeMarkers();
const r=visible.find(r=>r.id===state.selected);
$('detail').dataset.report=r?.id||'';
const focusButton=r?`<div class="case-actions"><button class="focus-case" data-focus-case="${esc(r.id)}">⌖ Focus on map</button><button class="share-case" data-share-case="${esc(r.id)}">🔗 Copy link</button></div>`:'';
if(!r)$('detail').innerHTML='<div class="empty"><strong>No incident selected.</strong>Adjust the filters to find a report.</div>';
else if(!r.synthetic){const linked=window.ATLAS_SEED.records.find(x=>r.sourceRef&&x.id.startsWith(r.sourceRef+'-'));$('detail').innerHTML=`<div class="detail-top"><span class="category-tag" style="--cat:${categories[r.cat].color}">${categories[r.cat].label}</span><span class="source-label">${esc(r.provenance)}</span></div><h2 class="case-title" style="--cat:${categories[r.cat].color}">${window.ATLAS_ICON(r.cat)}<span>${esc(r.title)}</span></h2><p class="detail-location">⌖ ${esc(r.place)}</p><div class="detail-id">${esc(r.id)} · Approximate locator</div>${focusButton}${caseImage(r)}<div class="location-note">${esc(r.precision)}</div><div class="case-status" style="--oc:${outcomes[r.outcome].color}"><span class="outcome-name">${outcomes[r.outcome].label}</span>${esc(r.status)}</div>${caseClass(r)}<dl class="detail-stats"><div><dt>INCIDENT</dt><dd>${esc(r.dateLabel)}</dd></div><div><dt>SOURCE</dt><dd>${esc(r.source)}</dd></div><div><dt>REVIEWED</dt><dd>${r.reviewed}</dd></div></dl><p class="detail-summary">${esc(r.summary)}</p><div class="context-note"><strong>SOURCE ASSESSMENT / CONTEXT</strong><p>${esc(r.assessment)}</p></div><div class="evidence-links"><a href="${esc(r.sourceUrl)}" target="_blank" rel="noopener noreferrer">Open original source ↗</a>${r.wiki&&r.wiki!==r.sourceUrl?`<a href="${esc(r.wiki)}" target="_blank" rel="noopener noreferrer">Wikipedia article ↗</a>`:''}${r.catalogUrl?`<a href="${esc(r.catalogUrl)}" target="_blank" rel="noopener noreferrer">View archival record ↗</a>`:''}${linked?.videoUrl?`<a href="${esc(linked.videoUrl)}" target="_blank" rel="noopener noreferrer">Open official video page ↗</a>`:''}</div><div class="source-preview"><span>▤</span><div>${esc(r.sourceType)}<small>Original source linked above. No synthetic incident photo.</small></div></div>${r.accessNote?`<p class="access-note">${esc(r.accessNote)}</p>`:''}<div class="detail-bottom">${r.provenance==='Government record'?'Government publication records a report; it does not verify an extraordinary explanation.':'Source attribution documents the account, not proof of an extraordinary explanation.'}</div>`;}
else $('detail').innerHTML=`<div class="detail-top"><span class="category-tag" style="--cat:${categories[r.cat].color}">${categories[r.cat].label}</span><span class="synthetic-label">FICTIONAL REPORT</span></div><h2 class="case-title" style="--cat:${categories[r.cat].color}">${window.ATLAS_ICON(r.cat)}<span>${esc(r.title)}</span></h2><p class="detail-location">⌖ ${esc(r.place)}</p><div class="detail-id">${r.id} · ${Math.abs(r.lat).toFixed(2)}° ${r.lat>=0?'N':'S'} / ${Math.abs(r.lon).toFixed(2)}° ${r.lon>=0?'E':'W'}</div>${focusButton}<dl class="detail-stats"><div><dt>REPORTED</dt><dd>${r.day} Oct 2026</dd></div><div><dt>LOCAL TIME</dt><dd>${r.time}</dd></div><div><dt>WITNESSES</dt><dd>${String(r.witnesses).padStart(2,'0')} (synthetic)</dd></div></dl><p class="detail-summary">${esc(r.summary)}</p><div class="context-note"><strong>ANALYST'S CONTEXT</strong><p>${esc(r.note)}</p></div><div class="detail-bottom">◇ Demo classification only. No evidence or verification claimed.</div>`;
const stops=timeStops(),ci=stopIndex(stops,state.cutoff),stop=stops[ci],{min,max}=window.ATLAS_YEARS;
$('timeline').min='0';$('timeline').max=String(stops.length-1);$('timeline').value=String(ci);$('timeline').setAttribute('aria-valuetext',official?(state.decade?stop.label:'through '+stop.label):'through '+stop.v+' October');$('timeline').setAttribute('aria-label',official?(state.decade?'Show sourced cases from this decade':'Show sourced entries through this year'):'Show October demo reports through this day');
$('timelineTitle').textContent=official?(state.decade?'DECADE VIEW / DATED CASES ONLY':'YEAR / UNDATED LORE INCLUDED'):'DEMO REPORT TIMELINE';$('rangePrompt').textContent=official?(state.decade?'Show the decade':'Show cases through'):'Show reports through';$('dateLabel').textContent=official?stop.label:stop.v+' Oct';$('rangeLabel').textContent=official?(state.decade?(ci?stop.from:min)+' — '+Math.min(stop.to,max):min+' — '+stop.v):`01 OCT — ${String(stop.v).padStart(2,'0')} OCT 2026`;
$('decadeMode').hidden=!official;$('decadeMode').setAttribute('aria-pressed',String(state.decade));
renderTimeline(official);window.dispatchEvent(new Event('atlas:render'));}
// Histogram bars and axis labels share the slider's scale, so a bar sits under the years it counts.
function renderTimeline(official){
  const stops=timeStops(),last=Math.max(1,stops.length-1),cur=stops[stopIndex(stops,state.cutoff)],{min,max}=window.ATLAS_YEARS;
  // Position of a year (or demo day) in slider steps, interpolated between stops.
  const at=v=>{if(state.decade){const i=stops.findIndex(s=>v<=s.to);return i<0?last:i;}let i=0;while(i<last&&stops[i+1].v<=v)i++;if(i>=last)return last;const a=stops[i].v,b=stops[i+1].v;return i+Math.max(0,(v-a)/(b-a));};
  const pct=p=>Math.max(0,Math.min(1,p/last))*100,val=r=>r.synthetic?r.day:r.year;
  const base=activeReports().filter(r=>matches(r));
  let bins;
  if(!official||state.decade)bins=stops.map((s,i)=>({a:i,b:i,from:official&&!i?min:(official?s.from:s.v),to:official?s.to:s.v,label:s.label}));
  else{bins=[];if(min<1900)bins.push({from:min,to:Math.min(1899,max)});for(let d=1900;d<=max;d+=10)bins.push({from:d,to:Math.min(d+9,max)});bins.forEach(b=>{b.a=at(b.from);b.b=at(b.to);b.label=b.from+'–'+b.to;});}
  const byOutcome=official&&state.colorBy==='outcome';
  $('histogram').innerHTML=bins.map(b=>{const items=base.filter(r=>val(r)!==null&&val(r)>=b.from&&val(r)<=b.to),left=pct(b.a-.5),width=pct(b.b+.5)-left,dim=b.from>cur.to||b.to<cur.from;
    let bg='';if(byOutcome&&items.length){let acc=0;bg='background:linear-gradient(to top,'+Object.entries(outcomes).map(([k,o])=>{const n=items.filter(r=>r.outcome===k).length,from=acc;acc+=n/items.length*100;return `${o.color} ${from.toFixed(1)}% ${acc.toFixed(1)}%`;}).join(',')+');';}
    return `<span class="${dim?'dim':''}${bg?' mixed':''}" style="left:${left.toFixed(3)}%;width:calc(${width.toFixed(3)}% - 3px);height:${items.length?Math.min(40,12+items.length*7):3}px;${bg}" title="${b.label}: ${items.length}"></span>`;}).join('');
  let ticks;
  if(!official)ticks=[1,8,15,22,31].map(d=>[d-1,String(d).padStart(2,'0')+' OCT']);
  else if(state.decade)ticks=stops.map((s,i)=>[i,i?s.label:'<1900']).filter(([i])=>i===0||i===last||[1920,1960,2000].includes(stops[i].from));
  else ticks=[min,1925,1950,1975,2000,max].filter((y,i,a)=>y>=min&&y<=max&&a.indexOf(y)===i).map(y=>[at(y),String(y)]).filter(([p],i,a)=>i===0||i===a.length-1||(p>last*.08&&p<last*.9));
  $('timelineAxis').innerHTML=ticks.map(([p,l])=>`<span style="left:${pct(p).toFixed(3)}%">${l}</span>`).join('');
}
function caseClass(r){const ev=r.evidence||[];if(!r.hynek&&!ev.length)return '';return `<div class="case-class">${r.hynek?`<span class="hynek-chip" title="Hynek / Vallée-style classification">${r.hynek} · ${esc(window.ATLAS_HYNEK[r.hynek])}</span>`:''}${ev.map(e=>`<span class="evidence-chip">${esc(window.ATLAS_EVIDENCE[e]||e)}</span>`).join('')}</div>`;}
function caseImage(r){const m=window.ATLAS_CASE_IMAGES?.[r.id];if(!m)return '';return `<figure class="case-image"><a href="${esc(m.page)}" target="_blank" rel="noopener noreferrer"><img src="${esc(m.src)}" alt="${esc(m.caption)}" loading="lazy"></a><figcaption>${esc(m.caption)}<small>${esc(m.credit)} · ${esc(m.license)} · <a href="${esc(m.page)}" target="_blank" rel="noopener noreferrer">file page ↗</a></small></figcaption></figure>`;}
// Outcome chips count the current view (category, search and time) before the outcome filter itself.
function renderOutcomes(official){
  $('outcomeBar').hidden=!official;if(!official)return;
  const w=timeWindow(),pool=realCases.filter(r=>matches(r,true)&&inWindow(r.year,w)),total=pool.length;
  $('outcomes').innerHTML=`<button class="outcome ${!state.outcome?'active':''}" data-outcome="" aria-pressed="${!state.outcome}">Any outcome <span class="count">${total}</span></button>`+Object.entries(outcomes).map(([k,o])=>{const n=pool.filter(r=>r.outcome===k).length;return `<button class="outcome ${state.outcome===k?'active':''}" data-outcome="${k}" style="--oc:${o.color}" aria-pressed="${state.outcome===k}"><i></i>${o.label} <span class="count">${n}</span></button>`;}).join('');
  $('outcomeChart').innerHTML=total?Object.entries(outcomes).map(([k,o])=>{const n=pool.filter(r=>r.outcome===k).length;return n?`<span style="flex:${n};--oc:${o.color}" class="${state.outcome&&state.outcome!==k?'dim':''}" title="${o.label}: ${n} of ${total} (${Math.round(n/total*100)}%)">${n/total>=.12?Math.round(n/total*100)+'%':''}</span>`:'';}).join(''):'<em>No cases in this view</em>';
  $('outcomeChart').setAttribute('aria-label','Outcome breakdown: '+Object.entries(outcomes).map(([k,o])=>`${o.label} ${pool.filter(r=>r.outcome===k).length}`).join(', '));
  $('colorByOutcome').checked=state.colorBy==='outcome';
}
// Markers keep a constant on-screen size at any zoom. Markers that would overlap
// at the current zoom fan out around their shared spot, with a leader line back to the true locator.
// On small screens markers grow (k>1) so each one stays a usable tap target.
const markerGrowth=()=>Math.max(1,Math.min(2.2,700/($('map').clientWidth||1000)));
function placeMarkers(){
  const k=markerGrowth(),z=camera.zoom,near=18*k/z,items=[...$('markers').children].map(g=>({g,x:+g.dataset.x,y:+g.dataset.y}));
  // Group transitively: a marker close to two groups joins them into one.
  let groups=[];
  for(const p of items){const hits=groups.filter(gr=>gr.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<near));groups=groups.filter(gr=>!hits.includes(gr));groups.push([p,...hits.flat()]);}
  for(const group of groups){
    const cx=group.reduce((s,p)=>s+p.x,0)/group.length,cy=group.reduce((s,p)=>s+p.y,0)/group.length,radius=group.length>1?near*(0.55+group.length*0.1):0;
    group.forEach((p,i)=>{const a=-Math.PI/2+i*2*Math.PI/group.length,px=cx+radius*Math.cos(a),py=cy+radius*Math.sin(a),line=p.g.querySelector('.leader'),anchor=p.g.querySelector('.anchor');
      p.g.setAttribute('transform',`translate(${px} ${py}) scale(${k/z})`);
      const u=z/k;line.setAttribute('x2',(p.x-px)*u);line.setAttribute('y2',(p.y-py)*u);anchor.setAttribute('cx',(p.x-px)*u);anchor.setAttribute('cy',(p.y-py)*u);
      p.g.classList.toggle('fanned',radius>0);});
  }
}
$('categories').addEventListener('click',e=>{const button=e.target.closest('[data-cat]');if(!button||button.disabled)return;const cat=button.dataset.cat;if(cat==='all')state.cats.clear();else state.cats.has(cat)?state.cats.delete(cat):state.cats.add(cat);render();});
document.querySelectorAll('[data-layer]').forEach(b=>b.addEventListener('click',()=>{stopPlay();state.layer=b.dataset.layer;state.cats.clear();state.query='';$('search').value='';state.decade=false;state.outcome=null;state.hynek.clear();state.evidence.clear();state.archiveSpot=null;state.cutoff=state.layer==='official'?window.ATLAS_YEARS.max:31;state.selected=activeReports()[0].id;camera.reset();render();applyCamera();}));
function selectReport(e){const el=e.target.closest('[data-report]');if(el){state.selected=el.dataset.report;state.archiveSpot=null;render();}}
$('reportList').addEventListener('click',selectReport);$('markers').addEventListener('click',selectReport);$('markers').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();const id=e.target.closest('[data-report]')?.dataset.report;selectReport(e);if(id)$('markers').querySelector(`[data-report="${id}"]`)?.focus();}});
$('search').addEventListener('input',e=>{state.query=e.target.value.toLowerCase().trim();render();});$('timeline').addEventListener('input',e=>{stopPlay();state.cutoff=timeStops()[Number(e.target.value)].v;render();});$('resetFilters').addEventListener('click',()=>{stopPlay();state.cats.clear();state.query='';state.outcome=null;state.hynek.clear();state.evidence.clear();state.near=null;if(state.sort==='near')state.sort='new';state.decade=false;state.cutoff=state.layer==='official'?window.ATLAS_YEARS.max:31;$('search').value='';render();});
$('outcomes').addEventListener('click',e=>{const b=e.target.closest('[data-outcome]');if(!b)return;state.outcome=b.dataset.outcome&&b.dataset.outcome!==state.outcome?b.dataset.outcome:null;render();});
$('colorByOutcome').addEventListener('change',e=>{state.colorBy=e.target.checked?'outcome':'category';render();});
$('decadeMode').addEventListener('click',()=>{const wasPlaying=!!playTimer;stopPlay();const year=state.cutoff;state.decade=!state.decade;const s=timeStops();state.cutoff=state.decade?s[s.findIndex(x=>year<=x.to)]?.v??s[s.length-1].v:Math.min(year,window.ATLAS_YEARS.max);render();if(wasPlaying)startPlay();});
// Play sweeps the slider forward one stop at a time. Cases that come into view pulse, and the newest one is selected.
let playTimer=null;
function stopPlay(){if(!playTimer)return;clearInterval(playTimer);playTimer=null;$('playTimeline').innerHTML='▶ Play history';$('playTimeline').setAttribute('aria-pressed','false');}
function playStep(){const stops=timeStops(),i=stopIndex(stops,state.cutoff);if(i>=stops.length-1){stopPlay();return;}const lo=stops[i].v+1,next=stops[i+1];state.cutoff=next.v;
  const arrivals=activeReports().filter(r=>{const v=r.synthetic?r.day:r.year;return v!==null&&v>=lo&&v<=next.to&&matches(r);}).sort((a,b)=>(a.synthetic?a.day:a.year)-(b.synthetic?b.day:b.year));
  const now=performance.now();for(const r of arrivals)freshUntil.set(r.id,now);if(arrivals.length){state.selected=arrivals[arrivals.length-1].id;state.archiveSpot=null;}
  render();if(i+1>=stops.length-1)stopPlay();}
function startPlay(){const stops=timeStops();if(stopIndex(stops,state.cutoff)>=stops.length-1){state.cutoff=stops[0].v;freshUntil.clear();const now=performance.now();for(const r of filtered())if((r.synthetic?r.day:r.year)!==null)freshUntil.set(r.id,now);render();}
  $('playTimeline').classList.remove('play-cta');$('playTimeline').innerHTML='❚❚ Pause';$('playTimeline').setAttribute('aria-pressed','true');
  playTimer=setInterval(playStep,state.layer!=='official'?320:state.decade?1500:150);}
$('playTimeline').addEventListener('click',()=>playTimer?stopPlay():startPlay());
function applyCamera(){state.zoom=camera.zoom;$('map').setAttribute('viewBox',camera.view().join(' '));placeMarkers();window.dispatchEvent(new Event('atlas:camera'));$('map').classList.toggle('can-pan',camera.zoom>1.001);$('zoomIn').disabled=camera.zoom>=camera.maxZoom-.001;$('zoomOut').disabled=camera.zoom<=1.001;if($('zoomReadout'))$('zoomReadout').textContent=camera.zoom.toFixed(1)+'×';if($('mapHint'))$('mapHint').textContent=camera.zoom>1.001?'Drag to pan · Home restores the world':'Zoom in, then drag to explore';}
function zoomBy(delta){camera.zoomTo(camera.zoom+delta);applyCamera();}
window.ATLAS_FOCUS_CASE=id=>{const r=window.ATLAS_FIND_REPORT(id);if(!r)return;stopPlay();if(state.layer!==(r.synthetic?'demo':'official'))state.decade=false;state.layer=r.synthetic?'demo':'official';state.cats.clear();state.query='';$('search').value='';state.outcome=null;state.hynek.clear();state.evidence.clear();state.near=null;state.archiveSpot=null;state.cutoff=cutoffShowing(r);state.selected=r.id;render();camera.focus(project([r.lon,r.lat]),2.4);applyCamera();window.dispatchEvent(new CustomEvent('atlas:show-case',{detail:{id}}));};
$('zoomIn').addEventListener('click',()=>zoomBy(.5));$('zoomOut').addEventListener('click',()=>zoomBy(-.5));$('resetView').addEventListener('click',()=>{camera.reset();applyCamera();});
$('aboutBtn').addEventListener('click',()=>$('aboutDialog').showModal());document.querySelector('.close-dialog').addEventListener('click',()=>$('aboutDialog').close());$('aboutDialog').addEventListener('click',e=>{if(e.target===$('aboutDialog')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close();}});document.addEventListener('keydown',e=>{if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();$('search').focus();}});
for(const id of ['officialCount','factCaseCount','aboutCaseCount'])$(id).textContent=realCases.length;
render();zoomBy(0);
let resizeTimer;addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(applyCamera,120);});

