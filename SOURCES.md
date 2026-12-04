# Source notes

## Official release archive

Portal supplied by the user: https://www.war.gov/UFO/

Initial CSV discovered in the portal's `csvUrl` declaration:
https://www.war.gov/Portals/1/Interactive/2026/UFO/uap-data.csv?release=7v3

The initial 478 entries are preserved in `archive-seed.json` and an equivalent browser-readable `archive-seed.js`. These include two different records sharing identifier FBI-UAP-D014; both are retained. The seed records the exact retrieval timestamp and source hash. Refreshing rediscovers the CSV URL from the official portal and never executes source scripts.

Official source descriptions are displayed as attributed source text. Dates, locations, links, and descriptions can contain omissions, inconsistencies, redactions, and reporting errors; Atlas preserves the supplied metadata rather than silently correcting it. For example, the Greece mission-report title and its index location use different geographic specificity. The corresponding map card notes this.

Only reviewed cases are mapped. Imported archive entries remain unmapped unless explicitly linked to a curated case. Official publication documents reporting and analysis, not confirmation of an extraordinary explanation.

## Reviewed case collection

Ten editorial summaries are stored in `case-data.js`, each with its own government source link and location-precision note. They cover Kenneth Arnold's 1947 report, Tremonton, Washington D.C., Haneda, Japan Air Lines Flight 1628, Aguadilla, Go Fast, and mission reports associated with Iraq, the Greece/Mediterranean region, and Syria.

The source list includes:

- https://www.archives.gov/news/articles/project-blue-book-50th-anniversary
- https://prologue.blogs.archives.gov/2019/12/19/saucers-over-washington-the-history-of-project-blue-book/
- https://www.archives.gov/research/topics/uaps/rg-collections
- https://catalog.archives.gov/id/733667
- https://www.cia.gov/readingroom/docs/CIA-RDP81R00560R000100030027-0.pdf
- https://www.aaro.mil/Portals/136/PDFs/case_resolution_reports/AARO_Puerto_Rico_UAP_Case_Resolution.pdf
- https://www.aaro.mil/Portals/136/PDFs/case_resolution_reports/AARO_GoFast_Case_Resolution_Card_Methodology_Final.pdf
- Mission-report and Tremonton PDF links preserved in the official release index and in each case card.

Some AARO documents reject automated retrieval; the CIA PDF may redirect to a reading-room homepage. Those access limitations are not described as successful live retrieval. The historical Haneda summary is limited to the indexed official panel passage's event date, place, and review context. The Flight 1628 card uses the collection year rather than asserting a day/month not established by its selected finding aid.

Map coordinates are approximate editorial locators at the town, airport, country, or regional scale. They are not source-provided precise sighting coordinates and do not reconstruct flight paths. The UI deliberately omits precise latitude/longitude readings for official-source cases.

## Wikipedia readership ranking

Source: Wikimedia Analytics Pageviews API.
https://wikimedia.org/api/rest_v1/

Endpoint pattern:
`metrics/pageviews/per-article/en.wikipedia.org/all-access/user/{article}/monthly/{start}/{end}`

Start: 2015-07-01, the start of the modern pageview dataset. End: the last day of the last complete month in America/New_York. The initial window ends 2026-10-31. Current candidate article titles were checked through the English Wikipedia query API; the one missing candidate was excluded before defining the final set of 23.

The seed preserves every candidate's exact article title, sum, number of returned months, Wikipedia URL, and metric URL. The UI ranks the ten highest totals among this fixed set and discloses all candidates. Totals exclude prior names and redirect histories and are affected by article age. They represent reader interest, not evidence or an authoritative all-time global ranking.

Wikipedia links are external encyclopedia references, distinct from the government records used for the reviewed case layer.

## v0.6 expanded sources
See COLLECTION-SOURCES.md for nine new curated entries and their exact source links. These are manually curated, with provenance and limitations displayed per card.

