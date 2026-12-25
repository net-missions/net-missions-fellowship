// The way to the church from the corner most people know. Edit the words here; the distances and
// the drawing come from the streets in neighborhood.json.
export const route = {
  start: 'Purok Green Valley corner',
  // Where Google Maps opens at the start: https://maps.app.goo.gl/bmQE3iEfaGDtgoaG7
  startUrl: 'https://www.google.com/maps/search/?api=1&query=8.225571,124.248086',
  // One step for each leg of the route.
  steps: [
    { heading: 'Start at the waiting shed', text: 'It stands beside the Purok Green Valley sign on Tino Badelles Extension. Take the side street next to it.' },
    { heading: 'Turn right', text: 'It is the first street on your right.' },
    { heading: 'Turn left', text: 'Follow the street as it bends right. The church is on your right.' },
  ],
};
