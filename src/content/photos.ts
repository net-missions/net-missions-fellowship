// Photos shown on the website. The files are in public/photos/gallery.
// `alt` is not shown on screen; it describes the photo to screen readers.
export type Photo = { src: string; alt: string; position?: string };
// The banner spans the screen. `position` keeps its people in view when it is cropped.
export type Gallery = { banner: Photo; photos: Photo[] };

const photo = (name: string, alt: string, position?: string): Photo => ({
  src: `/photos/gallery/${name}.jpg`,
  alt,
  position,
});

// Home and About pages, one for each mission statement, in the same order.
export const missionPhotos: Photo[] = [
  photo('baptism-circle', 'Ministers and baptism candidates standing in a circle in the sea'),
  photo('family-day-cluster', 'Church members of all ages holding up a banner at a family day'),
  photo('school-of-ministries', 'Members of a church training class seated together', '50% 75%'),
];

// Home page.
export const lifeTogether: Photo = photo('family-day-beach', 'The church family gathered on the beach under a large tree', '50% 57%');
export const worshipTeam: Photo = photo('worship-team', 'The worship leader and band in front of the lit cross');

// Service times show the photo of whichever gathering is next. One for each in church.ts, in the same order.
export const gatheringPhotos: Photo[] = [
  photo('sunday-worship', 'The congregation standing in worship before the band and the lit cross', '46% 62%'),
  photo('midweek-singing', 'Church members singing and clapping during a service', '50% 80%'),
  photo('prayer-kneeling', 'Church members kneeling at their chairs in prayer', '50% 75%'),
  photo('youth-worship', 'Young people worshipping with raised hands', '60% 35%'),
  photo('men-together', 'Four men of the church smiling with their thumbs up', '50% 60%'),
  photo('women-praying', 'Women of the church praying with open hands', '60% 50%'),
  photo('evening-gathering', 'Church members gathered under a lit canopy outdoors at dusk', '50% 70%'),
  photo('circle-on-the-lot', 'Church members standing in a circle on the church lot in the morning', '50% 60%'),
];

// The Sunday invitation at the end of the home page.
export const sundayInvite: Photo = photo('smiling-in-service', 'Young people smiling during a church service', '38% 30%');

// The photo each page opens with.
export const aboutOpening: Photo = photo('facing-the-sea', 'Church members standing together on the shore, looking out to sea', '46% 82%');
export const contactOpening: Photo = photo('coffee-on-the-lot', 'Church members smiling around a table of coffee on the church lot', '80% 88%');

// Youth page, and the first one on the home page too.
export const youthTogether: Photo[] = [
  photo('young-volunteers', 'Young volunteers of the church smiling together', '35% 35%'),
  photo('young-men-2020', 'Young men of the church posing playfully', '50% 30%'),
  photo('arms-raised', 'Young people singing with raised hands', '50% 40%'),
];
export const youthWorship: Photo = photo('youth-worship', 'Young people worshipping with raised hands', '60% 35%');

// About page, oldest first.
export const journey: Gallery = {
  banner: photo('gathering-on-the-lot', 'A large group of volunteers on the grassy church lot', '50% 65%'),
  photos: [
    photo('old-sanctuary', 'A worship team leading a service in an earlier sanctuary'),
    photo('thanksgiving-2011', 'Church members posing in front of a celebration banner'),
    photo('thanksgiving-2017', 'Church members standing together on a decorated stage'),
    photo('bayanihan-2026', 'Smiling volunteers moving soil with shovels'),
    photo('steel-frame-2026', 'Steel columns and roof trusses standing on the site'),
  ],
};
