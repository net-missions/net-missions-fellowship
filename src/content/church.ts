// Church details shown on the website. Edit them here.
const address = 'Greenvalley, Ubaldo, Iligan City';
// The church's pin on Google Maps: https://maps.app.goo.gl/LgZ7jff27ST91Sye7
const pin = '8.2239583,124.2485912';

export const church = {
  name: 'Net Missions Fellowship',
  city: 'Iligan City',
  // From the cover photo of the church Facebook page.
  tagline: 'Catalyst for community transformation',
  address,
  // Vision, mission and core values, in the church's own words.
  vision: 'A Catalyst for Transforming Communities for God’s Greater Glory.',
  mission: [
    'A Revivalist/Missional church empowered to reach and influence communities by spreading the Good News and expanding God’s Kingdom through God’s manifest presence.',
    'An interceding church passionate in bridging the people together and to God through deliverance, reconciliation, restoration and integration.',
    'A molder church dedicated on growth through Bible-based discipleship training, equipping to lead and impact communities.',
  ],
  // Listed column by column, as in the church's document.
  coreValues: [
    'Servant Leadership',
    'Family Center',
    'Holiness',
    'Compassion',
    'Accountability',
    'Discernment',
    'Excellence',
    'Growth Mindset',
  ],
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
};
