# Space Generation LATAM — website build brief

Build brief for **spacegeneration.lat**, the public page of the LATAM edition of Space Generation. Hand this file to Claude Code as the project spec (or save it as `CLAUDE.md` at the repo root).

- **Design reference (source of truth for look and layout):** https://claude.ai/artifact/2mhU69L94dNPxvR8xH3KJz (artboards: Website EN, ES, PT; three LinkedIn posts)
- **Content source:** *Space Generation — Edition Playbook*, LATAM tab (built from Sergio's 29 November 2026 package, v2.0)
- **Page and outreach lead:** Kristina Berrios (IMPACTA)
- **Status:** design approved for build; edition still subject to the 7 December readiness decision. Do not deploy to production until the open items below are cleared.

---

## 1. What the page must do

1. Explain the LATAM edition in under a minute: a civilian space venture buildathon in Buenos Aires, online preparation plus one build weekend, automatic Ad Astra Catalyst entry for every winning team.
2. Collect **interest registrations** (not applications) from builders, mentors, judges and partners.
3. Work in **English (primary), Spanish and Portuguese**.

### Content rules (non-negotiable, from the playbook)

- Credit only **IMPACTA Capital** (initiator) and **Ad Astra Lab** (operator). No other logos, sponsor, partner, mentor or judge names until each role is confirmed in writing.
- The page says **Register interest**. Applications open only once participant terms and funded scope are ready; registering is not an application.
- Challenges are shown as *proposed*; at most two will run. Do not name prospective challenge owners or data partners.
- Do not state a number of funded winner places or any money amounts.
- Never imply that sponsors influence judging, or that winner support requires equity.
- Never mention Zenbyte anywhere in IMPACTA materials.

---

## 2. Stack

| Choice | Recommendation | Why |
|---|---|---|
| Framework | **Astro** (static output) | Content page, three locales, almost no JS. Islands only for the countdown and the form. |
| Styling | Plain CSS with custom properties (one `tokens.css` plus component CSS) | The design depends on precise clip-paths, glows and SVG; utility classes add little. |
| i18n | Astro built-in i18n routing | `/` = English, `/es/`, `/pt/`. Copy lives in `src/i18n/{en,es,pt}.json` (Appendix A). |
| Hosting | **Vercel**, domain `spacegeneration.lat` | The domain is registered; nothing is live yet. |
| Form backend | Vercel serverless function → **store to be decided** (Airtable, Supabase or Google Sheet) | Open decision (section 9). Build behind a single `saveRegistration()` adapter so the store can change. |

Alternative if the team prefers React: Next.js (App Router, static export plus one route handler). Keep the same structure.

### Suggested structure

```
src/
  i18n/en.json, es.json, pt.json      # copy, Appendix A
  styles/tokens.css, base.css
  components/
    Header.astro  LangSwitch.astro
    Hero.astro  HeroPlanet.astro (SVG)  CountdownHud.tsx (island)
    Facts.astro  Timeline.astro  Challenges.astro
    Winners.astro  OrbitDiagram.astro (SVG)
    Judging.astro  WeightsBar.astro
    Contribute.astro  RegisterForm.tsx (island)  Footer.astro
  layouts/Base.astro                  # <html lang>, hreflang, OG, fonts
  pages/index.astro  es/index.astro  pt/index.astro
api/register.ts                       # Vercel function
public/og/en.png es.png pt.png        # from the LinkedIn post 1 artboard
```

---

## 3. Design tokens

### Color (all blues on deep indigo)

| Token | Hex | Use |
|---|---|---|
| `--space` | `#070B24` | Page background |
| `--band` | `rgba(11,16,51,0.72)` | Alternating section bands (translucent so the grid shows through) |
| `--surface` | `#0E1540` | Panels and cards (with gradient, see Effects) |
| `--line` | `#263066` | Hairlines and borders |
| `--line-soft` | `#1C2457` | Section borders |
| `--star` | `#EEF1FF` | Primary text |
| `--text-2` | `#C7CCEB` | Lead paragraphs |
| `--text-3` | `#A9B1DA` | Secondary text |
| `--ion-soft` | `#9EA9FF` | Labels, outline button edge |
| `--ion` | `#7C8CFF` | Orbit paths, timeline line |
| `--accent` | `#5CC8FF` | CTA fill, highlights, glows, focus ring |
| `--accent-soft` | `#BDE6FF` | Atmosphere rim |
| `--grid-dot` | `rgba(124,140,255,0.16)` | Background dot grid |

Weights bar (judging), light to dark: `#E0F0FF` 30%, `#9DD7FF` 25%, `#5AA9FF` 20%, `#3A6FE6` 15%, `#2F4BD0` 10%.

CTA text on `--accent` is `--space` (high contrast). All body text passes WCAG AA on `--space`.

### Type

- **Display:** Avenir Next (700 headings, 600 sub-heads). Stack: `"Avenir Next", Avenir, "Nunito Sans", sans-serif`.
  - **Licence needed:** Avenir is commercial. Use a web licence (Monotype, or Adobe Fonts if IMPACTA has Creative Cloud) and self-host the WOFF2. Until then, the Nunito Sans fallback from Google Fonts loads.
- **Body:** IBM Plex Sans 400/500/600, 17px base, line-height 1.55.
- **Telemetry only:** IBM Plex Mono 500 (coordinates, countdown clock). Nowhere else.
- **Scale:** h1 `clamp(40px, 6.2vw, 88px)`, line-height 1.02, letter-spacing −0.03em. h2 `clamp(30px, 3.4vw, 44px)`, line-height 1.12. h3 18 to 24px. Lead 19 to 20px. Labels 14 to 15px.
- Sentence case everywhere. No all-caps labels.

### Layout

- Container max-width 1240px, side padding 32px; section padding 112px vertical (64px under 768px).
- Flex and grid with `auto-fit, minmax()`; everything stacks at phone width with no horizontal scroll.

### Effects (the "futuristic HUD" layer)

- **Dot grid:** `background-image: radial-gradient(var(--grid-dot) 1px, transparent 1.3px); background-size: 28px 28px` on the page root.
- **Chamfered corners:**
  - Buttons: `clip-path: polygon(14px 0,100% 0,100% calc(100% - 14px),calc(100% - 14px) 100%,0 100%,0 14px)` (10px on the header CTA, 6 to 8px on small tags).
  - Cards and form: `clip-path: polygon(0 0,calc(100% - 22px) 0,100% 22px,100% 100%,22px 100%,0 calc(100% - 22px))`.
- **Card surface:** `background: linear-gradient(180deg, rgba(92,200,255,.08), rgba(14,21,64,.55)); box-shadow: inset 0 1px 0 rgba(92,200,255,.5), inset 0 0 0 1px var(--line)`.
- **Glows:** h1 `text-shadow: 0 0 48px rgba(92,200,255,.35)`; timeline nodes and fact markers `box-shadow: 0 0 10–12px var(--accent)`; weights bar `box-shadow: 0 0 18px rgba(92,200,255,.25)`.
- **HUD brackets:** four L-shaped 18px corners (2px `--accent`, 80% opacity) around the countdown panel.
- **Header:** `background: rgba(7,11,36,.8); backdrop-filter: blur(10px)`. Make it sticky in the build.
- **Motion:** none beyond the countdown tick. Respect `prefers-reduced-motion`.
- **Focus:** `outline: 2px solid var(--accent); outline-offset: 3px` on every interactive element.

---

## 4. Page sections (in order)

1. **Header.** Logo mark (white planet dot with an `--accent` orbit ellipse rotated −28°), "Space Generation" wordmark, chamfered "LATAM 2027" tag; nav anchors (How it works, Challenges, For winners, Contribute); EN/ES/PT switch (current language filled `--star` with `--space` text); primary CTA "Register interest" linking to `#register`. On mobile, the nav collapses to the language switch, the CTA and a menu button.
2. **Hero** (min-height 820px), with two columns that wrap:
   - **Left:** h1, date line (`--accent`, display font), lead, primary CTA plus secondary CTA (translucent ion fill with an inset 1px line, chamfered), small note about applications.
   - **Right:** the countdown HUD panel (section 5).
   - **Background:** `HeroPlanet.svg` (section 6).
   - **Bottom:** four facts (Format, Venue, Teams, Languages) as a `<dl>`, each with a glowing 7px square marker on a translucent `--accent` top line.
3. **How it works.** Four phases on a horizontal line (December, January, 30–31 January, Days 1 to 90). Nodes are 14px rotated squares with a glow; the build-weekend node is filled `--accent`. Stacks vertically on mobile.
4. **Challenges** (band). Heading plus intro; three rows, each with track label | question (display, 22 to 30px) | description + test line in `--accent`.
5. **Winners.** Text plus a four-item list (named Catalyst lead, specialist mentors, technical resources, path to the Global Finale) and the no-equity line; `OrbitDiagram` on the right (section 6).
6. **Judging** (band). Text; the five-segment weights bar plus a legend `<dl>` with percentages.
7. **Contribute.** Four chamfered cards (Mentor, Judge, Challenge owner, Partner) with 28px stroke icons in `--accent` (speech bubble, scales, target, two linked rings).
8. **Register interest.** Text plus eligibility placeholder; the form in a chamfered panel (section 7). The background has stars and two large faint orbit arcs top right.
9. **Footer.** Wordmark, season line, credits (Initiated by IMPACTA Capital, Operated by Ad Astra Lab), contact email.

---

## 5. Countdown HUD (island)

- **Target:** `2027-01-30T00:00:00-03:00` (Buenos Aires). **Progress start:** `2026-12-07T00:00:00-03:00`.
- **Shows:**
  - days in large display type with a glow, plus the localized "days" label;
  - `HH:MM:SS` in Plex Mono `--accent`;
  - a 2px progress bar (elapsed share of start→target, glowing fill);
  - three rows: Target `34.6°S 58.4°W`, Window (localized dates), Catalyst admission (localized).
- **Behaviour:**
  - Ticks every second and clears the interval on unmount. Clamp to 0 after the target.
  - Server-render a static fallback so there is no layout shift.
  - Mark the ticking clock `aria-hidden` and give screen readers a polite text such as "54 days to the build weekend" that updates at most once a day.
- If the event date changes (still open: 29 vs 30–31 January), change one constant.

## 6. SVG illustrations (inline, `aria-hidden` unless noted)

**HeroPlanet.** viewBox `0 0 1440 900`, `preserveAspectRatio="xMidYMax slice"`.
- About 110 stars: random circles, r 0.6–1.4, opacity 0.35–0.9, generated at build time with a fixed seed.
- Earth: circle `cx 720 cy 2180 r 1500`, filled with a radial gradient `#1B2A6B → #0C1442 → #070B24`.
- Atmosphere: radial gradient ellipse r 1760 with `--accent` at 0.32 opacity near the rim, fading to `--ion`, then transparent.
- Rim: 1.5px `--accent-soft` at 0.8 opacity.
- Graticule: six clipped ellipses, `#3A4AA8` at 0.55 opacity.
- Satellite track: dashed path `M-40 860 C 300 560, 1000 470, 1500 610`, `--ion`.
- Satellite at (1118, 528).
- Ground marker for Buenos Aires at (980, 702), `--accent`, joined to the satellite by a dashed line.

**OrbitDiagram** (`role="img"`, localized `aria-label`). Ring r 150.
- Checkpoints placed by day on a 90-day circle: Day 1 Admission (`--accent`, larger), Day 28 Checkpoint, Day 60 Commercial review, Day 90 review.
- Dashed progress arc; centre disc showing "90 days".

**WeightsBar.** A flex row of five segments sized by weight, gap 3px, glow, `role="img"` with an `aria-label`.

## 7. Register-interest form

- **Fields:** full name, email, country, "I want to" (builder / mentor / judge / partner or sponsor).
- **Add before launch:** a consent checkbox linking to a short privacy notice, because data is held under Argentina's personal data law (Ley 25.326). Also add a hidden honeypot field.
- **Client side:** native validation, visible labels, inline errors in the interface voice, button label kept consistent ("Register interest"), and success text such as "You're registered. We'll write when applications open."
- **`api/register.ts`:**
  - validate and rate-limit;
  - store `{name, email, country, role, locale, consent, createdAt}` via the `saveRegistration()` adapter;
  - no confirmation email until the copy and sender are approved.
- Sergio's rule: IMPACTA outreach copies the regional lead. If notification emails are added later, cc Kristina.

## 8. SEO, sharing and accessibility

- `<html lang>` per locale; `hreflang` alternates (en, es, pt-BR, x-default → en); canonical per locale.
- Title and description per locale, taken from the h1 and lead.
- OG and Twitter images: export LinkedIn post 1 at 1200×630 per language.
- Semantic landmarks, one h1 per page, real buttons and links, 44px minimum touch targets, AA contrast, visible focus, reduced motion.
- Performance: fonts preloaded, SVG inline, near-zero JS outside the two islands. Lighthouse ≥ 95 on all four categories.

## 9. Open items before launch

| Item | Owner | Placeholder in build |
|---|---|---|
| Event day: 29 vs 30–31 January | Sergio | 30–31 January |
| Public use of the name "Space Generation" (naming clearance) | Sergio | — (blocks launch) |
| Eligibility, minimum age (15?) and supervision for minors | Sergio / Space Academy | `[Eligibility, minimum age and supervision rules to be confirmed]` |
| Contact email | Kristina | `[contact email]` |
| Venue | Producer | "Buenos Aires, to be announced" |
| Form storage (Airtable / Supabase / Sheet) and privacy notice text | Kristina | adapter stub |
| Avenir Next web licence | IMPACTA | Nunito Sans fallback |
| Who approves the page (page lead or Sergio) | Sergio | — |
| Final challenge list (max two) and final judging weights | Sergio / Ad Astra | proposed versions shown |

## 10. Milestones and definition of done

1. Scaffold Astro, tokens, base layout, i18n routing, header and footer.
2. Hero, including the planet SVG and the countdown island.
3. Remaining sections.
4. Form, API function and storage adapter.
5. SEO and OG images.
6. Deploy a Vercel preview → review with Kristina → connect `spacegeneration.lat` only after the open items that block launch are cleared.

**Done when:**
- All three locales match the design reference at 1440px and 390px.
- No copy is hard-coded outside the JSON files.
- The form stores a test entry.
- There are no console errors and Lighthouse is ≥ 95.
- No unconfirmed names appear anywhere.

---

## Appendix A — Copy (`src/i18n/*.json`)

Keys map to the sections above. Placeholders in square brackets must stay visible until resolved.

### English (`en.json`)

```json
{
  "nav_how": "How it works",
  "nav_ch": "Challenges",
  "nav_win": "For winners",
  "nav_con": "Contribute",
  "reg": "Register interest",
  "h1": "Build what space makes possible.",
  "when": "30–31 January 2027, Buenos Aires",
  "lead": "A civilian space venture buildathon. Prepare online, build for one weekend, and every winning team enters Ad Astra Catalyst the same day.",
  "cta2": "Contribute as a mentor or judge",
  "note": "Applications open once participant terms are published. Register interest to hear first.",
  "f1k": "Format",
  "f1v": "Online preparation and a hybrid build weekend",
  "f2k": "Venue",
  "f2v": "Buenos Aires, to be announced",
  "f3k": "Teams",
  "f3v": "8 to 12 prequalified teams",
  "f4k": "Languages",
  "f4v": "English, Spanish, Portuguese",
  "how_h": "How it works",
  "how_p": "Teams work on decisions real users make, with lawful data and a clear test. Winning starts the work.",
  "s1t": "December",
  "s1h": "Register interest",
  "s1p": "Tell us who you are and how you want to take part. Teams are prequalified through partner universities and communities.",
  "s2t": "January",
  "s2h": "Prepare online",
  "s2p": "Pre-Catalyst: challenge briefs, a tested data sample and optional readiness support from Space Academy.",
  "s3t": "30–31 January",
  "s3h": "Build and test",
  "s3p": "Two days in Buenos Aires to build, test against a baseline and present to an independent panel.",
  "s4t": "Days 1 to 90",
  "s4h": "Enter Ad Astra Catalyst",
  "s4p": "Winners are admitted the same day, with no second selection, and start a 90-day plan.",
  "ch_h": "Two tracks, one real decision each",
  "ch_p": "Earth observation for agriculture and climate, and remote assets and connectivity. These are the proposed challenges; at most two will run, confirmed with their owners before applications open.",
  "t1": "Agriculture and climate",
  "t2": "Remote assets and connectivity",
  "c1q": "Which paddocks need a field check this week?",
  "c1p": "Build a ranked inspection list with its uncertainty stated.",
  "c1t": "Test: does it change an adviser's decisions?",
  "c2q": "Which crop-loss claims need more evidence?",
  "c2p": "Build a case summary and a human-review queue on anonymised cases.",
  "c2t": "Test: review effort and missed issues.",
  "c3q": "What useful signal can reach the field on low bandwidth?",
  "c3p": "Build a small working workflow with data lineage.",
  "c3t": "Test: latency and user feedback.",
  "testlbl": "Test",
  "w_h": "Winning is day one",
  "w_p": "Every winning team enters Ad Astra Catalyst automatically, and support continues past the Global Finale.",
  "w_eq": "Winner support never requires equity. Investment and incorporation are separate decisions.",
  "w1h": "A named Catalyst lead",
  "w1p": "One lead per team, from admission through every review.",
  "w2h": "Specialist mentors",
  "w2p": "Monthly hours with mentors matched to your problem.",
  "w3h": "Technical resources",
  "w3p": "A monthly budget for data, compute and tools.",
  "w4h": "A path to the Global Finale",
  "w4p": "World Space Week, October 2027.",
  "o_d1": "Admission",
  "o_d28": "Checkpoint",
  "o_d60": "Commercial review",
  "o_d90": "Day-90 review",
  "o_day": "Day",
  "j_h": "Judged on evidence",
  "j_p": "An independent panel scores every submission against published criteria. Sponsors do not influence selection. Final weights and the tie-break rule are published before the event.",
  "j1": "Customer relevance",
  "j2": "Technical validity",
  "j3": "Quality of evidence",
  "j4": "Feasibility of the next 90 days",
  "j5": "Data rights and responsible use",
  "j_bar": "Proposed scoring weights",
  "k_h": "Contribute",
  "k_p": "Every contribution gets a short written scope: what you give, when, and what you receive. It never buys a judging advantage, project rights or an investment entitlement.",
  "k1h": "Mentor",
  "k1p": "A clinic or a few scoped hours in Earth observation, AI, systems or venture building.",
  "k2h": "Judge",
  "k2p": "One judging block, calibrated with the panel, conflicts disclosed.",
  "k3h": "Challenge owner",
  "k3p": "One real decision, a baseline and 30 minutes to review the brief.",
  "k4h": "Partner",
  "k4p": "Fund winner support, provide data or a venue, or help reach builders.",
  "r_h": "Register interest",
  "r_p": "We will write when applications open and participant terms are published. Registering is not an application.",
  "r_elig": "[Eligibility, minimum age and supervision rules to be confirmed]",
  "l_name": "Full name",
  "l_email": "Email",
  "l_country": "Country",
  "l_role": "I want to",
  "o1": "Take part as a builder",
  "o2": "Mentor",
  "o3": "Judge",
  "o4": "Partner or sponsor",
  "ft_p": "The LATAM edition opens the 2027 season: seven regional editions and one Global Finale.",
  "ft_init": "Initiated by",
  "ft_op": "Operated by",
  "ft_contact": "Contact",
  "ft_email": "[contact email]",
  "hud": {
    "title": "Countdown to build weekend",
    "days": "days",
    "target": "Target",
    "window": "Window",
    "windowValue": "30–31 Jan 2027",
    "catalyst": "Catalyst admission",
    "catalystValue": "Day 1, every winner"
  }
}
```

### Español (`es.json`)

```json
{
  "nav_how": "Cómo funciona",
  "nav_ch": "Desafíos",
  "nav_win": "Para ganadores",
  "nav_con": "Sumate",
  "reg": "Registrá tu interés",
  "h1": "Construí lo que el espacio hace posible.",
  "when": "30 y 31 de enero de 2027, Buenos Aires",
  "lead": "Un buildathon de ventures espaciales civiles. Preparación online, un fin de semana de construcción, y cada equipo ganador ingresa a Ad Astra Catalyst el mismo día.",
  "cta2": "Sumate como mentor o jurado",
  "note": "Las postulaciones abren cuando se publiquen las bases. Registrá tu interés para enterarte primero.",
  "f1k": "Formato",
  "f1v": "Preparación online y un fin de semana híbrido de construcción",
  "f2k": "Sede",
  "f2v": "Buenos Aires, a confirmar",
  "f3k": "Equipos",
  "f3v": "8 a 12 equipos precalificados",
  "f4k": "Idiomas",
  "f4v": "Inglés, español, portugués",
  "how_h": "Cómo funciona",
  "how_p": "Los equipos trabajan sobre decisiones de usuarios reales, con datos de uso legítimo y una prueba clara. Ganar es el comienzo del trabajo.",
  "s1t": "Diciembre",
  "s1h": "Registrá tu interés",
  "s1p": "Contanos quién sos y cómo querés participar. Los equipos se precalifican a través de universidades y comunidades aliadas.",
  "s2t": "Enero",
  "s2h": "Preparación online",
  "s2p": "Pre-Catalyst: briefs de cada desafío, una muestra de datos probada y apoyo opcional de Space Academy.",
  "s3t": "30 y 31 de enero",
  "s3h": "Construir y probar",
  "s3p": "Dos días en Buenos Aires para construir, probar contra una línea de base y presentar ante un jurado independiente.",
  "s4t": "Días 1 a 90",
  "s4h": "Ingreso a Ad Astra Catalyst",
  "s4p": "Los ganadores ingresan el mismo día, sin segunda selección, y arrancan un plan de 90 días.",
  "ch_h": "Dos tracks, una decisión real en cada uno",
  "ch_p": "Observación de la Tierra para agro y clima, y activos remotos y conectividad. Estos son los desafíos propuestos; se correrán dos como máximo, confirmados con sus dueños antes de abrir las postulaciones.",
  "t1": "Agro y clima",
  "t2": "Activos remotos y conectividad",
  "c1q": "¿Qué potreros necesitan una recorrida esta semana?",
  "c1p": "Construí una lista priorizada de inspección, con su incertidumbre.",
  "c1t": "Prueba: ¿cambia las decisiones de un asesor?",
  "c2q": "¿Qué siniestros agrícolas necesitan más evidencia?",
  "c2p": "Construí un resumen de casos y una cola de revisión humana con casos anonimizados.",
  "c2t": "Prueba: esfuerzo de revisión y problemas no detectados.",
  "c3q": "¿Qué señal útil llega al campo con poco ancho de banda?",
  "c3p": "Construí un flujo funcional pequeño con trazabilidad de datos.",
  "c3t": "Prueba: latencia y feedback de usuarios.",
  "testlbl": "Test",
  "w_h": "Ganar es el día uno",
  "w_p": "Cada equipo ganador ingresa automáticamente a Ad Astra Catalyst, y el acompañamiento sigue después de la Final Global.",
  "w_eq": "El apoyo a ganadores nunca exige ceder equity. La inversión y la constitución de la empresa son decisiones aparte.",
  "w1h": "Un líder de Catalyst asignado",
  "w1p": "Un líder por equipo, desde el ingreso hasta cada revisión.",
  "w2h": "Mentores especialistas",
  "w2p": "Horas mensuales con mentores elegidos según tu problema.",
  "w3h": "Recursos técnicos",
  "w3p": "Un presupuesto mensual para datos, cómputo y herramientas.",
  "w4h": "Un camino a la Final Global",
  "w4p": "World Space Week, octubre de 2027.",
  "o_d1": "Ingreso",
  "o_d28": "Checkpoint",
  "o_d60": "Revisión comercial",
  "o_d90": "Revisión día 90",
  "o_day": "Día",
  "j_h": "Evaluados por evidencia",
  "j_p": "Un jurado independiente evalúa cada entrega con criterios publicados. Los sponsors no influyen en la selección. Los pesos finales y el criterio de desempate se publican antes del evento.",
  "j1": "Relevancia para el cliente",
  "j2": "Validez técnica",
  "j3": "Calidad de la evidencia",
  "j4": "Factibilidad de los próximos 90 días",
  "j5": "Derechos sobre datos y uso responsable",
  "j_bar": "Pesos de evaluación propuestos",
  "k_h": "Sumate",
  "k_p": "Cada aporte tiene un alcance breve por escrito: qué das, cuándo y qué recibís. Nunca compra ventajas en la evaluación, derechos sobre proyectos ni prioridad de inversión.",
  "k1h": "Mentor",
  "k1p": "Una clínica o algunas horas acotadas en observación de la Tierra, IA, sistemas o venture building.",
  "k2h": "Jurado",
  "k2p": "Un bloque de evaluación, calibrado con el panel y con conflictos declarados.",
  "k3h": "Dueño de desafío",
  "k3p": "Una decisión real, una línea de base y 30 minutos para revisar el brief.",
  "k4h": "Aliado",
  "k4p": "Financiá el apoyo a ganadores, aportá datos o una sede, o ayudanos a llegar a builders.",
  "r_h": "Registrá tu interés",
  "r_p": "Te escribimos cuando abran las postulaciones y se publiquen las bases. Registrarte no es postularte.",
  "r_elig": "[Requisitos, edad mínima y supervisión a confirmar]",
  "l_name": "Nombre completo",
  "l_email": "Email",
  "l_country": "País",
  "l_role": "Quiero",
  "o1": "Participar como builder",
  "o2": "Ser mentor",
  "o3": "Ser jurado",
  "o4": "Ser aliado o sponsor",
  "ft_p": "La edición LATAM abre la temporada 2027: siete ediciones regionales y una Final Global.",
  "ft_init": "Iniciativa de",
  "ft_op": "Operado por",
  "ft_contact": "Contacto",
  "ft_email": "[email de contacto]",
  "hud": {
    "title": "Cuenta regresiva al fin de semana de construcción",
    "days": "días",
    "target": "Objetivo",
    "window": "Ventana",
    "windowValue": "30–31 ene 2027",
    "catalyst": "Ingreso a Catalyst",
    "catalystValue": "Día 1, cada ganador"
  }
}
```

### Português (`pt.json`)

```json
{
  "nav_how": "Como funciona",
  "nav_ch": "Desafios",
  "nav_win": "Para vencedores",
  "nav_con": "Contribua",
  "reg": "Registre seu interesse",
  "h1": "Construa o que o espaço torna possível.",
  "when": "30 e 31 de janeiro de 2027, Buenos Aires",
  "lead": "Um buildathon de ventures espaciais civis. Preparação online, um fim de semana de construção, e cada equipe vencedora entra no Ad Astra Catalyst no mesmo dia.",
  "cta2": "Contribua como mentor ou jurado",
  "note": "As inscrições abrem quando o regulamento for publicado. Registre seu interesse para saber primeiro.",
  "f1k": "Formato",
  "f1v": "Preparação online e um fim de semana híbrido de construção",
  "f2k": "Local",
  "f2v": "Buenos Aires, a confirmar",
  "f3k": "Equipes",
  "f3v": "8 a 12 equipes pré-qualificadas",
  "f4k": "Idiomas",
  "f4v": "Inglês, espanhol, português",
  "how_h": "Como funciona",
  "how_p": "As equipes trabalham sobre decisões de usuários reais, com dados de uso legítimo e um teste claro. Vencer é o começo do trabalho.",
  "s1t": "Dezembro",
  "s1h": "Registre seu interesse",
  "s1p": "Conte quem você é e como quer participar. As equipes são pré-qualificadas por universidades e comunidades parceiras.",
  "s2t": "Janeiro",
  "s2h": "Preparação online",
  "s2p": "Pre-Catalyst: briefs dos desafios, uma amostra de dados testada e apoio opcional da Space Academy.",
  "s3t": "30 e 31 de janeiro",
  "s3h": "Construir e testar",
  "s3p": "Dois dias em Buenos Aires para construir, testar contra uma linha de base e apresentar a um júri independente.",
  "s4t": "Dias 1 a 90",
  "s4h": "Entrada no Ad Astra Catalyst",
  "s4p": "Os vencedores entram no mesmo dia, sem segunda seleção, e começam um plano de 90 dias.",
  "ch_h": "Duas trilhas, uma decisão real em cada",
  "ch_p": "Observação da Terra para agro e clima, e ativos remotos e conectividade. Estes são os desafios propostos; no máximo dois serão realizados, confirmados com seus donos antes da abertura das inscrições.",
  "t1": "Agro e clima",
  "t2": "Ativos remotos e conectividade",
  "c1q": "Quais piquetes precisam de vistoria esta semana?",
  "c1p": "Construa uma lista priorizada de inspeção, com a incerteza declarada.",
  "c1t": "Teste: muda as decisões de um consultor?",
  "c2q": "Quais sinistros agrícolas precisam de mais evidência?",
  "c2p": "Construa um resumo de casos e uma fila de revisão humana com casos anonimizados.",
  "c2t": "Teste: esforço de revisão e problemas não detectados.",
  "c3q": "Que sinal útil chega ao campo com pouca banda?",
  "c3p": "Construa um fluxo funcional pequeno com rastreabilidade de dados.",
  "c3t": "Teste: latência e feedback de usuários.",
  "testlbl": "Test",
  "w_h": "Vencer é o dia um",
  "w_p": "Cada equipe vencedora entra automaticamente no Ad Astra Catalyst, e o apoio continua depois da Final Global.",
  "w_eq": "O apoio aos vencedores nunca exige participação societária. Investimento e constituição da empresa são decisões separadas.",
  "w1h": "Um líder do Catalyst designado",
  "w1p": "Um líder por equipe, da entrada até cada revisão.",
  "w2h": "Mentores especialistas",
  "w2p": "Horas mensais com mentores escolhidos para o seu problema.",
  "w3h": "Recursos técnicos",
  "w3p": "Um orçamento mensal para dados, computação e ferramentas.",
  "w4h": "Um caminho até a Final Global",
  "w4p": "World Space Week, outubro de 2027.",
  "o_d1": "Entrada",
  "o_d28": "Checkpoint",
  "o_d60": "Revisão comercial",
  "o_d90": "Revisão do dia 90",
  "o_day": "Dia",
  "j_h": "Avaliados por evidência",
  "j_p": "Um júri independente avalia cada entrega com critérios publicados. Os patrocinadores não influenciam a seleção. Os pesos finais e o critério de desempate são publicados antes do evento.",
  "j1": "Relevância para o cliente",
  "j2": "Validade técnica",
  "j3": "Qualidade da evidência",
  "j4": "Viabilidade dos próximos 90 dias",
  "j5": "Direitos sobre dados e uso responsável",
  "j_bar": "Pesos de avaliação propostos",
  "k_h": "Contribua",
  "k_p": "Cada contribuição tem um escopo breve por escrito: o que você oferece, quando e o que recebe. Nunca compra vantagem na avaliação, direitos sobre projetos ou prioridade de investimento.",
  "k1h": "Mentor",
  "k1p": "Uma clínica ou algumas horas definidas em observação da Terra, IA, sistemas ou venture building.",
  "k2h": "Jurado",
  "k2p": "Um bloco de avaliação, calibrado com o júri e com conflitos declarados.",
  "k3h": "Dono de desafio",
  "k3p": "Uma decisão real, uma linha de base e 30 minutos para revisar o brief.",
  "k4h": "Parceiro",
  "k4p": "Financie o apoio aos vencedores, ofereça dados ou um local, ou ajude a chegar a builders.",
  "r_h": "Registre seu interesse",
  "r_p": "Escreveremos quando as inscrições abrirem e o regulamento for publicado. Registrar-se não é uma inscrição.",
  "r_elig": "[Requisitos, idade mínima e supervisão a confirmar]",
  "l_name": "Nome completo",
  "l_email": "Email",
  "l_country": "País",
  "l_role": "Quero",
  "o1": "Participar como builder",
  "o2": "Ser mentor",
  "o3": "Ser jurado",
  "o4": "Ser parceiro ou patrocinador",
  "ft_p": "A edição LATAM abre a temporada 2027: sete edições regionais e uma Final Global.",
  "ft_init": "Iniciativa de",
  "ft_op": "Operado por",
  "ft_contact": "Contato",
  "ft_email": "[email de contato]",
  "hud": {
    "title": "Contagem regressiva para o fim de semana de construção",
    "days": "dias",
    "target": "Alvo",
    "window": "Janela",
    "windowValue": "30–31 jan 2027",
    "catalyst": "Entrada no Catalyst",
    "catalystValue": "Dia 1, cada vencedor"
  }
}
```

