// Church details shown on the website. Edit them here.
const address = 'Ubaldo Laya, Greenhills, Iligan City 9200';
// The church's pin on Google Maps: https://maps.app.goo.gl/LgZ7jff27ST91Sye7
const pin = '8.2239583,124.2485912';

export const church = {
  name: 'Net Missions Fellowship',
  city: 'Iligan City',
  // From the cover photo of the church Facebook page.
  tagline: 'Catalyst for community transformation',
  address,
  email: 'nmfiligan@gmail.com',
  facebookUrl: 'https://www.facebook.com/netmissionsiligan/',
  youthFacebookUrl: 'https://www.facebook.com/people/Net-Youth/100089355353692/',
  // From the cover photo of the church Facebook page. The first entry is featured.
  services: [
    { name: 'Worship service', day: 'Sundays', time: '9:00 AM' },
    { name: 'Prayer meeting', day: 'Tuesday to Thursday', time: '5:30 PM' },
    { name: 'Worship night', day: 'First Sunday of the month', time: '5:30 PM' },
    { name: 'Prayer and fasting', day: 'Second Saturday of the month', time: '10:00 AM' },
  ],
  mapEmbedUrl: `https://www.google.com/maps?q=${pin}&z=18&output=embed`,
  directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${pin}`,
  // Shown on the site until `endsAt` (Philippine time).
  youthCamp: {
    title: 'Anchored',
    name: 'Youth Camp 2026',
    dates: 'December 20–23, 2026',
    audience: 'Open to all youth and young adults',
    endsAt: '2026-12-23T23:59:59+08:00',
    poster: '/photos/youth-camp-2026.jpg',
  },
};
