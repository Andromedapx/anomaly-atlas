# World map sources

Coastlines: Natural Earth, 1:50 million land polygons.

https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson

Country boundaries: Natural Earth, 1:110 million land boundary lines.

https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_boundary_lines_land.geojson

Natural Earth data is public domain. Dataset information and terms: https://www.naturalearthdata.com/about/terms-of-use/

`world-map.js` bundles the projected outlines locally, so no map service, internet connection, or API key is required. The projection is equirectangular and uses the same coordinate transform as incident markers. Land polygons preserve interior rings; boundary lines are clipped to land. Geographic data is generalized for display, not navigation or surveying.

Retrieved 7 November 2026. Synthetic report coordinates and narratives are unchanged.
