// Procedural space illustrations (inline SVG). No photos, no third-party assets.
// Planets use feTurbulence for cloud/surface texture, clipped to a sphere, with a
// terminator shadow and an atmosphere glow. Deterministic: same output every build.

export function rng(seed) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32); }

// A planet as an SVG fragment. kind: 'earth' | 'moon'. Light comes from top-left.
export function planet({ id, cx, cy, r, kind = 'earth', seed = 7, freq = 1, atmosphere = true, night = 0, clouds = 0.5 }) {
  const f = (v) => (v / Math.max(r, 1) * 400 * freq).toFixed(5);
  if (kind === 'moon') {
    return `<defs>
<radialGradient id="${id}-b" cx="32%" cy="30%" r="75%"><stop offset="0" stop-color="#E4E7EF"/><stop offset=".45" stop-color="#9DA2B3"/><stop offset=".8" stop-color="#3A3F52"/><stop offset="1" stop-color="#11142A"/></radialGradient>
<radialGradient id="${id}-s" cx="22%" cy="22%" r="95%"><stop offset=".3" stop-color="#05091B" stop-opacity="0"/><stop offset=".6" stop-color="#05091B" stop-opacity=".75"/><stop offset=".8" stop-color="#05091B" stop-opacity="1"/></radialGradient>
<filter id="${id}-t" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f(0.018)}" numOctaves="5" seed="${seed}"/><feColorMatrix values="0 0 0 0 .05  0 0 0 0 .06  0 0 0 0 .1  0 0 0 -2.2 1.35"/></filter>
<filter id="${id}-c" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency="${f(0.03)}" numOctaves="2" seed="${seed + 3}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -3 1.1"/></filter>
<clipPath id="${id}-k"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>
</defs>
<g clip-path="url(#${id}-k)">
<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}-b)"/>
<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" filter="url(#${id}-t)" opacity=".55"/>
<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" filter="url(#${id}-c)" opacity=".08"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}-s)"/>
</g>`;
  }
  return `<defs>
<radialGradient id="${id}-o" cx="30%" cy="28%" r="80%"><stop offset="0" stop-color="#3F7FD0"/><stop offset=".35" stop-color="#1F4E96"/><stop offset=".7" stop-color="#173A7B"/><stop offset="1" stop-color="#0B1640"/></radialGradient>
<radialGradient id="${id}-s" cx="24%" cy="20%" r="95%"><stop offset=".22" stop-color="#05091B" stop-opacity="0"/><stop offset=".5" stop-color="#05091B" stop-opacity=".72"/><stop offset=".7" stop-color="#05091B" stop-opacity="1"/></radialGradient>
<radialGradient id="${id}-n" cx="50%" cy="50%" r="50%"><stop offset=".86" stop-color="#05091B" stop-opacity="${night}"/><stop offset=".985" stop-color="#05091B" stop-opacity="${(night * 0.35).toFixed(2)}"/><stop offset="1" stop-color="#05091B" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}-a" cx="50%" cy="50%" r="50%"><stop offset="${(r / (r * 1.12)).toFixed(3)}" stop-color="#36B9F5" stop-opacity=".0"/><stop offset="${(r / (r * 1.12) + 0.012).toFixed(3)}" stop-color="#7FD0FF" stop-opacity=".55"/><stop offset="${(r / (r * 1.12) + 0.04).toFixed(3)}" stop-color="#36B9F5" stop-opacity=".16"/><stop offset="1" stop-color="#36B9F5" stop-opacity="0"/></radialGradient>
<filter id="${id}-l" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f(0.006)}" numOctaves="4" seed="${seed}"/><feColorMatrix values="0 0 0 0 .16  0 0 0 0 .33  0 0 0 0 .42  0 0 0 4.2 -2.3"/></filter>
<filter id="${id}-c" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f(0.011)} ${f(0.02)}" numOctaves="5" seed="${seed + 11}"/><feGaussianBlur stdDeviation="${Math.max(.4, r / 400).toFixed(2)}"/><feColorMatrix values="0 0 0 0 .94  0 0 0 0 .96  0 0 0 0 1  0 0 0 ${(3 + clouds * 2).toFixed(2)} ${(-1.2 - (1 - clouds) * 1.6).toFixed(2)}"/></filter>
<filter id="${id}-g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${Math.max(2, r / 90).toFixed(1)}"/></filter>
<clipPath id="${id}-k"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>
</defs>
${atmosphere ? `<circle cx="${cx}" cy="${cy}" r="${(r * 1.12).toFixed(1)}" fill="url(#${id}-a)"/>` : ''}
<g clip-path="url(#${id}-k)">
<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}-o)"/>
<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" filter="url(#${id}-l)" opacity=".7"/>
<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" filter="url(#${id}-c)" opacity=".8"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}-s)"/>
${night ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}-n)"/>` : ''}
</g>
${atmosphere ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#A6DFFF" stroke-opacity=".85" stroke-width="${Math.max(1.2, r / 260).toFixed(1)}" filter="url(#${id}-g)"/>` : ''}`;
}

export function stars(n, w, h, seed, { min = 0.4, max = 1.3 } = {}) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    s += `<circle cx="${(r() * w).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${(min + r() * (max - min)).toFixed(2)}" fill="#F0F4FF" opacity="${(0.25 + r() * 0.65).toFixed(2)}"/>`;
  }
  return s;
}

// Four-point lens flare / sparkle.
export function sparkle(x, y, s = 14, o = 0.9) {
  return `<g transform="translate(${x} ${y})" opacity="${o}"><path d="M0 ${-s}L${s * .09} ${-s * .09}L${s} 0L${s * .09} ${s * .09}L0 ${s}L${-s * .09} ${s * .09}L${-s} 0L${-s * .09} ${-s * .09}Z" fill="#F0F4FF"/><circle r="${s * .22}" fill="#A6DFFF" opacity=".6"/></g>`;
}

// Simple satellite silhouette.
export function satellite(x, y, scale = 1, rot = -18) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
<rect x="-46" y="-9" width="34" height="18" fill="#173A7B" stroke="#A6DFFF" stroke-opacity=".7" stroke-width=".8"/>
<path d="M-46 -3H-12M-46 3H-12M-35 -9V9M-24 -9V9" stroke="#A6DFFF" stroke-opacity=".35" stroke-width=".6"/>
<rect x="12" y="-9" width="34" height="18" fill="#173A7B" stroke="#A6DFFF" stroke-opacity=".7" stroke-width=".8"/>
<path d="M12 -3H46M12 3H46M23 -9V9M34 -9V9" stroke="#A6DFFF" stroke-opacity=".35" stroke-width=".6"/>
<rect x="-12" y="-1.5" width="24" height="3" fill="#93A0C4"/>
<rect x="-8" y="-11" width="16" height="22" rx="2" fill="#C3CDE8"/>
<rect x="-8" y="-11" width="16" height="22" rx="2" fill="url(#satShade)"/>
<circle cx="0" cy="-15" r="3" fill="none" stroke="#C3CDE8" stroke-width="1.2"/>
</g>`;
}
