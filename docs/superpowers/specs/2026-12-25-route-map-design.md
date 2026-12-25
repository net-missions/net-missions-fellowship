# 3D route map: short design

Date: 2026-12-25. Status: approved in conversation.

## Intent
Help a first-time visitor find the church from a corner that people in Iligan know.

## Route
- **Start:** the waiting shed at the Purok Green Valley corner, on Tino Badelles Extension
  (8.225571, 124.248086, the church's own link: https://maps.app.goo.gl/bmQE3iEfaGDtgoaG7).
- **End:** the church's pin (8.2239583, 124.2485912).
- It follows the residential streets on OpenStreetMap.

## What it is
- A tilted 3D model of the neighborhood in the site's colors: hill, streets, buildings, labels.
  Visitors can turn and zoom it. Scrolling the page over it still scrolls the page.
- A jeepney drives in and stops at the waiting shed, then a red line travels the route to the church, with a replay button. With reduced motion the whole
  line is there from the start.
- The camera tours the way: low at the shed, along the line through both turns, round to the front of
  the church, then back to the whole route. Dragging takes over at any point.
- It has a full-width section of its own, "Come in person", on the home page (at the church's request).
  On a tall screen the closing view turns so the route runs down the screen. "Get directions" stays. A browser without WebGL gets the Google map.
- The Contact page keeps its Google map, with the same directions written out under it.

## Approaches
- **Own scene in three.js (chosen).** Matches the site, no key, no bill, no outside service.
- Google 3D maps: most realistic, but needs a billing account.
- MapLibre or similar: real map tiles, but depends on a tile provider.

## Rules
- Houses are Microsoft's building outlines (ODbL), moved a little where they sat on a street. Their
  heights and roof colors are illustrative, from the church's drone photo.
- Landmark names come from OpenStreetMap, never from Google Maps, whose terms forbid tracing it.
- The corner is drawn from the Street View photo the church sent, and the church from the photo
  they sent on 2026-12-25: brown wood slats on a white base, facing the lane. Its depth is a guess, as the
  photo shows only the front. People and cars in the photo are left out.
- OpenStreetMap, Microsoft and Copernicus (ground heights) are credited on the map.
