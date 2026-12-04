# ILÉ IFÉ website

A multi-page website for ILÉ IFÉ, restorative facials in South London, built with [Astro](https://astro.build).

## Pages

| URL | What's on it |
|---|---|
| `/` | Hero, introduction, facials, before and after, skin persona quiz, reviews |
| `/facials/` | All four facials, before and after, house rules |
| `/facials/collagen/` and the other three | One page per facial: what it includes, persona, results, reviews that mention it |
| `/skin-persona/` | The quiz. The result links to the matching facial and the booking form |
| `/about/` | Princess, areas of focus, house rules |
| `/first-visit/` | What to expect at a first appointment |
| `/journal/` and `/journal/<note>/` | Skin notes |
| `/reviews/` | Every review |
| `/book/` | Appointment request form. `/book/?facial=glow` picks the facial for you |
| `/contact/`, `/privacy/` | Ways to get in touch, privacy notice |

## Editing content

Most changes do not need any code.

| To change | Edit |
|---|---|
| A facial's price, description, steps or photo | `src/content/facials/<facial>.md` |
| Add a facial | Copy one of those files, then add its id to the scores in `src/data/quiz.ts` |
| Skin notes | `src/content/journal/*.md` (one file per note) |
| Reviews | `src/content/reviews.json` (add `"facial": "glow"` to show it on that facial's page) |
| Quiz questions | `src/data/quiz.ts` |
| House rules, focus areas, first-visit steps | `src/data/house.ts` |
| Business name, location, booking and Instagram links, menu | `src/data/site.ts` |
| Photos | `src/assets/images/`. Upload the largest version you have; Astro makes the smaller sizes |

Prices appear in several places (the facial list, cards, quiz result and the "from" price), and they all come from the facial files.

## Running it

Needs Node.js 22 or newer.

```sh
npm install
npm run dev       # local preview at http://localhost:4321
npm run build     # type-check and build the site into dist/
npm test          # check every link and image in dist/ resolves
npm run preview   # serve the built site
```

## Settings

Copy `.env.example` to `.env` locally, or set these in your host's dashboard:

| Variable | Purpose |
|---|---|
| `SITE_URL` | The live address, e.g. `https://www.ileife.co.uk`. Turns on canonical links, social preview images and `sitemap-index.xml` |
| `PUBLIC_ALLOW_INDEXING` | Set to `true` to let search engines index the site. Until then every page has `noindex` |
| `PUBLIC_BOOKING_ENDPOINT` | URL the booking form POSTs JSON to (for example a [Formspree](https://formspree.io) form). Without it the form only shows a preview message and sends nothing |

## Deploying

The build is a static folder (`dist/`), so any static host works. On Netlify, Vercel or Cloudflare Pages, connect this repository and use:

- Build command: `npm run build`
- Output directory: `dist`

## Before launch

- [ ] Connect the booking form (`PUBLIC_BOOKING_ENDPOINT`) and send a test request.
- [ ] Replace the sample before and after photos with real client results (with consent), in `src/content/facials/glow.md` and `clarity.md`.
- [ ] Have the privacy notice (`src/pages/privacy.astro`) checked, especially the section on how long details are kept.
- [ ] Set `SITE_URL`, then `PUBLIC_ALLOW_INDEXING=true`.
- [ ] Optional: add opening hours and the studio address to `src/pages/contact.astro` and the structured data in `src/pages/index.astro`.

## How it's put together

```
src/
  layouts/Base.astro    page shell: head tags, header, footer, logo intro
  components/           one component per section (FacialList, Quiz, BookingForm …)
  content/              facials, skin notes, reviews
  data/                 site details, quiz, house rules
  pages/                one file per URL
  scripts/              the interactive parts (menu, quiz, slider, form, animations)
  styles/               global.css (design system and sections), pages.css (multi-page additions)
```

Motion uses [GSAP](https://gsap.com) for the line-by-line headings. Everything else is plain TypeScript. The site respects "reduce motion" settings and works without JavaScript; the logo intro only plays on the first visit to the home page. Add `?fx=off` to any URL to turn off the cursor effects.
