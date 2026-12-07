import type { Category, Product, SpecGroup, Seo } from '../types'
import type { FixtureKind } from '../product-art'
import { daysAgo } from './time'
import { slugify } from '@/lib/slug'

export const emptySeo = (): Seo => ({ metaTitle: '', metaDescription: '', shareImageId: null, noIndex: false })

interface CategorySeed {
  id: string
  name: string
  description: string
  imageId: string
  children: { id: string; name: string; description: string }[]
}

const CATEGORY_TREE: CategorySeed[] = [
  {
    id: 'c-panel', name: 'Panel Lights', imageId: 'm-office-open',
    description: 'Flat, glare-controlled panels for offices, classrooms and healthcare, in grid-ceiling and surface formats.',
    children: [
      { id: 'c-panel-slim', name: 'Slim Edge-lit Panels', description: '10 mm edge-lit panels for 600 × 600 grid ceilings.' },
      { id: 'c-panel-backlit', name: 'Backlit Panels', description: 'Direct-lit panels with higher efficacy and lower cost per lumen.' },
      { id: 'c-panel-surface', name: 'Surface Panels', description: 'Surface-mounted panels for gypsum and concrete ceilings.' },
    ],
  },
  {
    id: 'c-downlight', name: 'Downlights', imageId: 'm-office-corridor',
    description: 'Recessed and adjustable downlights for corridors, lobbies, hospitality and retail.',
    children: [
      { id: 'c-downlight-cob', name: 'COB Downlights', description: 'Deep-recessed COB downlights with UGR < 19 optics.' },
      { id: 'c-downlight-slim', name: 'Slim Downlights', description: 'Low-profile downlights for shallow false ceilings.' },
      { id: 'c-downlight-spot', name: 'Adjustable Spotlights', description: 'Tiltable accent lights for display and feature walls.' },
    ],
  },
  {
    id: 'c-highbay', name: 'High Bays', imageId: 'm-warehouse-aisle',
    description: 'Industrial high bays for warehouses, factories and logistics hubs with mounting heights of 6–18 m.',
    children: [
      { id: 'c-highbay-ufo', name: 'UFO High Bays', description: 'Round die-cast high bays with interchangeable optics.' },
      { id: 'c-highbay-linear', name: 'Linear High Bays', description: 'Linear high bays for narrow racking aisles.' },
    ],
  },
  {
    id: 'c-flood', name: 'Flood Lights', imageId: 'm-logistics-yard',
    description: 'Area, facade and sports floodlights engineered for outdoor duty and surge protection.',
    children: [
      { id: 'c-flood-area', name: 'Area Flood Lights', description: 'Wide-beam floods for yards, parking and perimeters.' },
      { id: 'c-flood-sports', name: 'Sports Flood Lights', description: 'Narrow-beam, high-output floods for courts and stadiums.' },
    ],
  },
  {
    id: 'c-street', name: 'Street Lights', imageId: 'm-city-dusk',
    description: 'Road and highway luminaires compliant with IS 10322, with 10 kV surge protection and smart-ready drivers.',
    children: [
      { id: 'c-street-urban', name: 'Urban Street Lights', description: 'For residential roads and city streets.' },
      { id: 'c-street-highway', name: 'Highway Lights', description: 'High-output luminaires for highways and expressways.' },
      { id: 'c-street-solar', name: 'Solar Street Lights', description: 'All-in-one solar lights for off-grid roads and campuses.' },
    ],
  },
  {
    id: 'c-strip', name: 'Strip Lights', imageId: 'm-retail-store',
    description: 'Flexible strips, neon flex and aluminium profiles for coves, signage and retail displays.',
    children: [
      { id: 'c-strip-flex', name: 'Flexible Strips', description: '12 V and 24 V strips for coves and under-cabinet runs.' },
      { id: 'c-strip-neon', name: 'Neon Flex', description: 'Dot-free neon flex for signage and facades.' },
      { id: 'c-strip-profile', name: 'Linear Profiles', description: 'Aluminium profiles with diffusers for continuous lines.' },
    ],
  },
]

export function seedCategories(): Category[] {
  const out: Category[] = []
  CATEGORY_TREE.forEach((parent, pi) => {
    out.push({
      id: parent.id, name: parent.name, slug: slugify(parent.name), parentId: null,
      description: parent.description, imageId: parent.imageId, sortOrder: pi + 1,
      seo: { ...emptySeo(), metaTitle: `${parent.name} | Lumens LED`, metaDescription: parent.description },
    })
    parent.children.forEach((child, ci) => {
      out.push({
        id: child.id, name: child.name, slug: slugify(child.name), parentId: parent.id,
        description: child.description, imageId: null, sortOrder: ci + 1, seo: emptySeo(),
      })
    })
  })
  return out
}

interface ProductSeed {
  name: string
  sku: string
  categoryId: string
  kind: FixtureKind
  watt: number
  lumens: number
  cct: string
  cri: string
  ip: string
  beam: string
  pf: string
  input: string
  dims: string
  weight: string
  body: string
  life: string
  warranty: number
  apps: string[]
  photos: string[]
  short: string
  featured?: boolean
  draft?: boolean
  extra?: { group: string; label: string; value: string; unit: string }[]
}

const KIND_DOC: Record<FixtureKind, string> = {
  panel: 'd-panel-ds', downlight: 'd-downlight-ds', highbay: 'd-highbay-ds',
  flood: 'd-flood-ds', street: 'd-street-ds', strip: 'd-strip-ds',
}

const PRODUCTS: ProductSeed[] = [
  // Panel lights
  { name: 'Slim Panel 36W', sku: 'LP-600-36W', categoryId: 'c-panel-slim', kind: 'panel', watt: 36, lumens: 3960, cct: '4000K', cri: '>80', ip: 'IP40', beam: '120°', pf: '>0.95', input: '140–270 V AC', dims: '595 × 595 × 10', weight: '2.4', body: 'Aluminium frame, PMMA light guide', life: '50,000', warranty: 3, apps: ['Offices', 'Classrooms', 'Hospitals'], photos: ['m-office-open', 'm-office-floor'], short: 'Edge-lit 600 × 600 panel with UGR < 19 micro-prismatic diffuser for screen-heavy workspaces.', featured: true },
  { name: 'Slim Panel 40W Tunable', sku: 'LP-600-40W-TW', categoryId: 'c-panel-slim', kind: 'panel', watt: 40, lumens: 4400, cct: '3000–6500K', cri: '>90', ip: 'IP40', beam: '120°', pf: '>0.95', input: '140–270 V AC', dims: '595 × 595 × 10', weight: '2.6', body: 'Aluminium frame, PMMA light guide', life: '50,000', warranty: 5, apps: ['Offices', 'Healthcare', 'Meeting rooms'], photos: ['m-office-lobby', 'm-office-team'], short: 'Tunable-white panel with DALI-2 driver for circadian lighting schemes.', extra: [{ group: 'Electrical', label: 'Dimming', value: 'DALI-2 / 0–10 V', unit: '' }] },
  { name: 'Backlit Panel 45W', sku: 'LP-BL-600-45W', categoryId: 'c-panel-backlit', kind: 'panel', watt: 45, lumens: 5400, cct: '4000K', cri: '>80', ip: 'IP40', beam: '110°', pf: '>0.95', input: '140–270 V AC', dims: '595 × 595 × 32', weight: '2.9', body: 'Powder-coated steel, opal PS diffuser', life: '50,000', warranty: 3, apps: ['Retail floors', 'Offices', 'Corridors'], photos: ['m-office-floor', 'm-office-corridor'], short: 'Direct-lit panel delivering 120 lm/W, our best value per lumen for large floor plates.' },
  { name: 'Surface Panel 24W Round', sku: 'LP-SR-300-24W', categoryId: 'c-panel-surface', kind: 'panel', watt: 24, lumens: 2400, cct: '4000K', cri: '>80', ip: 'IP44', beam: '120°', pf: '>0.9', input: '140–270 V AC', dims: 'Ø 300 × 35', weight: '0.9', body: 'Die-cast aluminium, opal PC diffuser', life: '40,000', warranty: 2, apps: ['Corridors', 'Washrooms', 'Stairwells'], photos: ['m-office-corridor'], short: 'Round surface panel for concrete ceilings, with an IP44 seal for humid areas.', draft: true },

  // Downlights
  { name: 'COB Downlight 18W', sku: 'DL-COB-18W', categoryId: 'c-downlight-cob', kind: 'downlight', watt: 18, lumens: 1620, cct: '3000K', cri: '>90', ip: 'IP20', beam: '36°', pf: '>0.9', input: '140–270 V AC', dims: 'Ø 120 × 95', weight: '0.6', body: 'Die-cast aluminium heat sink, anti-glare reflector', life: '50,000', warranty: 3, apps: ['Hotel lobbies', 'Retail', 'Restaurants'], photos: ['m-restaurant', 'm-hotel-room'], short: 'Deep-recessed COB downlight with CRI 90 for warm, accurate colour in hospitality spaces.', featured: true },
  { name: 'COB Downlight 30W', sku: 'DL-COB-30W', categoryId: 'c-downlight-cob', kind: 'downlight', watt: 30, lumens: 2850, cct: '4000K', cri: '>90', ip: 'IP20', beam: '24°', pf: '>0.95', input: '140–270 V AC', dims: 'Ø 160 × 120', weight: '1.1', body: 'Die-cast aluminium heat sink, anti-glare reflector', life: '50,000', warranty: 3, apps: ['Atriums', 'Showrooms', 'Airports'], photos: ['m-office-lobby'], short: 'High-output COB downlight for 5–8 m ceilings in atriums and showrooms.' },
  { name: 'Slim Downlight 12W', sku: 'DL-SL-12W', categoryId: 'c-downlight-slim', kind: 'downlight', watt: 12, lumens: 1200, cct: '4000K', cri: '>80', ip: 'IP44', beam: '110°', pf: '>0.9', input: '140–270 V AC', dims: 'Ø 170 × 25', weight: '0.3', body: 'Aluminium, opal PC diffuser', life: '30,000', warranty: 2, apps: ['Residential', 'Corridors', 'Washrooms'], photos: ['m-office-corridor'], short: 'Ultra-slim downlight that fits in 30 mm false ceilings, with an external constant-current driver.' },
  { name: 'Track Spot 20W', sku: 'DL-TRK-20W', categoryId: 'c-downlight-spot', kind: 'downlight', watt: 20, lumens: 1900, cct: '3000K', cri: '>95', ip: 'IP20', beam: '15° / 24° / 36°', pf: '>0.9', input: '140–270 V AC', dims: 'Ø 75 × 160', weight: '0.7', body: 'Die-cast aluminium, 3-circuit track adaptor', life: '50,000', warranty: 3, apps: ['Retail', 'Galleries', 'Showrooms'], photos: ['m-retail-store', 'm-retail-racks'], short: 'Rotating track spot with CRI 95 and interchangeable optics for merchandise that has to look right.', featured: true },

  // High bays
  { name: 'UFO High Bay 100W', sku: 'HB-UFO-100W', categoryId: 'c-highbay-ufo', kind: 'highbay', watt: 100, lumens: 15000, cct: '5700K', cri: '>70', ip: 'IP65', beam: '90°', pf: '>0.95', input: '100–300 V AC', dims: 'Ø 280 × 150', weight: '2.8', body: 'Die-cast aluminium, tempered glass', life: '60,000', warranty: 5, apps: ['Warehouses', 'Factories', 'Workshops'], photos: ['m-warehouse-floor', 'm-sparks'], short: '150 lm/W UFO high bay for 6–9 m mounting heights, with 6 kV surge protection as standard.' },
  { name: 'UFO High Bay 150W', sku: 'HB-UFO-150W', categoryId: 'c-highbay-ufo', kind: 'highbay', watt: 150, lumens: 22500, cct: '5700K', cri: '>70', ip: 'IP65', beam: '60° / 90° / 120°', pf: '>0.95', input: '100–300 V AC', dims: 'Ø 330 × 160', weight: '3.6', body: 'Die-cast aluminium, tempered glass', life: '60,000', warranty: 5, apps: ['Warehouses', 'Manufacturing', 'Cold storage'], photos: ['m-warehouse-aisle', 'm-factory-robots'], short: 'Our best-selling industrial fixture. It replaces 400 W metal halide one-for-one and cuts energy use by up to 62%.', featured: true },
  { name: 'UFO High Bay 200W Sensor', sku: 'HB-UFO-200W-MS', categoryId: 'c-highbay-ufo', kind: 'highbay', watt: 200, lumens: 30000, cct: '5000K', cri: '>80', ip: 'IP65', beam: '90°', pf: '>0.95', input: '100–300 V AC', dims: 'Ø 360 × 175', weight: '4.4', body: 'Die-cast aluminium, PC lens', life: '60,000', warranty: 5, apps: ['Logistics hubs', 'Aircraft hangars', 'Factories'], photos: ['m-warehouse-floor'], short: 'High-output bay with a built-in microwave occupancy sensor that dims to 20% when aisles are empty.', extra: [{ group: 'Electrical', label: 'Sensor', value: 'Microwave, 5.8 GHz', unit: '' }] },
  { name: 'Linear High Bay 120W', sku: 'HB-LIN-120W', categoryId: 'c-highbay-linear', kind: 'highbay', watt: 120, lumens: 18000, cct: '5000K', cri: '>80', ip: 'IP65', beam: '30° × 90°', pf: '>0.95', input: '100–300 V AC', dims: '1200 × 90 × 75', weight: '3.1', body: 'Extruded aluminium, PC lens', life: '60,000', warranty: 5, apps: ['Racking aisles', 'Cold storage', 'Distribution centres'], photos: ['m-warehouse-aisle'], short: 'Asymmetric linear optics put light on the rack faces instead of the aisle floor.' },

  // Flood lights
  { name: 'Area Flood 100W', sku: 'FL-AR-100W', categoryId: 'c-flood-area', kind: 'flood', watt: 100, lumens: 13000, cct: '5700K', cri: '>70', ip: 'IP66', beam: '120°', pf: '>0.95', input: '100–300 V AC', dims: '330 × 290 × 60', weight: '2.9', body: 'Die-cast aluminium, toughened glass', life: '50,000', warranty: 3, apps: ['Parking lots', 'Perimeters', 'Loading docks'], photos: ['m-logistics-yard'], short: 'Wide-beam area flood for yards and perimeters, with a 10 kV surge protection device.' },
  { name: 'Area Flood 200W', sku: 'FL-AR-200W', categoryId: 'c-flood-area', kind: 'flood', watt: 200, lumens: 26000, cct: '5700K', cri: '>70', ip: 'IP66', beam: '60° / 120°', pf: '>0.95', input: '100–300 V AC', dims: '420 × 360 × 70', weight: '5.2', body: 'Die-cast aluminium, toughened glass', life: '50,000', warranty: 5, apps: ['Container yards', 'Ports', 'Building facades'], photos: ['m-logistics-yard', 'm-tower'], short: 'Heavy-duty flood with stainless-steel hardware for coastal and port installations.' },
  { name: 'Sports Flood 400W', sku: 'FL-SP-400W', categoryId: 'c-flood-sports', kind: 'flood', watt: 400, lumens: 58000, cct: '5700K', cri: '>80', ip: 'IP66', beam: '15° / 25° / 40°', pf: '>0.95', input: '100–300 V AC', dims: '560 × 440 × 110', weight: '9.8', body: 'Die-cast aluminium, PC lenses', life: '80,000', warranty: 5, apps: ['Stadiums', 'Courts', 'Training grounds'], photos: ['m-highway-night'], short: 'Narrow-beam sports flood with glare shields, rated for broadcast-ready flicker below 1%.', featured: true },
  { name: 'Facade Flood 50W RGBW', sku: 'FL-FC-50W-RGBW', categoryId: 'c-flood-area', kind: 'flood', watt: 50, lumens: 4200, cct: 'RGBW', cri: '—', ip: 'IP66', beam: '10° × 60°', pf: '>0.9', input: '24 V DC', dims: '500 × 90 × 80', weight: '1.6', body: 'Extruded aluminium, PC lens', life: '50,000', warranty: 3, apps: ['Facades', 'Monuments', 'Bridges'], photos: ['m-tower', 'm-house-dusk'], short: 'DMX-controlled wall-washer for architectural facades and landmark lighting.', draft: true },

  // Street lights
  { name: 'Urban Street 60W', sku: 'SL-UR-60W', categoryId: 'c-street-urban', kind: 'street', watt: 60, lumens: 8400, cct: '4000K', cri: '>70', ip: 'IP66', beam: 'Type II', pf: '>0.95', input: '100–300 V AC', dims: '560 × 220 × 90', weight: '3.8', body: 'Die-cast aluminium, PC lens', life: '60,000', warranty: 5, apps: ['Residential roads', 'Campuses', 'Township streets'], photos: ['m-city-dusk', 'm-city-street'], short: 'IS 10322-compliant street light with Type II optics for 7–9 m poles on residential roads.' },
  { name: 'Urban Street 90W Smart', sku: 'SL-UR-90W-NEMA', categoryId: 'c-street-urban', kind: 'street', watt: 90, lumens: 12600, cct: '4000K', cri: '>70', ip: 'IP66', beam: 'Type II / III', pf: '>0.95', input: '100–300 V AC', dims: '640 × 260 × 95', weight: '4.6', body: 'Die-cast aluminium, PC lens', life: '60,000', warranty: 7, apps: ['Smart cities', 'Municipal roads', 'Industrial parks'], photos: ['m-city-street'], short: 'Smart-city ready, with a 7-pin NEMA socket for CCMS controllers and remote dimming.', featured: true, extra: [{ group: 'Electrical', label: 'Control', value: 'NEMA 7-pin, DALI', unit: '' }] },
  { name: 'Highway Light 150W', sku: 'SL-HW-150W', categoryId: 'c-street-highway', kind: 'street', watt: 150, lumens: 21000, cct: '5700K', cri: '>70', ip: 'IP66', beam: 'Type III', pf: '>0.95', input: '100–300 V AC', dims: '760 × 300 × 110', weight: '6.9', body: 'Die-cast aluminium, toughened glass', life: '80,000', warranty: 7, apps: ['Highways', 'Expressways', 'Flyovers'], photos: ['m-highway-night', 'm-power-lines'], short: 'High-mast compatible highway luminaire with a 20 kV surge protection device for lightning-prone corridors.' },
  { name: 'Solar Street 40W All-in-One', sku: 'SL-SOL-40W', categoryId: 'c-street-solar', kind: 'street', watt: 40, lumens: 6400, cct: '5700K', cri: '>70', ip: 'IP65', beam: 'Type II', pf: '—', input: 'Integrated 90 Wp panel, LiFePO₄', dims: '1100 × 400 × 60', weight: '11.5', body: 'Aluminium housing, integrated mono-PERC panel', life: '50,000', warranty: 3, apps: ['Rural roads', 'Campuses', 'Parks'], photos: ['m-solar', 'm-city-dusk'], short: 'Off-grid street light with three nights of battery autonomy and PIR-based dimming.' },

  // Strip lights
  { name: 'Flex Strip 14.4W/m 24V', sku: 'ST-FX-14W-24V', categoryId: 'c-strip-flex', kind: 'strip', watt: 14.4, lumens: 1500, cct: '3000K', cri: '>90', ip: 'IP20', beam: '120°', pf: '—', input: '24 V DC', dims: '5000 × 10 × 2 (reel)', weight: '0.2', body: 'FPC with 3M adhesive', life: '35,000', warranty: 2, apps: ['Coves', 'Kitchens', 'Shelving'], photos: ['m-cafe', 'm-hotel-room'], short: 'High-density 2835 strip with 120 LEDs/m for seamless cove lines without hot spots.' },
  { name: 'COB Strip 10W/m Dot-free', sku: 'ST-COB-10W', categoryId: 'c-strip-flex', kind: 'strip', watt: 10, lumens: 1050, cct: '4000K', cri: '>90', ip: 'IP20', beam: '180°', pf: '—', input: '24 V DC', dims: '5000 × 8 × 2 (reel)', weight: '0.15', body: 'FPC with 3M adhesive', life: '35,000', warranty: 2, apps: ['Display cases', 'Joinery', 'Mirrors'], photos: ['m-retail-racks'], short: 'Continuous dot-free COB strip for shallow profiles and glossy surfaces.' },
  { name: 'Neon Flex 8W/m', sku: 'ST-NF-8W', categoryId: 'c-strip-neon', kind: 'strip', watt: 8, lumens: 480, cct: '2700K', cri: '>80', ip: 'IP67', beam: '120°', pf: '—', input: '24 V DC', dims: '5000 × 16 × 8 (reel)', weight: '0.9', body: 'Silicone extrusion', life: '30,000', warranty: 2, apps: ['Signage', 'Facades', 'Landscape'], photos: ['m-cafe', 'm-bulbs'], short: 'UV-stable silicone neon flex that bends to a 50 mm radius for signage and outlines.' },
  { name: 'Recessed Profile 20W/m', sku: 'ST-PR-RC-20W', categoryId: 'c-strip-profile', kind: 'strip', watt: 20, lumens: 2000, cct: '4000K', cri: '>90', ip: 'IP40', beam: '110°', pf: '>0.9', input: '140–270 V AC (with driver)', dims: '2000 × 35 × 30', weight: '1.4', body: 'Anodised aluminium, opal PC diffuser', life: '50,000', warranty: 3, apps: ['Offices', 'Retail', 'Lobbies'], photos: ['m-office-ceiling', 'm-office-studio'], short: 'Plaster-in aluminium profile that joins into continuous lines of light with no visible gaps.' },
]

function buildSpecs(p: ProductSeed): SpecGroup[] {
  const groups: SpecGroup[] = [
    {
      id: `${p.sku}-g-e`, name: 'Electrical', rows: [
        { id: `${p.sku}-e1`, label: 'Power', value: String(p.watt), unit: p.kind === 'strip' ? 'W/m' : 'W' },
        { id: `${p.sku}-e2`, label: 'Input voltage', value: p.input, unit: '' },
        { id: `${p.sku}-e3`, label: 'Power factor', value: p.pf, unit: '' },
      ],
    },
    {
      id: `${p.sku}-g-o`, name: 'Optical', rows: [
        { id: `${p.sku}-o1`, label: 'Luminous flux', value: p.lumens.toLocaleString('en-IN'), unit: p.kind === 'strip' ? 'lm/m' : 'lm' },
        { id: `${p.sku}-o2`, label: 'Efficacy', value: String(Math.round(p.lumens / p.watt)), unit: 'lm/W' },
        { id: `${p.sku}-o3`, label: 'Colour temperature', value: p.cct, unit: '' },
        { id: `${p.sku}-o4`, label: 'Colour rendering (CRI)', value: p.cri, unit: 'Ra' },
        { id: `${p.sku}-o5`, label: 'Beam angle', value: p.beam, unit: '' },
      ],
    },
    {
      id: `${p.sku}-g-p`, name: 'Physical', rows: [
        { id: `${p.sku}-p1`, label: 'Dimensions', value: p.dims, unit: 'mm' },
        { id: `${p.sku}-p2`, label: 'Weight', value: p.weight, unit: 'kg' },
        { id: `${p.sku}-p3`, label: 'Ingress protection', value: p.ip, unit: '' },
        { id: `${p.sku}-p4`, label: 'Body', value: p.body, unit: '' },
        { id: `${p.sku}-p5`, label: 'Rated life (L70)', value: p.life, unit: 'h' },
        { id: `${p.sku}-p6`, label: 'Warranty', value: String(p.warranty), unit: 'years' },
      ],
    },
  ]
  p.extra?.forEach((x, i) => {
    groups.find((g) => g.name === x.group)?.rows.push({ id: `${p.sku}-x${i}`, label: x.label, value: x.value, unit: x.unit })
  })
  return groups
}

function describe(p: ProductSeed): string {
  return `<p>${p.short}</p>
<h3>Why specifiers choose it</h3>
<ul>
<li><strong>${Math.round(p.lumens / p.watt)} lm/W efficacy</strong> lowers connected load and payback time against conventional fittings.</li>
<li><strong>${p.ip} rated</strong> ${p.body.toLowerCase()} construction, assembled and burn-in tested for 8 hours at our Chakan plant.</li>
<li><strong>${p.warranty}-year warranty</strong> backed by LM-80 LED data and TM-21 lifetime projections.</li>
</ul>
<h3>Typical applications</h3>
<p>${p.apps.join(', ')}. Photometric (IES/LDT) files are available on request for DIALux and Relux layouts.</p>`
}

export function seedProducts(): Product[] {
  const bySku = new Map<string, string>()
  const products: Product[] = PRODUCTS.map((p, i) => {
    const id = `p-${slugify(p.sku)}`
    bySku.set(p.sku, id)
    const artBase = ['panel', 'downlight', 'strip'].includes(p.kind) ? 0 : i % 2 ? 2 : 0
    return {
      id,
      name: p.name,
      slug: slugify(p.name),
      sku: p.sku,
      categoryId: p.categoryId,
      shortDescription: p.short,
      description: describe(p),
      images: [
        { mediaId: `a-${p.kind}-${artBase}`, alt: `${p.name} LED ${p.kind === 'highbay' ? 'high bay' : p.kind} fixture` },
        ...p.photos.map((m) => ({ mediaId: m, alt: `${p.name} installed in ${p.apps[0].toLowerCase()}` })),
      ],
      specGroups: buildSpecs(p),
      documents: [
        { id: `${id}-doc1`, mediaId: KIND_DOC[p.kind], type: 'Datasheet', title: `${p.name} datasheet` },
        { id: `${id}-doc2`, mediaId: 'd-catalogue', type: 'Brochure', title: 'Product catalogue 2026' },
        ...(p.kind === 'highbay' ? [{ id: `${id}-doc3`, mediaId: 'd-install-highbay', type: 'Installation guide' as const, title: 'High bay installation guide' }] : []),
      ],
      applications: p.apps,
      relatedIds: [],
      seo: { metaTitle: `${p.name} (${p.sku}) | Lumens LED`, metaDescription: p.short.slice(0, 155), shareImageId: null, noIndex: false },
      status: p.draft ? 'draft' : 'published',
      featured: !!p.featured,
      sortOrder: i + 1,
      wattage: p.watt,
      lumens: p.lumens,
      cct: p.cct,
      createdAt: daysAgo(200 - i * 5),
      updatedAt: daysAgo(Math.max(1, 40 - i * 1.5)),
    }
  })
  // Related products: siblings in the same top-level family
  const familyOf = (catId: string) => catId.split('-').slice(0, 2).join('-')
  products.forEach((p) => {
    p.relatedIds = products
      .filter((o) => o.id !== p.id && familyOf(o.categoryId) === familyOf(p.categoryId) && o.status === 'published')
      .slice(0, 3)
      .map((o) => o.id)
  })
  return products
}
