'use strict';
/* Guided tour (v1.0): fifteen stops through the history of the subject, from broadsheet omens
   to Navy infrared video. Each stop focuses its case on the map and opens its details. */
(() => {
  const $ = id => document.getElementById(id);
  const steps = [
    ['SRC-NUREMBERG-1561', 'Before "UFOs"', 'Long before flying saucers, strange skies were read as omens. Nuremberg’s 1561 broadsheet is the most reproduced example.'],
    ['SRC-AIRSHIP-1896', 'The airship wave', 'In 1896–97 Americans reported mystery airships, the technology they expected next. Newspapers filled the gaps with tall tales.'],
    ['SRC-FOOFIGHTERS-1944', 'War in the air', 'Allied crews over Europe and the Pacific reported balls of light pacing their aircraft. Each side suspected the other.'],
    ['SRC-ARNOLD-1947', 'The flying saucer is born', 'Kenneth Arnold’s report of nine objects near Mount Rainier went national, and a headline writer coined "flying saucer".'],
    ['SRC-ROSWELL-1947', 'Roswell', 'Two weeks later the Army announced it had a "flying disc", then retracted it within a day. The 1990s explanation: a Project Mogul balloon train.'],
    ['SRC-WASHINGTON-1952', 'Over the capital', 'In July 1952 radar targets and lights over Washington, D.C. produced the biggest press conference since the war and a CIA review.'],
    ['SRC-KELLY-1955', 'The entity era', 'Reports of occupants, such as Kelly–Hopkinsville’s "goblins", moved the subject from lights in the sky to close encounters.'],
    ['SRC-HILL-1961', 'Abduction', 'The Hills’ hypnosis sessions set the pattern for thousands of later abduction accounts.'],
    ['SRC-SOCORRO-1964', 'The classic landing', 'A police officer’s report of an egg-shaped craft and marks in the ground. Blue Book left it unidentified.'],
    ['SRC-SHAGHARBOUR-1967', 'Into the sea', 'Lights seen dropping into the water off Nova Scotia brought out police, the coast guard and navy divers.'],
    ['SRC-TEHRAN-1976', 'The intercepts', 'Two Iranian F-4s reported instruments failing near a brilliant object. A DIA report circulated it widely.'],
    ['SRC-RENDLESHAM-1980', 'Britain’s Roswell', 'USAF personnel at RAF Woodbridge investigated lights in the forest; the deputy commander’s memo became famous.'],
    ['SRC-BELGIUM-1990', 'The Belgian wave', 'Triangles over Belgium led the air force to scramble F-16s and to speak openly about it.'],
    ['SRC-PHOENIX-1997', 'Lights over Phoenix', 'Thousands of people, a "V" overhead, then flares over the range. Two events, often told as one.'],
    ['SRC-NIMITZ-2004', 'The modern turn', 'Navy pilots’ "Tic Tac" and its infrared video, released in 2017–2020, put UAP back on the official agenda.']
  ].filter(([id]) => window.ATLAS_FIND_REPORT(id));
  const card = document.createElement('div');
  card.className = 'tour-card'; card.hidden = true; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Guided tour');
  document.querySelector('.map-stage').after(card);
  let i = -1;
  function show(n) {
    i = Math.max(0, Math.min(steps.length - 1, n));
    const [id, heading, text] = steps[i], r = window.ATLAS_FIND_REPORT(id);
    window.ATLAS_FOCUS_CASE(id);
    card.hidden = false; document.body.classList.add('touring');
    card.innerHTML = `<div class="tour-top"><span class="eyebrow">GUIDED TOUR · ${i + 1} / ${steps.length}</span><button class="tour-close" aria-label="End tour">×</button></div><div class="tour-progress"><span style="width:${(i + 1) / steps.length * 100}%"></span></div><h3>${esc(heading)}</h3><p>${esc(text)}</p><div class="tour-case">${esc(r.dateLabel || r.year)} · ${esc(r.title)}</div><div class="tour-nav"><button data-tour="-1" ${i ? '' : 'disabled'}>← Back</button><button data-tour="details" class="tour-details">Case details</button><button data-tour="1" class="tour-next">${i === steps.length - 1 ? 'Finish ✓' : 'Next →'}</button></div>`;
    card.querySelector('.tour-next').focus({ preventScroll: true });
  }
  function end() { card.hidden = true; i = -1; document.body.classList.remove('touring'); }
  card.addEventListener('click', e => {
    if (e.target.closest('.tour-close')) return end();
    const b = e.target.closest('[data-tour]'); if (!b) return;
    if (b.dataset.tour === 'details') { if (window.ATLAS_OPEN_SHEET && matchMedia('(max-width:700px)').matches) window.ATLAS_OPEN_SHEET(b); else $('detail').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (b.dataset.tour === '1' && i === steps.length - 1) return end();
    show(i + Number(b.dataset.tour));
  });
  document.addEventListener('keydown', e => {
    if (i < 0 || document.querySelector('dialog[open]') || document.body.classList.contains('sheet-open')) return;
    if (e.key === 'Escape') end();
    else if (e.key === 'ArrowRight' && !e.target.closest('input,select,#map')) show(i + 1);
    else if (e.key === 'ArrowLeft' && !e.target.closest('input,select,#map')) show(i - 1);
  });
  $('startTour').addEventListener('click', () => i < 0 ? show(0) : end());
  window.ATLAS_TOUR = { start: () => show(0), end };
})();
