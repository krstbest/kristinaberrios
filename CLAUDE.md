# Space Generation: website build brief, v3 (APAC-first pivot)

Supersedes the LATAM build brief v2 (archived at `docs/archive/latam-build-brief-v2.md`). Everything in v2 still applies **unless this file changes it**: the design tokens, effects, section structure, accessibility rules and content rules stay as they were.

- **Page and outreach lead:** Kristina Berrios (IMPACTA)
- **Source of the change:** call with Sergio Argento, 11 December 2026
- **Status:** structure approved; **content blocked** until Sergio confirms the APAC dates and details (promised 11–12 December).

---

## 1. What changed (decision log, 11 Dec 2026)

| # | Decision | Effect on the build |
|---|---|---|
| D1 | **The first hackathon is Asia Pacific**, end of February 2027, anchored to the Singapore space summit (Sergio named it both "festival" and "summit"; confirm the exact event name). | The first page we ship is APAC, not LATAM. |
| D2 | **LATAM moves to June 2027**, run during Ad Astra Frontier LATAM Week. It stays on the calendar but is not activated now. | Remove the 30–31 January Buenos Aires event from the page. LATAM content goes to the archive, to be reused in Q2. |
| D3 | **Hosting: Spaceship** (spaceship.com, Launchpad). Deliver **simple static HTML** that can be uploaded. | Drop Astro, Vercel and the serverless function. No server-side code. |
| D4 | Sergio and Zainab will attend in person; Sergio is negotiating with the summit for a slot in the official programme (the organisers charge for most things). | Do not show any summit association on the page until it is confirmed in writing. |
| D5 | Kristina's parallel task: **research the APAC space ecosystem** (Singapore, Malaysia, Hong Kong, China and the wider region). Cover last year's summit speakers and attendees, possible partners and counterparts, and keep them in a basic database. | Tracked outside this repo; it feeds challenge owners, mentors and partners later. |

## 2. Stack (replaces v2 section 2)

| Choice | Decision | Why |
|---|---|---|
| Output | One `index.html` + `assets/` (CSS, JS, SVG, fonts, OG images). No build step required. | Uploadable to Spaceship as is. Anyone can edit it. |
| Styling | Plain CSS (`tokens.css`, `site.css`), the same as v2. | Unchanged. |
| JS | Vanilla JS, about 3 KB: countdown, mobile menu, form submit. | Unchanged scope; no framework. |
| Copy | Keep every string in `assets/i18n/en.json` and render it at load **or** inline it with a 20-line Node script before upload. **Recommendation: inline with the script**, which avoids a flash of empty text and SEO loss, and the HTML is still the deliverable. | Keeps the v2 rule "no hard-coded copy" without a framework. |
| Locales | **English only at launch.** Add others (e.g. Simplified Chinese, Bahasa) only if the summit or partners ask. ES/PT return with the LATAM page in June. | Three locales for a Singapore audience costs effort and adds no reach. |
| Form backend | No serverless function is available on Spaceship, so use a **hosted form endpoint** behind one `submitRegistration()` function. Options: **Tally** (embed, fastest, the data is Tally's), **Formspree** (own HTML form, POST, free tier), or **Google Apps Script → Sheet** (data in IMPACTA's Drive, free, CORS workarounds). **Recommendation: Formspree** now, keeping our own markup and design; swap later without touching the page. | Keeps the design intact; the store can still change. |

## 3. Domain: open strategic question

`spacegeneration.lat` signals Latin America. Using it for a Singapore-first launch is a positioning mismatch. Options:

1. **Umbrella site on a neutral domain** (e.g. a `.space`, `.org` or `.com` variant), with `/apac` now and `/latam` in June. Best long-term; needs a purchase and a naming check.
2. **Keep `.lat` as the season site** and host APAC at `spacegeneration.lat/apac`. Zero cost, but it reads oddly to APAC partners.
3. **Separate APAC domain.** Fragments the brand across seven regional editions.

**Recommendation: option 1**, decided together with the naming-clearance item (which still blocks launch). Build all paths as relative links so the choice doesn't touch the code.

## 4. Page changes against v2

| v2 element | APAC version |
|---|---|
| Hero h1 / lead | Same message; replace the city and dates. Lead: "Prepare online, build for one weekend, every winning team enters Ad Astra Catalyst the same day." |
| Date line | `[Dates to be confirmed], February 2027, Singapore`. **Do not ship dates until Sergio confirms.** |
| Countdown target | One constant, `EVENT_START`, in SGT (`+08:00`). Placeholder until confirmed; hide the HUD while the value is `null`. Set the progress start to the publish date. |
| HUD coordinates | Singapore `1.35°N 103.82°E` (replaces `34.6°S 58.4°W`). |
| HeroPlanet ground marker | Move from Buenos Aires to Singapore on the globe: roughly mirrored to the upper-right arc. Keep the satellite track. |
| Facts: venue | "Singapore, to be announced". If the summit slot is confirmed: "Alongside [summit name]" (only once that is confirmed in writing). |
| Facts: teams | `[Number of teams to be confirmed]`. The "8 to 12" figure was a LATAM number. |
| Facts: languages | "English". |
| Timeline | December (register interest) → January–February (prepare online) → build weekend → Days 1 to 90. Dates TBC. |
| **Challenges** | **The LATAM challenges do not transfer**: paddocks, crop-loss claims and Argentine agriculture are local. APAC needs new proposed challenges, at most two. Plausible tracks to put to Sergio: maritime and port logistics, urban heat and climate resilience, disaster response, and connectivity across archipelagos. **Ship this section only once Sergio and Ad Astra approve the tracks.** Until then, show the section heading with "Challenges will be published with participant terms." |
| Winners, judging, contribute | Unchanged copy. Remove "Space Academy" readiness support unless it is confirmed for APAC. |
| Privacy | Replace Argentina's Ley 25.326 with **Singapore's PDPA**, and add a consent checkbox and a short notice. The notice must name the data controller (IMPACTA or Ad Astra Lab: open). |
| Eligibility | Minimum age and supervision rules are still open; the placeholder stays visible. |
| Footer | Unchanged credits: IMPACTA Capital (initiator) and Ad Astra Lab (operator) only. Season line: "The 2027 season opens in Asia Pacific: seven regional editions and one Global Finale." |

Content rules from v2 section 1 still apply in full: no unconfirmed names or logos (this covers the summit, Zainab and any partner found in the research), "register interest" rather than "apply", no money amounts or numbers of funded places, no implied sponsor influence or equity, and no mention of Zenbyte.

## 5. File structure

```
index.html
assets/
  css/tokens.css  site.css
  js/countdown.js  menu.js  register.js   # register.js holds submitRegistration()
  i18n/en.json                            # copy source
  img/og-en.png  favicon.svg
  fonts/                                  # Plex Sans / Plex Mono WOFF2, Nunito Sans fallback
scripts/inline-copy.mjs                   # optional: bakes en.json into index.html
privacy.html                              # PDPA notice
docs/archive/latam-build-brief-v2.md      # LATAM content, reused in June
```

## 6. Open items (replaces v2 section 9)

| Item | Owner | Blocks |
|---|---|---|
| APAC dates, city and venue | Sergio (promised 11–12 Dec) | Hero, countdown, timeline |
| Exact name of the anchor summit and whether the hackathon is in the official programme | Sergio | Any public reference to the summit |
| Domain strategy (section 3) and clearance of the "Space Generation" name | Sergio / Kristina | Launch |
| APAC challenge tracks (max two) | Sergio / Ad Astra | Challenges section |
| Number of teams, eligibility and minimum age | Sergio | Facts, register section |
| Form endpoint account (Formspree, Tally or Sheet) and the data controller for the PDPA notice | Kristina | Form going live |
| Contact email | Kristina | Footer |
| Spaceship account access and who uploads | Sergio / Kristina | Deploy |
| Avenir Next web licence | IMPACTA | Nothing (Nunito Sans fallback) |

## 7. Milestones

1. **Now (no content dependency):** static scaffold, tokens, header and footer, planet SVG with the Singapore marker, countdown with a `null`-safe target, and the form wired to a test endpoint. All copy uses placeholders.
2. **On Sergio's confirmation:** dates, venue, timeline and countdown constant.
3. **On challenge approval:** the challenges section.
4. Privacy notice, OG image, Lighthouse ≥ 95, and a test upload to a Spaceship preview or subdomain.
5. Point the production domain at it only once the launch-blocking items are cleared.

**Done when:** it renders correctly at 1440px and 390px from a plain file upload; the form stores a test entry; there are no console errors; Lighthouse is ≥ 95; no unconfirmed names appear anywhere.

## 8. Working with the build (added 11 Dec 2026)

- Source: `src/index.template.html` (markup with `{{copy_key}}` slots), `src/i18n/en.json` (all copy), `src/assets/` (CSS, JS, favicon).
- Build: `node scripts/build.mjs` (preview, `noindex`) or `node scripts/build.mjs --prod`. Output: `dist/`. Upload the **contents** of `dist/` to Spaceship.
- When Sergio confirms, change the three constants at the top of `scripts/build.mjs`: `EVENT_START` (SGT, e.g. `2027-02-27T09:00:00+08:00`), `PROGRESS_START` (the publish date) and `FORM_ENDPOINT` (Formspree URL). With no endpoint, the form runs in preview mode and sends nothing.
- Then replace the `[bracketed]` placeholders in `en.json`. The build fails if the template uses a key that is missing from the JSON.
- The Space Summit 2027 is listed for 25–26 Feb 2027 at Sands Expo (Marina Bay Sands). Our build weekend has to fit around it; confirm before setting `EVENT_START`.
- Still to do: OG image (`assets/img/og-en.png`, 1200×630), self-hosted fonts (Google Fonts is loaded for now), and the challenge rows.
- APAC ecosystem research lives in Airtable: base "Space Generation APAC: ecosystem map" (internal only; nothing in it may appear on the page until confirmed in writing).

## 9. Visual direction v4 (reference received 11 Dec 2026)

"Hybrid space interface + editorial futurism". This replaces v2 section 3 (tokens, type, effects) where it differs. Content and copy rules are unchanged.

- **Palette:** Deep Space `#05091B`, Orbital Navy `#0B1640`, Cosmic Blue `#173A7B`, Signal Cyan `#36B9F5` (accent, CTA), Ice Light `#A6DFFF`, Starlight `#F0F4FF`. See `src/assets/css/tokens.css`.
- **Type:** Space Grotesk (headings), Inter (body), Space Mono (data and labels only). All three are OFL and self-hosted in `src/assets/fonts/`. This closes the Avenir licence item and removes the Google Fonts dependency.
- **Shape:** rounded glass panels (14px radius, blur, thin ice border) and 6px buttons. They replace v2's chamfered clip-paths.
- **Imagery:** procedural SVG planets in `scripts/art.mjs`: hero Earth limb with the Singapore marker, horizon glow behind the timeline, globe with rotating orbits (challenges), Earth arc (contribute), moon (register). Starfield tile, sparkles and a satellite. No photos, so nothing to license. To swap in real photography later, NASA imagery is generally public domain, but never use NASA insignia or imply endorsement.
- **Motion:** scroll reveal, the timeline line drawing in, judging bars filling, the 90-day arc drawing, slow orbit rotation and hero parallax. Only transform and opacity are animated. Content is visible without JS, and all of it is off under `prefers-reduced-motion`. This deliberately overrides v2's "no motion" rule.
- **Kept from v2 on purpose:** the countdown HUD (the reference has none; it is in the spec), sentence case, and the approved copy. **The reference image's text is mock copy and must not be used.** It contradicts the rules in places: "invited to an accelerator for up to 90 days" against "admitted the same day, no second selection"; "Applications open soon"; and invented challenge criteria such as cost efficiency, social impact and scalability.
- **Known limit:** at phone width the labels on the 90-day orbit render small. The SVG has an `aria-label`, and the four benefits are listed in text beside it.
