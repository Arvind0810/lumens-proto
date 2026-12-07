/**
 * Studio-style product renders drawn as SVG so every catalogue image is consistent,
 * loads offline and never shows a mismatched stock photo. One drawing per fixture family.
 */
export type FixtureKind = 'panel' | 'downlight' | 'highbay' | 'flood' | 'street' | 'strip'

const BACKDROPS = [
  ['#2a2b2f', '#111214'],
  ['#f5f5f3', '#e2e2df'],
  ['#1f2328', '#0d1013'],
] as const

function frame(body: string, variant: number): string {
  const [from, to] = BACKDROPS[variant % BACKDROPS.length]
  const dark = variant % BACKDROPS.length !== 1
  const floor = dark ? 'rgba(255,246,214,0.07)' : 'rgba(26,20,16,0.08)'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
<defs>
<radialGradient id="bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></radialGradient>
<radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFFDF2" stop-opacity="0.95"/><stop offset="0.4" stop-color="#FFF6C2" stop-opacity="0.38"/><stop offset="0.7" stop-color="#FFE94A" stop-opacity="0.08"/><stop offset="1" stop-color="#F5E600" stop-opacity="0"/></radialGradient>
<linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55575c"/><stop offset="1" stop-color="#25272b"/></linearGradient>
<linearGradient id="silver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f4f2"/><stop offset="1" stop-color="#c8c8c5"/></linearGradient>
<linearGradient id="lens" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFF8D2"/></linearGradient>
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
<polygon points="170,300 400,400 400,414 170,314" fill="#b6b6b3"/>
<polygon points="630,300 400,400 400,414 630,314" fill="#d8d8d5"/>`,
  downlight: `
<ellipse cx="400" cy="320" rx="300" ry="220" fill="url(#glow)"/>
<ellipse cx="400" cy="300" rx="190" ry="70" fill="url(#silver)"/>
<ellipse cx="400" cy="300" rx="160" ry="56" fill="url(#lens)"/>
<path d="M210 300 Q210 360 400 372 Q590 360 590 300" fill="#cdcdca"/>
<rect x="300" y="210" width="200" height="40" rx="8" fill="url(#metal)"/>
<rect x="320" y="190" width="160" height="26" rx="6" fill="#33353a"/>`,
  highbay: `
<ellipse cx="400" cy="380" rx="300" ry="190" fill="url(#glow)"/>
<rect x="390" y="90" width="20" height="70" fill="#33353a"/>
<rect x="330" y="150" width="140" height="60" rx="10" fill="url(#metal)"/>
${Array.from({ length: 9 }, (_, i) => `<rect x="${236 + i * 38}" y="210" width="18" height="70" rx="4" fill="#45474c"/>`).join('')}
<ellipse cx="400" cy="285" rx="180" ry="34" fill="#2a2c30"/>
<ellipse cx="400" cy="300" rx="160" ry="30" fill="url(#lens)"/>`,
  flood: `
<ellipse cx="420" cy="300" rx="320" ry="220" fill="url(#glow)"/>
<path d="M300 430 L300 470 L500 470 L500 430" stroke="#33353a" stroke-width="16" fill="none"/>
<rect x="220" y="170" width="360" height="250" rx="20" fill="url(#metal)"/>
${Array.from({ length: 8 }, (_, i) => `<rect x="${240 + i * 42}" y="150" width="14" height="30" rx="4" fill="#45474c"/>`).join('')}
<rect x="245" y="195" width="310" height="200" rx="10" fill="url(#lens)"/>
${Array.from({ length: 12 }, (_, i) => `<circle cx="${290 + (i % 4) * 74}" cy="${235 + Math.floor(i / 4) * 60}" r="16" fill="#fff" opacity="0.85"/>`).join('')}`,
  street: `
<ellipse cx="470" cy="330" rx="260" ry="200" fill="url(#glow)"/>
<rect x="160" y="120" width="18" height="400" fill="#33353a"/>
<path d="M169 140 Q240 120 300 150" stroke="#33353a" stroke-width="14" fill="none"/>
<path d="M290 140 L640 170 Q660 200 630 230 L300 220 Z" fill="url(#metal)"/>
<path d="M330 220 L610 228 Q600 250 570 256 L350 248 Z" fill="url(#lens)"/>`,
  strip: `
<ellipse cx="400" cy="300" rx="320" ry="200" fill="url(#glow)"/>
<circle cx="400" cy="300" r="150" fill="none" stroke="#e7e7e4" stroke-width="34"/>
<circle cx="400" cy="300" r="150" fill="none" stroke="#FFF4A3" stroke-width="10" stroke-dasharray="6 14"/>
<circle cx="400" cy="300" r="60" fill="url(#metal)"/>
<path d="M540 360 Q640 420 700 400" stroke="#e7e7e4" stroke-width="34" fill="none"/>
<path d="M540 360 Q640 420 700 400" stroke="#FFF4A3" stroke-width="10" stroke-dasharray="6 14" fill="none"/>`,
}

export function productArt(kind: FixtureKind, variant = 0): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(frame(BODIES[kind], variant))}`
}
