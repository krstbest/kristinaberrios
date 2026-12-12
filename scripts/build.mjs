// Builds the uploadable static site into dist/.
//   node scripts/build.mjs            -> preview build (noindex)
//   node scripts/build.mjs --prod     -> production build (indexable)
// Upload the contents of dist/ to Spaceship. No server code is needed.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { planet, stars, sparkle, satellite } from './art.mjs';

// ---- Config: the only values to change when Sergio confirms --------------------
const EVENT_START = process.env.EVENT_START || ''; // e.g. '2027-02-27T09:00:00+08:00' (SGT). Empty = "Dates to be announced".
const PROGRESS_START = '2026-12-15T00:00:00+08:00';  // set to the publish date
const FORM_ENDPOINT = '';                             // e.g. 'https://formspree.io/f/xxxxxxx'. Empty = preview mode, nothing sent.
// ---------------------------------------------------------------------------------

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const dist = join(root, 'dist');
const prod = process.argv.includes('--prod');
const t = JSON.parse(readFileSync(join(src, 'i18n/en.json'), 'utf8'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const render = (tpl) => tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => {
  if (!(k in t)) throw new Error(`Missing copy key: ${k}`);
  return esc(t[k]);
});
const svg = (vb, body, extra = '') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" ${extra}>${body}</svg>`;
const satShade = `<defs><linearGradient id="satShade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#05091B" stop-opacity=".5"/></linearGradient></defs>`;

// ---- Hero: Earth limb sweeping from bottom-left to top-right ----
function hero() {
  const sg = { x: 1010, y: 520 }, sat = { x: 1335, y: 150 };
  return svg('0 0 1440 900', `${satShade}
${stars(150, 1440, 900, 2027)}
${sparkle(300, 120, 10, .7)}${sparkle(1380, 640, 8, .5)}
<g class="parallax" data-speed="0.12">
${planet({ id: 'he', cx: 1300, cy: 1560, r: 1150, seed: 4, freq: 2.6, night: .55, clouds: .4 })}
<g transform="translate(${sg.x} ${sg.y})"><circle r="16" fill="#36B9F5" opacity=".16"/><circle r="7" fill="none" stroke="#36B9F5" stroke-width="1.5"/><circle r="3" fill="#36B9F5"/></g>
</g>
<path d="M-40 760 C 380 420, 980 160, 1500 120" fill="none" stroke="#A6DFFF" stroke-opacity=".35" stroke-width="1" stroke-dasharray="2 8"/>
<line x1="${sat.x}" y1="${sat.y}" x2="${sg.x}" y2="${sg.y}" stroke="#36B9F5" stroke-opacity=".5" stroke-dasharray="2 6"/>
${satellite(sat.x, sat.y, 0.9)}`, 'preserveAspectRatio="xMidYMax slice"');
}

// ---- How it works: horizon glow behind the timeline ----
const horizon = () => svg('0 0 1440 360', planet({ id: 'hz', cx: 720, cy: 1990, r: 1700, seed: 9, freq: 3.2, night: .7, clouds: .35 }), 'preserveAspectRatio="xMidYMin slice"');

// ---- Challenges: globe with orbit rings ----
function globe() {
  const c = 260;
  const ring = (rx, ry, rot, cls, dash) => `<g class="spin ${cls}" style="transform-origin:${c}px ${c}px"><ellipse cx="${c}" cy="${c}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${c} ${c})" fill="none" stroke="#A6DFFF" stroke-opacity=".28" ${dash ? 'stroke-dasharray="3 7"' : ''}/><circle cx="${c + rx * Math.cos(rot * Math.PI / 180)}" cy="${c + rx * Math.sin(rot * Math.PI / 180)}" r="4" fill="#36B9F5" style="filter:drop-shadow(0 0 6px #36B9F5)"/></g>`;
  return svg('0 0 520 520', `${stars(40, 520, 520, 31)}
${ring(238, 92, -18, 's1', true)}${ring(210, 150, 28, 's2', false)}
${planet({ id: 'gl', cx: c, cy: c, r: 150, seed: 21, freq: .8, clouds: .45 })}
${sparkle(440, 70, 9, .8)}`, 'aria-hidden="true"');
}

// ---- Winners: 90-day orbit ----
function orbit() {
  const c = 200, R = 160;
  const pt = (d, rad = R) => { const a = (-90 + (d / 90) * 360) * Math.PI / 180; return [c + rad * Math.cos(a), c + rad * Math.sin(a)]; };
  const marks = [[1, t.o_d1, true], [28, t.o_d28], [60, t.o_d60], [90, t.o_d90]];
  let g = '';
  for (const [d, label, big] of marks) {
    const [x, y] = pt(d);
    let [lx, ly] = pt(d, R + 30);
    let anchor = lx > c + 10 ? 'start' : lx < c - 10 ? 'end' : 'middle';
    if (d === 1) { lx = x + 16; ly = y - 22; anchor = 'start'; }
    if (d === 90) { lx = x - 16; ly = y - 22; anchor = 'end'; }
    g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${big ? 7 : 5}" fill="${big ? '#36B9F5' : '#05091B'}" stroke="#36B9F5" stroke-width="2" style="filter:drop-shadow(0 0 8px #36B9F5)"/>`;
    g += `<text x="${lx.toFixed(1)}" y="${(ly - 6).toFixed(1)}" text-anchor="${anchor}" fill="#93A0C4" font-size="12" font-family="Space Mono, monospace">${esc(t.o_day)} ${d}</text>`;
    g += `<text x="${lx.toFixed(1)}" y="${(ly + 11).toFixed(1)}" text-anchor="${anchor}" fill="#F0F4FF" font-size="14" font-weight="500" font-family="Inter, sans-serif">${esc(label)}</text>`;
  }
  const [ax, ay] = pt(1), [bx, by] = pt(89);
  return svg('-140 -30 680 460', `<defs><radialGradient id="og" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="#36B9F5" stop-opacity=".22"/><stop offset="1" stop-color="#36B9F5" stop-opacity="0"/></radialGradient></defs>
<circle cx="${c}" cy="${c}" r="${R + 40}" fill="url(#og)" opacity=".5"/>
<circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="rgba(166,223,255,.18)" stroke-width="2"/>
<circle cx="${c}" cy="${c}" r="${R - 18}" fill="none" stroke="rgba(166,223,255,.1)" stroke-dasharray="1 6"/>
<path class="draw" d="M${ax.toFixed(1)} ${ay.toFixed(1)} A${R} ${R} 0 1 1 ${bx.toFixed(1)} ${by.toFixed(1)}" fill="none" stroke="#36B9F5" stroke-width="2.5" stroke-linecap="round" style="filter:drop-shadow(0 0 6px #36B9F5)" pathLength="1"/>
<circle cx="${c}" cy="${c}" r="92" fill="#0B1640" stroke="rgba(166,223,255,.25)"/>
<text x="${c}" y="${c + 14}" text-anchor="middle" fill="#F0F4FF" font-size="64" font-weight="600" font-family="Space Grotesk, sans-serif" style="filter:drop-shadow(0 0 14px rgba(54,185,245,.6))">90</text>
<text x="${c}" y="${c + 42}" text-anchor="middle" fill="#A6DFFF" font-size="14" letter-spacing="3" font-family="Space Mono, monospace">${esc(t.o_days)}</text>
${g}`, `role="img" aria-label="${esc(t.o_label)}"`);
}

// ---- Judging: instrument arcs ----
function dial() {
  const c = 260; let ticks = '';
  for (let i = 0; i < 72; i++) {
    const a = i * 5 * Math.PI / 180, r1 = i % 6 ? 226 : 214;
    ticks += `<line x1="${(c + r1 * Math.cos(a)).toFixed(1)}" y1="${(c + r1 * Math.sin(a)).toFixed(1)}" x2="${(c + 236 * Math.cos(a)).toFixed(1)}" y2="${(c + 236 * Math.sin(a)).toFixed(1)}" stroke="#A6DFFF" stroke-opacity=".35"/>`;
  }
  return svg('0 0 520 520', `${ticks}
<circle cx="${c}" cy="${c}" r="190" fill="none" stroke="#A6DFFF" stroke-opacity=".14"/>
<circle cx="${c}" cy="${c}" r="140" fill="none" stroke="#36B9F5" stroke-opacity=".3" stroke-dasharray="2 6"/>
<circle cx="${c}" cy="${c}" r="80" fill="none" stroke="#A6DFFF" stroke-opacity=".12"/>
<path d="M${c} ${c - 190} A190 190 0 0 1 ${c + 190} ${c}" fill="none" stroke="#36B9F5" stroke-width="2" style="filter:drop-shadow(0 0 6px #36B9F5)"/>
${sparkle(c, c, 12, .9)}`, 'aria-hidden="true"');
}

const contribArc = () => svg('0 0 700 420', planet({ id: 'ca', cx: 760, cy: -260, r: 620, seed: 13, freq: 2, night: .45, clouds: .35 }), 'aria-hidden="true" preserveAspectRatio="xMaxYMin meet"');
const moon = () => svg('0 0 640 640', `${stars(30, 640, 640, 77)}${sparkle(120, 110, 11, .8)}${planet({ id: 'mo', kind: 'moon', cx: 400, cy: 330, r: 290, seed: 5 })}`, 'aria-hidden="true"');
const starTile = () => svg('0 0 1200 1200', stars(200, 1200, 1200, 99, { min: .35, max: 1.1 }));

const logoFull = readFileSync(join(src, 'brand/logo-full.svg'), 'utf8').trim().replace('<svg ', '<svg focusable="false" ');
const tpl = readFileSync(join(src, 'index.template.html'), 'utf8');
const html = render(tpl)
  .replaceAll('@@LOGO_FULL@@', logoFull)
  .replace('@@HERO_SVG@@', hero())
  .replace('@@HORIZON_SVG@@', horizon())
  .replace('@@GLOBE_SVG@@', globe())
  .replace('@@ORBIT_SVG@@', orbit())
  .replace('@@DIAL_SVG@@', dial())
  .replace('@@CONTRIB_SVG@@', contribArc())
  .replace('@@MOON_SVG@@', moon())
  .replace('@@EVENT_START@@', EVENT_START)
  .replace('@@PROGRESS_START@@', PROGRESS_START)
  .replace('@@FORM_ENDPOINT@@', esc(FORM_ENDPOINT))
  .replace('<!-- @@NOINDEX@@ -->', prod ? '' : '<meta name="robots" content="noindex, nofollow">');
if (/@@\w+@@/.test(html)) throw new Error('Unreplaced slot: ' + html.match(/@@\w+@@/)[0]);

const privacy = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.pv_h)} | Space Generation</title>${prod ? '' : '<meta name="robots" content="noindex, nofollow">'}
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/css/tokens.css"><link rel="stylesheet" href="assets/css/site.css"></head>
<body><main class="container prose"><h1 style="font-size:clamp(32px,4vw,48px)">${esc(t.pv_h)}</h1>
<p class="placeholder">${esc(t.pv_body)}</p><p><a href="index.html">${esc(t.pv_back)}</a></p></main></body></html>`;

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
cpSync(join(src, 'assets'), join(dist, 'assets'), { recursive: true });
writeFileSync(join(dist, 'assets/img/stars.svg'), starTile());
writeFileSync(join(dist, 'index.html'), html);
writeFileSync(join(dist, 'privacy.html'), privacy);
console.log(`Built dist/ (${prod ? 'production' : 'preview, noindex'}). Event date: ${EVENT_START || 'TBA'}. Form: ${FORM_ENDPOINT || 'preview mode'}.`);
