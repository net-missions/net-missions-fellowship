// Photos shown on the website. The files are in public/photos/gallery.
// `alt` is not shown on screen; it describes the photo to screen readers.
// `sketch` is a line drawing of the same photo, in public/photos/sketch. The drawing
// shows first and turns into the photo once it reaches the middle of the screen.
export type Photo = { src: string; alt: string; position?: string; sketch?: string };
// The banner spans the screen. `position` keeps its people in view when it is cropped.
export type Gallery = { banner: Photo; photos: Photo[] };

const photo = (name: string, alt: string, position?: string, sketch = true): Photo => ({
  src: `/photos/gallery/${name}.jpg`,
  alt,
  position,
  sketch: sketch ? `/photos/sketch/${name}.webp` : undefined,
});

// Home page.
export const lifeTogether: Gallery = {
  banner: photo('family-day-beach', 'The church family gathered on the beach under a large tree', '50% 70%', false),
  photos: [
    photo('baptism-circle', 'Ministers and baptism candidates standing in a circle in the sea'),
    photo('youth-worship', 'Young people worshipping with raised hands'),
    photo('worship-team', 'The worship leader and band in front of the lit cross'),
  ],
};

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
