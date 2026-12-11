// Builds the uploadable static site into dist/.
//   node scripts/build.mjs            -> preview build (noindex)
//   node scripts/build.mjs --prod     -> production build (indexable)
// Upload the contents of dist/ to Spaceship. No server code is needed.
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// ---- Config: the only values to change when Sergio confirms --------------------
const EVENT_START = process.env.EVENT_START || '';                 // e.g. '2027-02-27T09:00:00+08:00' (SGT). Empty = "Dates to be announced".
const PROGRESS_START = '2026-12-15T00:00:00+08:00'; // set to the publish date
const FORM_ENDPOINT = '';               // e.g. 'https://formspree.io/f/xxxxxxx'. Empty = preview mode, nothing sent.
// ---------------------------------------------------------------------------------

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const dist = join(root, 'dist');
const prod = process.argv.includes('--prod');
const t = JSON.parse(readFileSync(join(src, 'i18n/en.json'), 'utf8'));

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function render(tpl) {
  return tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in t)) throw new Error(`Missing copy key: ${k}`);
    return esc(t[k]);
  });
}

// Seeded RNG so the starfield is identical on every build.
function rng(seed) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32); }

function heroSvg() {
  const r = rng(2027);
  let stars = '';
  for (let i = 0; i < 110; i++) {
    const x = (r() * 1440).toFixed(1), y = (r() * 640).toFixed(1);
    const rad = (0.6 + r() * 0.8).toFixed(2), op = (0.35 + r() * 0.55).toFixed(2);
    stars += `<circle cx="${x}" cy="${y}" r="${rad}" fill="#EEF1FF" opacity="${op}"/>`;
  }
  let grat = '';
  for (let i = 1; i <= 6; i++) grat += `<ellipse cx="720" cy="2180" rx="${1500 - i * 190}" ry="1500" fill="none" stroke="#3A4AA8" stroke-opacity=".55"/>`;
  // Singapore ground marker sits just inside the rim; satellite on the track.
  const sg = { x: 900, y: 706 }, sat = { x: 1118, y: 528 };
  return `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
<defs>
<radialGradient id="earth" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#1B2A6B"/><stop offset=".85" stop-color="#0C1442"/><stop offset="1" stop-color="#070B24"/></radialGradient>
<radialGradient id="atmo" cx="50%" cy="50%" r="50%"><stop offset=".8" stop-color="#5CC8FF" stop-opacity="0"/><stop offset=".85" stop-color="#5CC8FF" stop-opacity=".32"/><stop offset=".92" stop-color="#7C8CFF" stop-opacity=".12"/><stop offset="1" stop-color="#7C8CFF" stop-opacity="0"/></radialGradient>
<clipPath id="globe"><circle cx="720" cy="2180" r="1500"/></clipPath>
</defs>
${stars}
<ellipse cx="720" cy="2180" rx="1760" ry="1760" fill="url(#atmo)"/>
<circle cx="720" cy="2180" r="1500" fill="url(#earth)"/>
<g clip-path="url(#globe)">${grat}<ellipse cx="720" cy="1700" rx="1500" ry="520" fill="none" stroke="#3A4AA8" stroke-opacity=".55"/></g>
<circle cx="720" cy="2180" r="1500" fill="none" stroke="#BDE6FF" stroke-opacity=".8" stroke-width="1.5"/>
<path d="M-40 860 C 300 560, 1000 470, 1500 610" fill="none" stroke="#7C8CFF" stroke-width="1.2" stroke-dasharray="3 7"/>
<line x1="${sat.x}" y1="${sat.y}" x2="${sg.x}" y2="${sg.y}" stroke="#5CC8FF" stroke-opacity=".6" stroke-dasharray="2 5"/>
<g transform="translate(${sat.x} ${sat.y})"><rect x="-4" y="-4" width="8" height="8" fill="#EEF1FF" transform="rotate(45)"/><rect x="-18" y="-2" width="10" height="4" fill="#7C8CFF"/><rect x="8" y="-2" width="10" height="4" fill="#7C8CFF"/></g>
<g transform="translate(${sg.x} ${sg.y})"><circle r="12" fill="#5CC8FF" opacity=".18"/><circle r="4" fill="#5CC8FF"/></g>
</svg>`;
}

function orbitSvg() {
  const c = 190, R = 150;
  const pt = (d, rad = R) => { const a = (-90 + (d / 90) * 360) * Math.PI / 180; return [c + rad * Math.cos(a), c + rad * Math.sin(a)]; };
  const marks = [[1, t.o_d1, true], [28, t.o_d28], [60, t.o_d60], [90, t.o_d90]];
  let g = '';
  for (const [d, label, big] of marks) {
    const [x, y] = pt(d);
    let [lx, ly] = pt(d, R + 28);
    let anchor = lx > c + 10 ? 'start' : lx < c - 10 ? 'end' : 'middle';
    // Day 1 and Day 90 both sit at the top of the ring: split them left and right.
    if (d === 1) { lx = x + 14; ly = y - 20; anchor = 'start'; }
    if (d === 90) { lx = x - 14; ly = y - 20; anchor = 'end'; }
    g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${big ? 7 : 4.5}" fill="${big ? '#5CC8FF' : '#070B24'}" stroke="#5CC8FF" stroke-width="2" style="filter:drop-shadow(0 0 6px #5CC8FF)"/>`;
    g += `<text x="${lx.toFixed(1)}" y="${(ly - 6).toFixed(1)}" text-anchor="${anchor}" fill="#A9B1DA" font-size="12" font-family="IBM Plex Sans, sans-serif">${esc(t.o_day)} ${d}</text>`;
    g += `<text x="${lx.toFixed(1)}" y="${(ly + 10).toFixed(1)}" text-anchor="${anchor}" fill="#EEF1FF" font-size="13" font-weight="600" font-family="IBM Plex Sans, sans-serif">${esc(label)}</text>`;
  }
  const [ax, ay] = pt(1), [bx, by] = pt(60);
  return `<svg viewBox="-130 -20 640 410" role="img" aria-label="${esc(t.o_label)}" xmlns="http://www.w3.org/2000/svg">
<circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="#263066" stroke-width="2"/>
<path d="M${ax.toFixed(1)} ${ay.toFixed(1)} A${R} ${R} 0 1 1 ${bx.toFixed(1)} ${by.toFixed(1)}" fill="none" stroke="#7C8CFF" stroke-width="2" stroke-dasharray="4 6"/>
<circle cx="${c}" cy="${c}" r="70" fill="#0E1540" stroke="#263066"/>
<text x="${c}" y="${c + 4}" text-anchor="middle" fill="#EEF1FF" font-size="40" font-weight="700" font-family="Avenir Next, Nunito Sans, sans-serif">90</text>
<text x="${c}" y="${c + 26}" text-anchor="middle" fill="#A9B1DA" font-size="13" font-family="IBM Plex Sans, sans-serif">${esc(t.o_days)}</text>
${g}
</svg>`;
}

const tpl = readFileSync(join(src, 'index.template.html'), 'utf8');
let html = render(tpl)
  .replace('@@HERO_SVG@@', heroSvg())
  .replace('@@ORBIT_SVG@@', orbitSvg())
  .replace('@@EVENT_START@@', EVENT_START)
  .replace('@@PROGRESS_START@@', PROGRESS_START)
  .replace('@@FORM_ENDPOINT@@', esc(FORM_ENDPOINT))
  .replace('<!-- @@NOINDEX@@ -->', prod ? '' : '<meta name="robots" content="noindex, nofollow">');

const privacy = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.pv_h)} | Space Generation</title>${prod ? '' : '<meta name="robots" content="noindex, nofollow">'}
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=Nunito+Sans:opsz,wght@6..12,700&display=swap">
<link rel="stylesheet" href="assets/css/tokens.css"><link rel="stylesheet" href="assets/css/site.css"></head>
<body><main class="container prose"><h1 style="font-size:clamp(32px,4vw,48px)">${esc(t.pv_h)}</h1>
<p class="placeholder">${esc(t.pv_body)}</p><p><a href="index.html">${esc(t.pv_back)}</a></p></main></body></html>`;

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
cpSync(join(src, 'assets'), join(dist, 'assets'), { recursive: true });
writeFileSync(join(dist, 'index.html'), html);
writeFileSync(join(dist, 'privacy.html'), privacy);
console.log(`Built dist/ (${prod ? 'production' : 'preview, noindex'}). Event date: ${EVENT_START || 'TBA'}. Form: ${FORM_ENDPOINT || 'preview mode'}.`);
