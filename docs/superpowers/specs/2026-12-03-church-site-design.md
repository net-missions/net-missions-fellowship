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
| Midweek service | Wednesday, about 5:30 PM | Livestream timestamps | **Yes** |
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
- Schedule comes from the church Facebook cover photo; map uses the pin the user supplied.
- Floating header, photos from the church Facebook page, youth camp notice that ends 2026-12-23.
- Vercel installs with npm; the outdated `bun.lockb` is removed.
