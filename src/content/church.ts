// Church details shown on the website. Edit them here.
const address = 'Greenvalley, Ubaldo, Iligan City';
// The church's pin on Google Maps: https://maps.app.goo.gl/LgZ7jff27ST91Sye7
const pin = '8.2239583,124.2485912';

// `on` says which days a gathering falls on, so the site can point out the next one:
// weekdays count from Sunday (0) to Saturday (6); `nth: 2` means only the second of the month.
// Their photos are in photos.ts, in the same order.
export type Service = { name: string; day: string; time: string; ends?: string; on: { weekdays: number[]; nth?: number } };

// `version` is the Bible translation: NIV, or WEB for the World English Bible (free to use).
export type Verse = { text: string; reference: string; version: 'NIV' | 'WEB' };

export type Place = { name: string; lat: number; lon: number; label: 'right' | 'above' | 'below' };

const services: Service[] = [
  // Weekly times are from the banner on the church, the monthly ones from the cover photo of its Facebook page.
  // The first entry is the one in the Sunday invitations. Each has a photo in photos.ts, in the same order.
  { name: 'Worship service', day: 'Sundays', time: '9:00 AM', on: { weekdays: [0] } },
  { name: 'Midweek service', day: 'Wednesdays', time: '5:30 PM', ends: '6:30 PM', on: { weekdays: [3] } },
  { name: 'Prayer meeting', day: 'Tuesdays and Thursdays', time: '5:30 PM', ends: '6:30 PM', on: { weekdays: [2, 4] } },
  { name: 'Youth fellowship', day: 'Saturdays', time: '2:30 PM', on: { weekdays: [6] } },
  { name: 'Men’s discipleship', day: 'Tuesdays', time: '5:00 AM', ends: '6:00 AM', on: { weekdays: [2] } },
  { name: 'Women’s intercession', day: 'Saturdays', time: '1:00 PM', ends: '2:00 PM', on: { weekdays: [6] } },
  { name: 'Worship night', day: 'First Sunday of the month', time: '5:30 PM', on: { weekdays: [0], nth: 1 } },
  { name: 'Prayer and fasting', day: 'Second Saturday of the month', time: '10:00 AM', on: { weekdays: [6], nth: 2 } },
];

export const church = {
  name: 'Net Missions Fellowship',
  city: 'Iligan City',
  // Pinned on the map as the opening scene rises over Mindanao. The first is the church's own
  // city, and its pin stays on the globe; `label` is the side its name goes on.
  places: [
    { name: 'Iligan City', lat: 8.23, lon: 124.25, label: 'right' },
    { name: 'Dipolog City', lat: 8.59, lon: 123.34, label: 'above' },
    { name: 'General Santos City', lat: 6.12, lon: 125.17, label: 'below' },
  ] as Place[],
  // From the cover photo of the church Facebook page.
  tagline: 'Catalyst for community transformation',
  address,
  // Verses and words that come up over the sea as the opening scene climbs.
  verses: {
    call: { text: 'Come after me, and I will make you fishers for men.', reference: 'Matthew 4:19', version: 'WEB' },
    company: { text: 'And surely I am with you always, to the very end of the age.', reference: 'Matthew 28:20', version: 'NIV' },
    send: { text: 'Go into all the world and preach the Good News to the whole creation.', reference: 'Mark 16:15', version: 'WEB' },
  } as Record<'call' | 'company' | 'send', Verse>,
  notAlone: 'You are not alone',
  // The NIV's publisher asks for this on every page that quotes it.
  scriptureNotice:
    'Scripture quotations marked NIV are taken from the Holy Bible, New International Version®, NIV®. Copyright © 1973, 1978, 1984, 2011 by Biblica, Inc.™ Used by permission. All rights reserved worldwide.',
  // Vision, mission and core values, in the church's own words. Only the one-word mission
  // headings were added for the website; each comes from the sentence below it. `short` is a phrase
  // from that sentence, for the opening scene.
  vision: 'A Catalyst for Transforming Communities for God’s Greater Glory.',
  mission: [
    {
      heading: 'Reach',
      short: 'Spreading the Good News and expanding God’s Kingdom',
      text: 'A Revivalist/Missional church empowered to reach and influence communities by spreading the Good News and expanding God’s Kingdom through God’s manifest presence.',
    },
    {
      heading: 'Bridge',
      short: 'Bridging the people together and to God',
      text: 'An interceding church passionate in bridging the people together and to God through deliverance, reconciliation, restoration and integration.',
    },
    {
      heading: 'Equip',
      short: 'Equipping to lead and impact communities',
      text: 'A molder church dedicated on growth through Bible-based discipleship training, equipping to lead and impact communities.',
    },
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
  services,
  mapEmbedUrl: `https://www.google.com/maps?q=${pin}&z=18&output=embed`,
  directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${pin}`,
};
