# Anomaly Atlas v1.5

New in v1.5 (`scp.js`, `scp-layer.js`, `scp.css`):
- **Fiction · SCP layer**, off by default: 17 SCP Foundation entries as dashed hexagons, coloured by object class. Clicking opens a classified-file card stamped FICTION. Never counted with real cases, filters, tour, exports or Surprise me.
- Licensing: SCP Wiki content is CC BY-SA 3.0. Summaries are our own words; each card credits the article authors and links the article. Images are used only where the article’s licensing box lists a free licence (CC BY-SA, CC BY, CC0, public domain); each is credited. Entries without one get an original “censored” drawing made in SVG by this site (no SCP art copied, blurred or covered).
- Locations: from the story where given; region-only or estimated otherwise, and labelled as such.


New in v1.4 (`strange-cases.js`):
- **Ancient enigmas**, a fifth category (terracotta, pyramid icon): 17 sites wrapped in mystery claims, including Puma Punku, Nazca Lines, Sacsayhuamán, Marcahuasi, Teotihuacan, Giza, the Bosnian “pyramids”, Ġgantija (the Maltese giants legend), the Ħal Saflieni Hypogeum, Malta’s cart ruts, Göbekli Tepe, Baalbek, the Antikythera mechanism, Stonehenge, Yonaguni, the moai and Gunung Padang. Undated unless a claim has a date; each states the archaeological finding.
- **12 cryptids, 8 hauntings, 11 unexplained cases** and Operation Highjump, each from its English Wikipedia article.
- 37 more freely licensed photos (93 in all). Artist’s impressions were left out.
- Play history runs about a third slower. Intro line now reads “Keep an open mind.”


New in v1.3:
- **Seven more classic cases** (147 in all): Boianai 1959, RB-47 1957, Coyne helicopter 1973, Delphos 1971, Allagash 1976, Cosford 1993 and Dalnegorsk (Height 611) 1986. Sources: the Condon Report, local news (Richland Source, High Plains Public Radio) and the Russian Wikipedia.
- Four more freely licensed photos (56 in all).


New in v1.2:
- **Map legend** (`legend.js`; since v1.4.1 a “◆ Map legend” link in the map’s bottom-right corner that opens upward, or as a bottom sheet on phones): explains the coloured diamonds, the fanned-out markers and the grey circles (official U.S. archive records). Open by default on wide screens, closed on phones; remembered.
- **Real photos in the map preview**: hovering a case shows its photo when it has one. 52 cases have a freely licensed photo (public domain or Creative Commons), each credited. No invented or AI-generated pictures.
- **More cases** (140 in all): Nazca "mummies", Buga sphere, "jellyfish" UAP, Florence 1954, Broad Haven, Utsuro-bune, Trindade Island, Corporal Valdés, Kofu, Tully, Coyame, Route 35, plus famous lights (Marfa, Min Min, Naga fireballs, Brown Mountain, Paulding), Skinwalker Ranch, the Dover Demon and the chupacabra (`more-cases.js`).
- **Synthetic demo layer retired** from the interface.


New in v1.1:
- **Mission control layout** (screens 1180 px and wider): one screen, no page scroll. Filters sit in a left rail, the map fills the centre with the timeline docked under it, and the case list and dossier share the right column. The official-archive spotlight is below the map in the centre column. "Classic layout" in the header restores the long page; the choice is remembered. Phones and narrow windows keep the stacked layout. (`layout.js`, `mission.css`)
- **Vanta theme**, now the default: pure black with neutral greys. Colour is kept only for data (categories and outcomes). Midnight and Original are still under Appearance, and the choice is remembered. `vanta.css` is generated from the other stylesheets by `node tools/make-vanta.cjs` (run it after changing a stylesheet); hand tweaks go in `vanta-extra.css`.


New in v1.0:
- World catalog: 81 more notable cases: 71 from Wikipedia's list of reported UFO sightings, plus 10 regional cases from Italian, Portuguese, Spanish and Japanese Wikipedia and English country articles (Clonmacnoise c. 740 to Campo Largo 2026), for 129 in all. Each links its Wikipedia article, which carries the references; summaries are original paraphrases (world-cases.js).
- Every case now has a Hynek class (NL, DD, RV, CE1–CE4, plus crash/retrieval claims) and evidence tags (radar, photo, film, physical trace, injuries, EM effects, pilot/military/police witnesses, mass sighting, official inquiry).
- Investigator filters: class, evidence (all selected must apply) and distance from a spot on the map or from you (location needs https or localhost).
- Search matches every word in any order and ignores accents and punctuation; US state abbreviations work ("roswell nm").
- Sort by newest, oldest, A–Z or distance; export the cases in view as CSV or JSON.
- 25 public-domain or freely licensed images (broadsheets, newspaper pages, photographs) with credits, licences and file pages (assets/cases, case-images.js).
- A 15-stop guided tour through the history of the subject.
- The Top 10 panel links each article to its case on the map.
- Fixed: the source guide did not render in v0.9 (a missing comma).

# Anomaly Atlas v0.9

New in v0.9:
- 18 famous historical UFO cases, from Nuremberg 1561 to O'Hare 2006, for 48 sourced cases in all (see COLLECTION-SOURCES.md).
- The official archive appears on the map as faint dots, one per place a release names, sized by record count. Click a dot for that place's records. "Archive records" switches the layer off.
- Timeline: ▶ Play sweeps through history; cases pulse as they appear and the newest one opens. "Decade view" shows one decade at a time. Before 1900 the slider moves a decade per step, so the sparse early centuries take only a fifth of the track.
- Outcome filter (Explained, Disputed, Unresolved, Claims & folklore) with a breakdown bar, and an option to colour the map and timeline by outcome.
- Shareable links: the address bar remembers the case, filters, time window and zoom. "Copy link" on a case copies a short #case=ID link.
- "Surprise me" jumps to a random case.

## v0.8.1

v0.8.1: the archive is refreshed to 521 official records (43 new from the 20 Nov 2026 release) and Wikipedia pageviews run through Nov 2026. The source index now writes two-digit years. Refreshes keep the saved four-digit dates and expand new two-digit incident years when the title names the year. Six new records still show two-digit dates that disagree with their titles; they are left as the source gives them.

## v0.8

New in v0.8: a phone layout (mobile.css, mobile.js) for screens up to 700px wide. The map runs edge to edge with larger tap targets and two-finger pinch zoom. Filters sit in one swipeable row. The case list comes straight after the map, and case details open in a slide-up sheet. You can close the sheet with ×, Back, Escape, a tap outside it or a swipe down. "Focus on map" closes the sheet and zooms to the case.

## v0.7

New in v0.7: eleven more sourced cases (Roswell, Nimitz 2004, Rendlesham Forest, Bahia 1963, Harare 2008, Mothman, the Yeti DNA study, the Bell Witch, Tunguska, Dyatlov Pass and the Wow! signal), for 30 in all. Case counts are now calculated, and the timeline scale adapts to the year range (now 1817–2026). See COLLECTION-SOURCES.md.

v0.6.1: the Observatory tab stays visible on phones, crowded markers fan out and keep their size when zoomed, the case list is taller, and the timeline bars and labels line up with the slider.

# Anomaly Atlas v0.6 — expanded collection

Open `index.html` for the saved offline experience. For on-demand/daily archive updates, double-click `Start Atlas.cmd`, then visit http://127.0.0.1:8773. The updater runs only while its window is open.

New in this revision: nine sourced entries (3 cryptid, 3 paranormal, 3 unexplained/research or explained historical mysteries); original saucer, Sasquatch, ghost and relic icons in category filters, hover cards, incident cards and selected details; and an Archive source guide. The sourced collection now has 19 entries. Undated folklore remains visible across timeline settings. No real incident photographs have been invented.

The new sources are manually curated, not automatically ingested. Existing refresh controls still check government release metadata and Wikipedia readership. See COLLECTION-SOURCES.md for exact links and limitations. Earlier versions remain untouched. Preview images are preview.jpg and source-guide-preview.jpg.

Validation: 16 Node tests pass; browser checks covered all four categories, hover glyph/source labels, undated timeline behavior, explained status, source guide links, demo separation and absence of console errors.

## Previous implementation notes (historical baseline)
# Anomaly Atlas v0.6

This new isolated version preserves v0.1 through v0.4. All files and saved data stay inside this folder.

## New in v0.6

- Separate Observatory and Archive views reduce page clutter while keeping filters in place when switching.
- The sidebar has Case explorer and Top 10 tabs, with keyboard navigation.
- Zoom up to 4×, drag to pan, or use arrow keys after focusing the map. Ctrl+scroll zooms around the pointer. Home resets the view.
- Focus on map centers the selected case. Linked archive records have Show on map buttons.
- Geographic locators, source assessments, and the synthetic demo remain clearly distinguished.
- YouTube broadcasting remains a future idea; no YouTube integration is included.

## Open the atlas

For the saved, offline collection, open `index.html`. The map, case summaries, archive search, illustrations, and Wikipedia ranking work from the bundled snapshot.

For updates, open **Start Atlas.cmd**, then visit **http://127.0.0.1:8773**. Node.js must be installed (it is available on the computer used to build this prototype). The window prints the address. Leave it open for automatic daily checks; close it to stop the server. No service, scheduled task, software package, account, or system configuration is installed or changed.

If the launcher cannot find Node.js, use the offline view or install Node.js yourself before using updates. The local server listens only on this computer.

## The map

- **Official-source cases:** ten reviewed summaries linked to government sources, covering 1947–2024. The year slider filters by incident year. Missing day/month values are not invented.
- Every official map point is an **approximate geographic locator**, not a measured object position. Country and regional precision is explained in the detail panel.
- Source assessments are attributed, with report dates, document links, and caveats when source details are incomplete. Publication of a government report is not proof of an extraordinary explanation.
- **Synthetic demo:** the original eighteen fictional reports, with clearly marked synthetic category illustrations. Its October 2026 timeline is separate.
- Midnight and Original themes preserve the current view when switched. The map uses offline Natural Earth coastlines and boundaries.

## Archive and updates

The initial archive contains **478 official WAR.GOV index entries**: documents, images, videos, and audio metadata. It preserves title, agency, release label/date, incident date/location as supplied, official description, and source/document/video links. Files themselves remain hosted by the source; metadata is archived locally.

- Search the entire saved index. Filter by agency, format, release year, or records linked to the reviewed map cases. The results are paginated.
- **Refresh now** retrieves the public CSV index used by WAR.GOV/UFO. The index address is discovered from the official portal rather than assuming a fixed release version.
- **Auto every 24 hours** is on by default in server mode. Checks run only while the local server is running. The next check appears in the UI. An overdue check runs within 30 seconds after restarting the server.
- **Update history** records manual and automatic attempts, additions, changes, and errors. The newest 20 checks appear in the interface; the exported history is complete.
- Records removed upstream remain in the archive and are labeled accordingly. Distinct records sharing a government identifier are preserved using title-derived identifiers.
- Changed index data creates a dated JSON snapshot and original CSV in `runtime-data/`. Unchanged checks update history without creating duplicate snapshots.
- Errors preserve the saved collection. No new record is automatically assigned a map location or a case resolution. The ten curated cases require review before their summaries or positions change.
- **Export archive** saves the complete metadata and history as JSON. This is a metadata archive, not a local mirror of every PDF or video.

The server saves its own `runtime-data/latest.json`, `settings.json`, snapshots, source CSVs, and the `archive-current.js` offline cache. It uses no external dependencies or API credentials. Live checks require internet access and can fail when a source rate-limits or changes its format.

## Popularity sidebar

The sidebar ranks the ten most-viewed articles **among 23 disclosed candidate articles**, using Wikimedia's English Wikipedia pageview API. It sums monthly `user` traffic across all access methods from July 2015 through the last complete month (October 2026 in the bundled snapshot).

This is **not a universal all-time ranking**, an evidence rating, or a ranking of reported events by truth. Current article titles are used; historical redirects and previous titles are excluded. Article ages differ. The Pentagon UFO videos article covers multiple encounters. Every entry links to Wikipedia. Expand the methodology to see all candidates and their metric links.

Popularity checks use completed months, so the totals normally change monthly. The daily archive check refreshes the popularity snapshot when a new complete month becomes available. If Wikipedia metrics cannot be retrieved, the prior complete ranking is preserved.

## Validation

Run `node --test tests/*.test.cjs` to check CSV parsing, identifier collisions, URL filtering, archive retention, changed records, pageview ordering, calendar boundaries, and camera pan/zoom bounds. Browser checks cover the official/demo layers, map details, theme switching, archive filters, Wikipedia links, on-demand refresh, daily settings, and history.

See `SOURCES.md` for source methodology; `MAP-SOURCES.md` for geographic data; `IMAGE-PROMPTS.md` for synthetic artwork provenance.

After each server check, archive-current.js also saves a browser-readable copy, so reopening index.html offline shows the latest locally saved archive. This cache contains no server token.




