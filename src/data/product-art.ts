/**
 * Studio-style product renders drawn as SVG so every catalogue image is consistent,
 * loads offline and never shows a mismatched stock photo. One drawing per fixture family.
 */
export type FixtureKind = 'panel' | 'downlight' | 'highbay' | 'flood' | 'street' | 'strip'

const BACKDROPS = [
  ['#2a211a', '#120d0a'],
  ['#f4efe8', '#e3dbd0'],
  ['#1f2328', '#0d1013'],
] as const

function frame(body: string, variant: number): string {
  const [from, to] = BACKDROPS[variant % BACKDROPS.length]
  const dark = variant % BACKDROPS.length !== 1
  const floor = dark ? 'rgba(245,166,35,0.10)' : 'rgba(26,20,16,0.08)'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
<defs>
<radialGradient id="bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></radialGradient>
<radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFD68A" stop-opacity="0.9"/><stop offset="0.45" stop-color="#F5A623" stop-opacity="0.35"/><stop offset="1" stop-color="#F5A623" stop-opacity="0"/></radialGradient>
<linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b524b"/><stop offset="1" stop-color="#2b2521"/></linearGradient>
<linearGradient id="silver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f1ee"/><stop offset="1" stop-color="#c9c3bb"/></linearGradient>
<linearGradient id="lens" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8E7"/><stop offset="1" stop-color="#FFE2A8"/></linearGradient>
</defs>
<rect width="800" height="600" fill="url(#bg)"/>
<ellipse cx="400" cy="520" rx="260" ry="26" fill="${floor}"/>
${body}
</svg>`
}

const BODIES: Record<FixtureKind, string> = {
  panel: `
<ellipse cx="400" cy="330" rx="330" ry="210" fill="url(#glow)"/>
<polygon points="170,300 400,200 630,300 400,400" fill="url(#silver)"/>
<polygon points="190,300 400,210 610,300 400,390" fill="url(#lens)"/>
<polygon points="170,300 400,400 400,414 170,314" fill="#b9b1a7"/>
<polygon points="630,300 400,400 400,414 630,314" fill="#d9d3cb"/>`,
  downlight: `
<ellipse cx="400" cy="320" rx="300" ry="220" fill="url(#glow)"/>
<ellipse cx="400" cy="300" rx="190" ry="70" fill="url(#silver)"/>
<ellipse cx="400" cy="300" rx="160" ry="56" fill="url(#lens)"/>
<path d="M210 300 Q210 360 400 372 Q590 360 590 300" fill="#cfc8bf"/>
<rect x="300" y="210" width="200" height="40" rx="8" fill="url(#metal)"/>
<rect x="320" y="190" width="160" height="26" rx="6" fill="#3a332e"/>`,
  highbay: `
<ellipse cx="400" cy="380" rx="300" ry="190" fill="url(#glow)"/>
<rect x="390" y="90" width="20" height="70" fill="#3a332e"/>
<rect x="330" y="150" width="140" height="60" rx="10" fill="url(#metal)"/>
${Array.from({ length: 9 }, (_, i) => `<rect x="${236 + i * 38}" y="210" width="18" height="70" rx="4" fill="#4a423c"/>`).join('')}
<ellipse cx="400" cy="285" rx="180" ry="34" fill="#2e2824"/>
<ellipse cx="400" cy="300" rx="160" ry="30" fill="url(#lens)"/>`,
  flood: `
<ellipse cx="420" cy="300" rx="320" ry="220" fill="url(#glow)"/>
<path d="M300 430 L300 470 L500 470 L500 430" stroke="#3a332e" stroke-width="16" fill="none"/>
<rect x="220" y="170" width="360" height="250" rx="20" fill="url(#metal)"/>
${Array.from({ length: 8 }, (_, i) => `<rect x="${240 + i * 42}" y="150" width="14" height="30" rx="4" fill="#4a423c"/>`).join('')}
<rect x="245" y="195" width="310" height="200" rx="10" fill="url(#lens)"/>
${Array.from({ length: 12 }, (_, i) => `<circle cx="${290 + (i % 4) * 74}" cy="${235 + Math.floor(i / 4) * 60}" r="16" fill="#fff" opacity="0.85"/>`).join('')}`,
  street: `
<ellipse cx="470" cy="330" rx="260" ry="200" fill="url(#glow)"/>
<rect x="160" y="120" width="18" height="400" fill="#3a332e"/>
<path d="M169 140 Q240 120 300 150" stroke="#3a332e" stroke-width="14" fill="none"/>
<path d="M290 140 L640 170 Q660 200 630 230 L300 220 Z" fill="url(#metal)"/>
<path d="M330 220 L610 228 Q600 250 570 256 L350 248 Z" fill="url(#lens)"/>`,
  strip: `
<ellipse cx="400" cy="300" rx="320" ry="200" fill="url(#glow)"/>
<circle cx="400" cy="300" r="150" fill="none" stroke="#e9e2d8" stroke-width="34"/>
<circle cx="400" cy="300" r="150" fill="none" stroke="#FFE2A8" stroke-width="10" stroke-dasharray="6 14"/>
<circle cx="400" cy="300" r="60" fill="url(#metal)"/>
<path d="M540 360 Q640 420 700 400" stroke="#e9e2d8" stroke-width="34" fill="none"/>
<path d="M540 360 Q640 420 700 400" stroke="#FFD68A" stroke-width="10" stroke-dasharray="6 14" fill="none"/>`,
}

export function productArt(kind: FixtureKind, variant = 0): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(frame(BODIES[kind], variant))}`
}
