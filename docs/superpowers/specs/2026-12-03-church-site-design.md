# Net Missions Fellowship website: design

Date: 2026-12-03. Status: approved and built.

## Intent
A modern website for Net Missions Fellowship, Iligan City, built on the existing
building fund site (`net-missions/net-missions-fellowship`) instead of from scratch.

The primary audience and the most important visitor action were not stated.
Working assumption: the site serves first-time visitors first (when and where to
come), then members and building fund givers.

## Goals
- Visitors can find service times, location, livestreams and contact details quickly.
- The building fund has its own page that explains how to give.
- Everything published is true. Nothing is a placeholder or invented.
- Works well on phones.

## Non-goals
Online payments, donor database, member accounts, admin panel or CMS, sermon
archive, event calendar, languages other than English.

## Anti-goals
- A form or button that appears to work but does nothing.
- Invented people, quotes, figures or tax claims.
- A payment secret key anywhere in browser code.

## Approaches
- **A. Church site, no online payments yet (chosen).** Quickest way to remove the
  misleading parts. Donors cannot pay on the site.
- **B. Church site with working online payments.** Needs a PayMongo account, a
  database and server code. More setup and testing. Can be added later.

## Pages
| Route | Contents |
|---|---|
| `/` | Welcome, service times, watch online, find us (address and map), youth teaser, building fund teaser |
| `/youth` | Net Youth introduction and link to its Facebook page |
| `/give` | Building fund goal and progress, how to give (in person, bank, GCash) |
| `/contact` | Address, email, Facebook, map |

`/donate` redirects to `/give`. Direct links to every route must load on Vercel.
An About page (story, beliefs, pastors) waits until the church supplies the text.

## Facts to publish
| Item | Value | Source | Confirm? |
|---|---|---|---|
| Address | Ubaldo Laya, Greenhills, Iligan City 9200 | Church Facebook page | Map pin |
| Email | nmfiligan@gmail.com | Church Facebook page | No |
| Facebook | facebook.com/netmissionsiligan | Search | No |
| Sunday service | 9:00 AM | Livestream timestamps | **Yes** |
| Midweek service | Wednesday, 5:30 to 6:30 PM | Banner on the church (photo from 2026-12-25) | No |
| Building fund goal | ₱18,000,000 | Existing site | **Yes** |
| Amount raised | ₱0 | Existing site | **Yes** |
| Bank and GCash details | not known | | **Needed** |

Until bank and GCash details are supplied, `/give` shows no account numbers and
asks givers to give in person or contact the church.

## What changes in the existing code
- **Keep:** React, TypeScript, Vite, Tailwind, shadcn components, logo, red color
  scheme, header and footer (relinked), funding progress component.
- **Remove:** testimonials, US address and phone, office hours, 501(c)(3) and tax
  ID text, 2024 timeline, room and seat counts, contact form that sends nothing,
  dead footer links, donation form, PayMongo and Supabase code, setup doc,
  migrations and their packages. All of it stays in git history.

## How
- Church details and fund figures live in one file, `src/content/church.ts`, so
  they can be edited without touching layout.
- Watch online uses Facebook's page embed (no key needed), with a plain link to
  the page if the embed does not load.
- Map is an embedded map of the address, with a "Get directions" link.
- Page title, description and share image describe the Iligan church.

## Delivery
Work on a `church-site` branch. Nothing goes to `main`, and nothing is pushed,
without approval, so the live site stays as it is until then.

## Done when
Build and lint pass (pre-existing lint problems are reported separately); every
route loads directly and shows correctly at phone and desktop widths; every link
and button does what it says; no removed placeholder text remains.

## Left to the builder
Layout, typography, spacing, copy wording (without adding facts) and component
structure.

## Changes after approval (2026-12-03)
These replace the sections above where they differ.
- Building fundraising removed entirely: no Give page; `/give` and `/donate` go home.
- Weekly times come from the banner on the church, monthly ones from the church Facebook cover photo; map uses the pin the user supplied.
- Floating header, photos from the church Facebook page, youth camp notice that ends 2026-12-23.
- Vercel installs with npm; the outdated `bun.lockb` is removed.

## Changes (2026-12-25): design built around the name
- The net-casting scene opens the home page with the church name, Sunday time and directions; the tagline takes their place as the net is thrown.
- Home order: scene, service times, come in person (the 3D map, full width), watch online, life together, mission, Net Youth, Sunday invite.
- Between service times and come in person a jeepney drives in with the scroll and parks over the heading (`RideThere`), leading from when to where; the map's own jeepney follows. The people of the boats are on board.
- From watch online the page goes back to the water: people of the boats, now in one boat, drift in over live waves (`SeaCrossing`) that run on into the Life together photo. The Sunday invitation begins under the same moving water (`WaterEdge`). The other joints stay plain on purpose.
- The people in the boats look up at the visitor at random moments of their own (`glance`), a few at a time; the rest watch their work or each other. In the shared boat above Life together they mostly face the visitor. Faces stay blank.
- Service times point out the next gathering, worked out from `on` in `src/content/church.ts` (Iligan City time).
- The full mission statements are only on About; Home shows their short form in the opening scene.
- Mission statements carry one-word headings (Reach, Bridge, Equip) that are not in the church's document. **Confirm.**
- Core values are shown as the knots of a net. Red marks the main action; deep-water blue replaces black.
- The fisherman is a jointed figure drawn in code (`src/lib/fisherman.ts`): he holds the net, winds up, throws, takes the rope and hauls in the catch. The boat and his feet are a picture, `public/photos/scene/boat.webp`, made from `fisherman.webp`.
- His face is left blank, as in the original drawing.
- The floating "NET" letters are gone: the church's name already says it, and the net landed on top of them.
- The boat rides the simulated water (`src/lib/afloat.ts`), and 14 fish swim in loose groups (drawn bigger on phones) and dart away when the net lands. The net comes up with 12 more inside it.
- After the catch, scrolling on pulls the view back over the sea, up to a bird's-eye view and out to the whole Earth, where a net spreads from Iligan and the tagline returns. `src/lib/voyage.ts` moves the camera, `src/lib/earth.ts` draws the sea and the planet, and `src/lib/from-above.ts` draws the boat, birds and pins.
- Iligan City, Dipolog City and General Santos City are pinned by name over Mindanao (`places` in `src/content/church.ts`). The names fade out before the globe, which carries only the Iligan pin.
- Other people fish around him (`src/lib/people.ts`, `src/lib/fleet.ts`): a young woman, a teenage boy, a mother with her child, an older man and a teenage girl close by, and a fleet behind them. Only those hauling lean: the mother sits with her child on her lap, the older man sits mending a net, and the others stand and wave (they use `boat-empty.webp`, the boat without painted feet). The boats are scattered with no rows or rings, and at "Bridge" they drift closer to him, each heading its own way. From above, many more boats come into sight across the whole sea, well spaced and thinning out with distance.
- The mission words over the sea are highlighted by a straw-coloured brush stroke that sweeps in with the scroll. Straw, not red: red marks the main action. The one being read is brightest. There are no ropes between boats and no round nets beside them: both looked like webs.
- The words along the climb live in `src/content/church.ts`: Matthew 4:19 during the throw, "You are not alone" with Matthew 28:20, the mission in short, then the tagline with Mark 16:15, centred above the Earth. The Earth drifts to the middle once the mission has gone, and sizes itself to the room below those words. The tagline does not appear before the Earth. The footer carries the NIV credit. A "Skip to service times" button stays on screen during the climb.
- The coastlines in `public/maps/` come from Natural Earth (public domain).
- Visitors who prefer reduced motion get the still scene without the climb, and devices without WebGL2 go straight on after the throw.

## Service times (25 December)

Everything fits on one screen, in two parts: the next gathering in white over its own photo (`gatheringPhotos`) and the
deep blue of the opening scene, and the whole week by day beside it (`weekOf`). The straw brush marks the time in the photo
only; a second one in the list competed with it. One photo per gathering, stacked, took two screens and hid the overview. Drawn
boats were tried here and taken out: they belong to the opening scene, not to gatherings.

## One look on every page (25 December)

- About, Youth, Contact and the not found page open with a church photo under the deep blue of the opening scene, the
  name of the page in white. On phones the photo sits below the words, so no face is covered.
- The straw brush (`Marked`) is for the words that matter most: the mission headings, the heart of the vision, the
  youth fellowship time and the next gathering.
- Red is for the logo and the main button only.
- Core values are large words over sea water. The net lines that were behind them are gone: no webs.
- The line drawings over photos are gone; photos show straight away.
- Life together shows 24 photos in two rows. The section fits on one screen and holds still while the rows slide in
  opposite directions; the page moves on once the last photo has been shown, after 1.2 screens of scrolling at most.
  Visitors can swipe a row too. With reduced motion nothing is held and the rows only move by hand.
- Publishing removes the old script files, so a small script at the top of `index.html` reloads the page once if they are missing.
- The loading screen starts under water in the same blues: the logo rises, the straw brush marks the city, and the water
  drains to the waterline of the home page (or off the screen on other pages). Shown once a visit, never with reduced
  motion.
