'use strict';
/* More cases (v1.2): recent viral cases, famous "light" phenomena and two cryptids. Each names
   its own source. Wikipedia entries link the article used; the two newest cases have no
   encyclopedia article yet, so they cite news reports and say plainly that nothing is verified. */
(() => {
  const W = 'https://en.wikipedia.org/wiki/';
  const wp = (t, extra = {}) => ({ source: 'Wikipedia', sourceUrl: W + encodeURIComponent(t.replace(/ /g, '_')), provenance: 'Encyclopedia summary', sourceType: 'Encyclopedia article · cited references inside', ...extra });
  const news = (name, url) => ({ source: name, sourceUrl: url, provenance: 'News report', sourceType: 'News coverage · claims not independently verified' });
  const add = [
    { id: 'NAZCA-2017', cat: 'uap', title: 'The Nazca “mummies”', place: 'Nazca region, Ica, Peru', lat: -14.83, lon: -74.94, year: 2017, dateLabel: '2017 · shown to Mexico’s Congress 12 Sep 2023',
      status: 'Likely hoax · Peruvian prosecutors: manufactured dolls', hynek: 'CR', evidence: ['physical'],
      summary: 'Small three-fingered “mummies”, said to come from a mine near Nazca, were promoted as non-human by Mexican journalist Jaime Maussan, first in 2017 and again before Mexico’s Congress in 2023.',
      assessment: 'A 2017 Peruvian prosecutors’ report called such bodies recently made dolls covered in paper and glue. UNAM denied endorsing the claims; experts describe an assemblage of human and animal bones.',
      ...wp('Jaime Maussan') },
    { id: 'BUGA-2025', cat: 'uap', title: 'The Buga sphere', place: 'Buga, Valle del Cauca, Colombia', lat: 3.9, lon: -76.3, year: 2025, dateLabel: 'Mar 2025',
      status: 'Unverified · origin unknown; hoax or art project suspected', hynek: 'CR', evidence: ['physical', 'film'],
      summary: 'A shiny metal sphere was filmed moving erratically over Buga, then found on the ground nearby. Etched with symbols, it went viral as a “crashed orb” and was taken to researchers in Mexico.',
      assessment: 'Claims about X-rays, materials and effects on witnesses come from promoters and have not been independently published. Sceptics point to man-made features and suspect a hoax or art piece.',
      ...news('Fox News', 'https://www.foxnews.com/us/scientists-discover-mysterious-sphere-colombia-sparking-ufo-speculation') },
    { id: 'JELLYFISH-2018', cat: 'uap', title: 'The “jellyfish” UAP over Iraq', place: 'U.S. joint operations base, Iraq (base not confirmed)', lat: 33.3, lon: 43.6, year: 2018, dateLabel: 'Oct 2018 · video released 9 Jan 2024',
      status: 'Unresolved · leaked footage, not officially confirmed', hynek: 'NL', evidence: ['film', 'military'],
      summary: 'Infrared video, said to be from a U.S. base in Iraq, shows a jellyfish-shaped object drifting over the base and changing temperature. Filmmaker Jeremy Corbell released it in January 2024.',
      assessment: 'The Pentagon has not commented on it. A former Marine said it was a “ghost story” on base and dated it to 2017; a tethered balloon has been suggested but not confirmed.',
      ...news('Global News', 'https://globalnews.ca/news/10216527/jellyfish-ufo-iraq-video-uap') },
    { id: 'MARFA', cat: 'unexplained', title: 'The Marfa lights', place: 'Near Marfa, Texas, United States', lat: 30.25, lon: -103.88, year: 1957, dateLabel: 'Reported since the 1950s',
      status: 'Explained · distant car headlights bent by warm desert air', hynek: 'NL', evidence: ['multiple'],
      summary: 'Glowing balls of light seen on the horizon east of Marfa, now watched from a roadside viewing area.',
      assessment: 'Observers who studied the lights from 2000 to 2008 concluded they were car headlights on a distant highway, distorted by layers of warm air.',
      ...wp('Marfa lights') },
    { id: 'MINMIN', cat: 'unexplained', title: 'The Min Min light', place: 'Boulia, outback Queensland, Australia', lat: -22.91, lon: 139.91, year: null, dateLabel: 'Outback folklore',
      status: 'Folklore · leading theory a Fata Morgana mirage', hynek: 'NL', evidence: [],
      summary: 'A fuzzy light that hovers near the horizon in outback Australia, said to follow travellers and vanish when approached.',
      assessment: 'Neuroscientist Jack Pettigrew proposed a Fata Morgana: distant lights carried over the horizon by layers of air. Insects and marsh gas have also been suggested.',
      ...wp('Min Min light') },
    { id: 'NAGA', cat: 'unexplained', title: 'Naga fireballs of the Mekong', place: 'Phon Phisai, Nong Khai, Thailand', lat: 18.02, lon: 103.08, year: null, dateLabel: 'Each October, end of Buddhist Lent',
      status: 'Disputed · tracer fire filmed in 2002; locals credit the Naga serpent', hynek: 'NL', evidence: ['mass'],
      summary: 'Reddish balls of light rise from the Mekong River each year around Wan Ok Phansa, watched by festival crowds.',
      assessment: 'A 2002 Thai TV documentary filmed Lao soldiers firing tracer rounds across the river. Others propose marsh gas; the festival keeps its traditional explanation.',
      ...wp('Naga fireball') },
    { id: 'BROWNMOUNTAIN', cat: 'unexplained', title: 'The Brown Mountain lights', place: 'Brown Mountain, North Carolina, United States', lat: 35.92, lon: -81.83, year: 1912, dateLabel: 'Reported since about 1912',
      status: 'Explained · trains, car headlights and brush fires (USGS, 1922)', hynek: 'NL', evidence: ['official'],
      summary: 'Ghost lights reported over Brown Mountain since the 1910s, later given invented older backstories.',
      assessment: 'In 1922 USGS geologist George Mansfield mapped the sightings and showed they matched trains, headlights and brush fires.',
      ...wp('Brown Mountain lights') },
    { id: 'PAULDING', cat: 'unexplained', title: 'The Paulding Light', place: 'Robbins Pond Road, near Paulding, Michigan, United States', lat: 46.352, lon: -89.179, year: 1966, dateLabel: '1966 onward',
      status: 'Explained · headlights on U.S. 45 (Michigan Tech, 2010)', hynek: 'NL', evidence: [],
      summary: 'A light that appears most nights in a valley in Michigan’s Upper Peninsula, tied to local ghost stories.',
      assessment: 'In 2010 Michigan Tech students saw car headlights through a telescope and recreated the light by driving a stretch of U.S. 45.',
      ...wp('Paulding Light') },
    { id: 'SKINWALKER', cat: 'paranormal', title: 'Skinwalker Ranch', place: 'Near Ballard, Uintah Basin, Utah, United States', lat: 40.258, lon: -109.888, year: 1996, dateLabel: 'Claims published 1996',
      status: 'Unverified · decades of claims, no publishable evidence', hynek: 'CE1', evidence: ['multiple'],
      summary: 'A ranch famed for reports of UFOs, strange creatures and cattle mutilations, studied by Robert Bigelow’s NIDS and later TV productions.',
      assessment: 'Even its investigators admitted difficulty getting evidence fit for scientific publication.',
      ...wp('Skinwalker Ranch') },
    { id: 'DOVER-1977', cat: 'cryptid', title: 'The Dover Demon', place: 'Dover, Massachusetts, United States', lat: 42.245, lon: -71.283, year: 1977, dateLabel: '21–22 Apr 1977',
      status: 'Unverified · police suspected a school-holiday hoax', hynek: 'CE3', evidence: ['entity', 'multiple'],
      summary: 'Three teenagers separately reported a thin, big-headed creature with glowing eyes over two nights.',
      assessment: 'Police called it probably a school vacation hoax; researchers suggest a misidentified animal. It is often compared to close-encounter reports.',
      ...wp('Dover Demon') },
    { id: 'CHUPACABRA-1995', cat: 'cryptid', title: 'The chupacabra of Puerto Rico', place: 'Canóvanas, Puerto Rico', lat: 18.38, lon: -65.9, year: 1995, dateLabel: 'Mar–Aug 1995',
      status: 'Folklore · later sightings identified as mangy canids', hynek: 'CE3', evidence: ['entity'],
      summary: 'Dead livestock with puncture wounds and a spiny, alien-looking “goat-sucker” described in Canóvanas launched a legend across the Americas.',
      assessment: 'No creature was ever found. Investigated “chupacabras” in Mexico and the U.S. turned out to be dogs and coyotes with severe mange.',
      ...wp('Chupacabra') }
  ];
  for (const c of add) window.ATLAS_CASES.push({ ...c, id: 'SRC-' + c.id, wiki: c.source === 'Wikipedia' ? c.sourceUrl : undefined,
    precision: 'Approximate locator for the place named; not a precise site.', reviewed: '3 Dec 2026', synthetic: false });
  window.ATLAS_CASES.sort((a, b) => (b.year ?? -1) - (a.year ?? -1) || a.title.localeCompare(b.title));
  const years = window.ATLAS_CASES.map(c => c.year).filter(y => y !== null);
  window.ATLAS_YEARS = { min: Math.min(...years), max: Math.max(...years) };
})();
