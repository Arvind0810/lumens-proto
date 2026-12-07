import type { Category, Product, ProductDocument, Seo, SpecGroup } from '../types'
import { slugify } from '@/lib/slug'
import { packshotId } from './media'
import { daysAgo } from './time'

export const emptySeo = (): Seo => ({ metaTitle: '', metaDescription: '', shareImageId: null, noIndex: false })

/* ------------------------------------------------------------- categories */

interface CategorySeed {
  id: string
  name: string
  description: string
  imageId: string
  children: { id: string; name: string; description: string }[]
}

/** Product families and copy from lumensled.co.in (Indoor, Outdoor, Industrial, Facade, Pharmacy). */
const CATEGORY_TREE: CategorySeed[] = [
  {
    id: 'c-indoor', name: 'Indoor Lights', imageId: 'ls-cat-indoor',
    description: 'Indoor lighting is a key part of interior design. Balanced, focused lighting, with the right intensity and colour temperature, creates a pleasant space to work and live in.',
    children: [
      { id: 'c-indoor-panels', name: 'Panels & Troffers', description: '2×2, 1×4 and edge-lit panels for grid and gypsum ceilings.' },
      { id: 'c-indoor-linear', name: 'Linear Lights', description: 'Suspended, surface and recessed linear profiles, optics, honeycomb and grille.' },
      { id: 'c-indoor-down', name: 'Downlights & Spots', description: 'Downlights, cylinders, spot and track lights for lobbies, retail and hospitality.' },
      { id: 'c-indoor-decor', name: 'Architectural & Decorative', description: 'Geometric moon lights, drum lights and architectural shapes.' },
    ],
  },
  {
    id: 'c-outdoor', name: 'Outdoor Lights', imageId: 'ls-cat-outdoor',
    description: 'Outdoor lighting for safety and commerce: durable, weatherproof luminaires with high-quality materials and workmanship, designed for safe handling and easy fitting.',
    children: [
      { id: 'c-outdoor-street', name: 'Street & Flood Lights', description: 'Street lights and floodlights for roads, campuses and yards.' },
      { id: 'c-outdoor-area', name: 'Landscape & Utility', description: 'Bulkheads, IP65 battens, foot lamps and bollards.' },
    ],
  },
  {
    id: 'c-industrial', name: 'Industrial Lights', imageId: 'ls-cat-industrial',
    description: 'Industrial lighting improves working conditions, safety and morale. Lumens industrial luminaires suit everything from shop floors to hazardous areas.',
    children: [
      { id: 'c-industrial-highbay', name: 'High Bays', description: 'Round and linear high bays for warehouses and factories.' },
      { id: 'c-industrial-batten', name: 'Battens & Well Glass', description: 'Industrial battens and well-glass luminaires for plant areas.' },
    ],
  },
  {
    id: 'c-facade', name: 'Facade Lights', imageId: 'ls-cat-facade',
    description: 'Facade lighting creates a strong first impression, accentuating architectural details and presenting the whole building in an attractive way.',
    children: [
      { id: 'c-facade-flood', name: 'Facade Flood Lights', description: 'RGB and white flood lights for facades and landmarks.' },
      { id: 'c-facade-washer', name: 'Wall Washers', description: 'Linear wall washers for continuous grazing and washing.' },
    ],
  },
  {
    id: 'c-cleanroom', name: 'Pharmacy & Clean Room', imageId: 'ls-cat-pharmacy',
    description: 'Clean-room and pharmacy lighting that guides customers, highlights products and meets the hygiene needs of pharmaceutical and healthcare spaces.',
    children: [
      { id: 'c-cleanroom-lum', name: 'Clean Room Luminaires', description: 'Top-open and bottom-open clean-room fixtures in 1×1, 1×2, 1×4 and 2×2 sizes.' },
    ],
  },
]

export function seedCategories(): Category[] {
  const out: Category[] = []
  CATEGORY_TREE.forEach((parent, pi) => {
    out.push({
      id: parent.id, name: parent.name, slug: slugify(parent.name), parentId: null,
      description: parent.description, imageId: parent.imageId, sortOrder: pi + 1,
      seo: { ...emptySeo(), metaTitle: `${parent.name} | Lumens LED`, metaDescription: parent.description.slice(0, 155) },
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

/* ---------------------------------------------------------------- families */

/**
 * The live site lists products without specifications, so every figure below is an
 * indicative value for the product type, to be confirmed against Lumens datasheets.
 */
type Family = 'panel' | 'linear' | 'downlight' | 'spot' | 'decor' | 'batten' | 'highbay' | 'flood' | 'street' | 'utility' | 'facade' | 'cleanroom' | 'strip'

interface FamilySpec {
  efficacy: number
  cri: string
  ip: string
  beam: string
  input: string
  pf: string
  body: string
  life: string
  warranty: number
  apps: string[]
  doc: string
  photo: string
}

const AC = '140–270 V AC'
const AC_WIDE = '90–300 V AC'

const FAMILY: Record<Family, FamilySpec> = {
  panel: { efficacy: 110, cri: '>80', ip: 'IP20', beam: '120°', input: AC, pf: '>0.95', body: 'Powder-coated CRCA steel / aluminium, PMMA or PS diffuser', life: '50,000', warranty: 2, apps: ['Offices', 'Classrooms', 'Hospitals'], doc: 'd-panel-ds', photo: 'm-office-open' },
  linear: { efficacy: 105, cri: '>80', ip: 'IP20', beam: '110°', input: AC, pf: '>0.95', body: 'Extruded aluminium profile, opal PC diffuser', life: '50,000', warranty: 2, apps: ['Offices', 'Retail', 'Lobbies'], doc: 'd-panel-ds', photo: 'm-office-ceiling' },
  downlight: { efficacy: 95, cri: '>80', ip: 'IP20', beam: '100°', input: AC, pf: '>0.9', body: 'Die-cast aluminium, PC diffuser', life: '30,000', warranty: 2, apps: ['Corridors', 'Lobbies', 'Hospitality'], doc: 'd-downlight-ds', photo: 'm-office-corridor' },
  spot: { efficacy: 90, cri: '>90', ip: 'IP20', beam: '24° / 36°', input: AC, pf: '>0.9', body: 'Die-cast aluminium, COB with reflector', life: '40,000', warranty: 2, apps: ['Retail', 'Showrooms', 'Galleries'], doc: 'd-downlight-ds', photo: 'm-retail-store' },
  decor: { efficacy: 95, cri: '>80', ip: 'IP20', beam: '120°', input: AC, pf: '>0.9', body: 'Aluminium frame, opal PC diffuser', life: '40,000', warranty: 2, apps: ['Lobbies', 'Cafeterias', 'Breakout areas'], doc: 'd-panel-ds', photo: 'm-office-lobby' },
  batten: { efficacy: 110, cri: '>80', ip: 'IP20', beam: '160°', input: AC, pf: '>0.95', body: 'PC housing, opal diffuser', life: '30,000', warranty: 2, apps: ['Corridors', 'Back-of-house', 'Parking'], doc: 'd-panel-ds', photo: 'm-office-corridor' },
  highbay: { efficacy: 140, cri: '>70', ip: 'IP65', beam: '60° / 90° / 120°', input: AC_WIDE, pf: '>0.95', body: 'Die-cast aluminium heat sink, tempered glass / PC lens', life: '50,000', warranty: 3, apps: ['Warehouses', 'Factories', 'Workshops'], doc: 'd-highbay-ds', photo: 'm-warehouse-floor' },
  flood: { efficacy: 120, cri: '>70', ip: 'IP66', beam: '60° / 120°', input: AC_WIDE, pf: '>0.95', body: 'Die-cast aluminium, toughened glass', life: '50,000', warranty: 3, apps: ['Yards', 'Parking', 'Perimeters'], doc: 'd-flood-ds', photo: 'm-logistics-yard' },
  street: { efficacy: 130, cri: '>70', ip: 'IP66', beam: 'Type II', input: AC_WIDE, pf: '>0.95', body: 'Die-cast aluminium, PC lens', life: '50,000', warranty: 3, apps: ['Roads', 'Campuses', 'Townships'], doc: 'd-street-ds', photo: 'm-city-dusk' },
  utility: { efficacy: 90, cri: '>70', ip: 'IP65', beam: '120°', input: AC, pf: '>0.9', body: 'Die-cast aluminium / PC, UV-stabilised diffuser', life: '30,000', warranty: 2, apps: ['Landscapes', 'Walkways', 'Utility areas'], doc: 'd-flood-ds', photo: 'm-house-dusk' },
  facade: { efficacy: 80, cri: '—', ip: 'IP66', beam: '15° / 30° / 60°', input: '24 V DC / DMX512', pf: '>0.9', body: 'Die-cast aluminium, toughened glass', life: '50,000', warranty: 2, apps: ['Facades', 'Monuments', 'Hotels'], doc: 'd-flood-ds', photo: 'm-tower' },
  cleanroom: { efficacy: 105, cri: '>80', ip: 'IP54 (room side)', beam: '110°', input: AC, pf: '>0.95', body: 'Powder-coated CRCA / SS, gasketed PC diffuser', life: '50,000', warranty: 2, apps: ['Pharma clean rooms', 'Hospitals', 'Laboratories'], doc: 'd-panel-ds', photo: 'm-lab-engineer' },
  strip: { efficacy: 95, cri: '>80', ip: 'IP20 / IP65', beam: '120°', input: '12 V / 24 V DC', pf: '—', body: 'Flexible PCB, silicone coating on IP65 version', life: '30,000', warranty: 1, apps: ['Coves', 'Displays', 'Signage'], doc: 'd-strip-ds', photo: 'm-cafe' },
}

/* ---------------------------------------------------------------- products */

interface ProductSeed {
  name: string
  sku: string
  categoryId: string
  family: Family
  /** packshot file in /public/live/products */
  file: string
  watt: number
  cct?: string
  dims: string
  short: string
  featured?: boolean
  draft?: boolean
}

/** Every product on lumensled.co.in, in the order the live site lists them. */
const PRODUCTS: ProductSeed[] = [
  // Indoor: panels & troffers
  { name: '2×2 Troffer', sku: 'LP-TR-22-36W', categoryId: 'c-indoor-panels', family: 'panel', file: 'troffer2x2.png', watt: 36, dims: '595 × 595 × 80 mm', short: 'Recessed 2×2 troffer with a low-glare diffuser for grid ceilings in offices and institutions.' },
  { name: '2×2 Decorative Troffer', sku: 'LP-DT-22-36W', categoryId: 'c-indoor-panels', family: 'panel', file: 'dtroffer.png', watt: 36, dims: '595 × 595 × 80 mm', short: 'Troffer with a decorative circular diffuser that softens the look of large open-plan ceilings.' },
  { name: '2×2 Edge Lit Panel', sku: 'LP-EL-22-36W', categoryId: 'c-indoor-panels', family: 'panel', file: 'edge-lit.png', watt: 36, dims: '595 × 595 × 12 mm', short: 'Slim edge-lit panel with even, glare-controlled light for screen-heavy workspaces.', featured: true },
  { name: '2×2 Drop-down Light', sku: 'LP-DD-22-40W', categoryId: 'c-indoor-panels', family: 'panel', file: 'dropdown-light.png', watt: 40, dims: '595 × 595 × 70 mm', short: 'Drop-down diffuser panel that spreads light wider for meeting rooms and lobbies.' },
  { name: '1×4 Troffer', sku: 'LP-TR-14-36W', categoryId: 'c-indoor-panels', family: 'panel', file: 'troffer1x4.png', watt: 36, dims: '1195 × 295 × 80 mm', short: 'Long-format 1×4 troffer for corridors, classrooms and linear ceiling layouts.' },
  { name: 'Techzone Panel', sku: 'LP-TZ-14-36W', categoryId: 'c-indoor-panels', family: 'panel', file: 'techzone-product.png', watt: 36, dims: '1195 × 295 × 60 mm', short: 'Techzone ceiling luminaire for metal-tile ceilings in technology parks and data floors.' },
  // Indoor: linear
  { name: 'Linear Light', sku: 'LN-LL-40W', categoryId: 'c-indoor-linear', family: 'linear', file: 'linear-lights.png', watt: 40, dims: '1200 × 75 × 70 mm', short: 'Surface or suspended linear luminaire that joins into continuous lines of light.', featured: true },
  { name: 'Linear Edge Light', sku: 'LN-LE-36W', categoryId: 'c-indoor-linear', family: 'linear', file: 'linear-edge-lights.jpg', watt: 36, dims: '1200 × 100 × 12 mm', short: 'Ultra-slim edge-lit linear panel for clean, minimal ceilings.' },
  { name: 'Linear Optics', sku: 'LN-LO-30W', categoryId: 'c-indoor-linear', family: 'linear', file: 'linear-optics.png', watt: 30, dims: '1200 × 50 × 50 mm', short: 'Linear luminaire with precision lens optics for focused task lighting.' },
  { name: 'Linear Optics and Lamp', sku: 'LN-LOL-40W', categoryId: 'c-indoor-linear', family: 'linear', file: 'linear-optics-lamp.png', watt: 40, dims: '1200 × 60 × 60 mm', short: 'Combines lensed spots with a linear diffuser for accent and ambient light in one line.' },
  { name: 'Linear Honeycomb', sku: 'LN-HC-36W', categoryId: 'c-indoor-linear', family: 'linear', file: 'linear-honeycomb.png', watt: 36, dims: '1200 × 70 × 65 mm', short: 'Honeycomb louvre linear for low glare in workstations and studios.' },
  { name: 'Linear Grille', sku: 'LN-GR-36W', categoryId: 'c-indoor-linear', family: 'linear', file: 'linear-grille.png', watt: 36, dims: '1200 × 70 × 65 mm', short: 'Linear luminaire with a deep grille for a crisp, architectural look.' },
  { name: 'Linear Up-Down', sku: 'LN-UD-40W', categoryId: 'c-indoor-linear', family: 'linear', file: 'linear-updown.jpg', watt: 40, dims: '1200 × 70 × 80 mm', short: 'Suspended up-down linear that lights the ceiling as well as the desk for a brighter feel.' },
  { name: 'LED Batten', sku: 'BT-4FT-20W', categoryId: 'c-indoor-linear', family: 'batten', file: 'ledbatten.png', watt: 20, dims: '1200 × 30 × 35 mm', short: 'Slim 4 ft batten that replaces fluorescent tube lights one-for-one.' },
  { name: 'Strip Light', sku: 'ST-FX-14W', categoryId: 'c-indoor-linear', family: 'strip', file: 'strip-lights.png', watt: 14, cct: '3000K / 6500K / RGB', dims: '5 m reel, 10 mm wide', short: 'Flexible LED strip for coves, shelves, signage and decorative lines.' },
  // Indoor: downlights & spots
  { name: 'Downlight', sku: 'DL-RC-15W', categoryId: 'c-indoor-down', family: 'downlight', file: 'downlights.png', watt: 15, dims: 'Ø 170 × 45 mm', short: 'Recessed square and round downlights for corridors, lobbies and general lighting.' },
  { name: 'Plastic Downlight', sku: 'DL-PL-12W', categoryId: 'c-indoor-down', family: 'downlight', file: 'plastic-downlight.jpg', watt: 12, dims: 'Ø 150 × 35 mm', short: 'Economical slim downlight with a lightweight polycarbonate body.' },
  { name: 'Cylindrical Light', sku: 'CY-PD-20W', categoryId: 'c-indoor-down', family: 'downlight', file: 'cylindrical-light.png', watt: 20, dims: 'Ø 100 × 250 mm', short: 'Pendant cylinder for double-height spaces, receptions and cafeterias.' },
  { name: 'Cylindrical COB Light', sku: 'CY-COB-30W', categoryId: 'c-indoor-down', family: 'spot', file: 'cylindrical-cobl.png', watt: 30, dims: 'Ø 100 × 260 mm', short: 'COB pendant cylinder with a narrow, punchy beam for high ceilings.' },
  { name: 'Spot Light', sku: 'SP-COB-12W', categoryId: 'c-indoor-down', family: 'spot', file: 'spot-lights.png', watt: 12, dims: 'Ø 95 × 70 mm', short: 'Tiltable COB spot light for accenting displays, art and feature walls.' },
  { name: 'Track Light', sku: 'TR-COB-30W', categoryId: 'c-indoor-down', family: 'spot', file: 'track-lights.png', watt: 30, dims: 'Ø 80 × 180 mm', short: 'Rotating track spot with high colour rendering for retail and showrooms.', featured: true },
  // Indoor: architectural & decorative
  { name: 'Architectural Light', sku: 'AR-GEO-60W', categoryId: 'c-indoor-decor', family: 'decor', file: 'architect-light.png', watt: 60, dims: 'Custom geometry', short: 'Custom geometric suspended profiles: rings, hexagons and lines built to your layout.' },
  { name: 'Circular Drum Light', sku: 'DL-CD-24W', categoryId: 'c-indoor-decor', family: 'decor', file: 'c-drumlight.png', watt: 24, dims: 'Ø 400 × 90 mm', short: 'Surface-mounted drum light with a soft opal diffuser for lobbies and corridors.' },
  { name: 'Glory Surface Light', sku: 'DL-GL-18W', categoryId: 'c-indoor-decor', family: 'decor', file: 'glory.jpg', watt: 18, dims: 'Ø 300 × 100 mm', short: 'Domed surface light with a clean, frameless look.' },
  { name: 'Hexa Moon Light', sku: 'AR-HX-48W', categoryId: 'c-indoor-decor', family: 'decor', file: 'hexa-moonlight.jpg', watt: 48, dims: '600 mm across flats', short: 'Hexagonal moon light that tiles into honeycomb patterns across large ceilings.', featured: true },
  { name: 'Triangle Moon Light', sku: 'AR-TR-36W', categoryId: 'c-indoor-decor', family: 'decor', file: 'triangle-moon-light.jpg', watt: 36, dims: '600 mm side', short: 'Triangular moon light for distinctive ceiling patterns in offices and lobbies.', draft: true },
  // Outdoor
  { name: 'Street Light', sku: 'SL-ST-90W', categoryId: 'c-outdoor-street', family: 'street', file: 'street-lights.png', watt: 90, dims: '600 × 250 × 90 mm', short: 'Pole-mounted LED street light for roads, campuses and townships.', featured: true },
  { name: 'Flood Light', sku: 'FL-FD-150W', categoryId: 'c-outdoor-street', family: 'flood', file: 'flood-light.png', watt: 150, dims: '370 × 320 × 70 mm', short: 'Rugged floodlight for yards, parking, perimeters and building exteriors.' },
  { name: 'Bulk Head', sku: 'OD-BH-12W', categoryId: 'c-outdoor-area', family: 'utility', file: 'bulk-head.png', watt: 12, dims: '260 × 150 × 100 mm', short: 'Weatherproof bulkhead for staircases, entrances and plant rooms.' },
  { name: 'IP65 Batten', sku: 'OD-BT65-36W', categoryId: 'c-outdoor-area', family: 'batten', file: 'ip65-batten.png', watt: 36, dims: '1250 × 90 × 80 mm', short: 'Sealed IP65 batten for car parks, canopies, cold rooms and wash-down areas.' },
  { name: 'Foot Lamp', sku: 'OD-FL-6W', categoryId: 'c-outdoor-area', family: 'utility', file: 'foot-lamps.png', watt: 6, dims: '150 × 100 × 60 mm', short: 'Recessed step and foot lamp for walkways and stairs.' },
  { name: 'Bollard Light', sku: 'OD-BL-12W', categoryId: 'c-outdoor-area', family: 'utility', file: 'bollard-lights.png', watt: 12, dims: 'Ø 110 × 800 mm', short: 'Bollard light for driveways, gardens and pedestrian paths.' },
  // Industrial
  { name: 'Industrial Batten', sku: 'IN-BT-40W', categoryId: 'c-industrial-batten', family: 'batten', file: 'industrial-batten.png', watt: 40, dims: '1200 × 75 × 60 mm', short: 'Heavy-duty batten for factory aisles, plant rooms and workshops.' },
  { name: 'High Bay', sku: 'HB-UFO-150W', categoryId: 'c-industrial-highbay', family: 'highbay', file: 'highbay.png', watt: 150, dims: 'Ø 330 × 160 mm', short: 'Round high bay for warehouses and factories, replacing 400 W metal halide fittings.', featured: true },
  { name: 'Linear High Bay', sku: 'HB-LIN-120W', categoryId: 'c-industrial-highbay', family: 'highbay', file: 'linear-highbay.png', watt: 120, dims: '1200 × 90 × 75 mm', short: 'Linear high bay that puts light on the rack faces of narrow warehouse aisles.' },
  { name: 'Well Glass', sku: 'IN-WG-60W', categoryId: 'c-industrial-batten', family: 'highbay', file: 'well-glass.png', watt: 60, dims: 'Ø 230 × 280 mm', short: 'Well-glass luminaire for process plants, utilities and outdoor industrial areas.' },
  // Facade
  { name: 'Facade Flood Light RGB 36W', sku: 'FC-FL-36W-RGB', categoryId: 'c-facade-flood', family: 'facade', file: 'fascade-flood-lights.png', watt: 36, cct: 'RGB', dims: 'Ø 180 × 200 mm', short: 'Round RGB facade flood for colour washing of columns and landmarks.' },
  { name: 'Facade Flood Light RGBW 48W', sku: 'FC-FL-48W-RGBW', categoryId: 'c-facade-flood', family: 'facade', file: 'fascade-flood-lights2.png', watt: 48, cct: 'RGBW', dims: '220 × 220 × 120 mm', short: 'Square RGBW flood with DMX control for dynamic facade scenes.', featured: true },
  { name: 'Facade Flood Light 72W', sku: 'FC-FL-72W', categoryId: 'c-facade-flood', family: 'facade', file: 'fascade-flood-lights3.png', watt: 72, cct: 'Amber / RGB', dims: '320 × 160 × 120 mm', short: 'High-output rectangular flood for tall facades and towers.' },
  { name: 'Facade Flood Light 24W', sku: 'FC-FL-24W', categoryId: 'c-facade-flood', family: 'facade', file: 'fascade-flood-lights4.png', watt: 24, cct: 'RGB', dims: '150 × 120 × 110 mm', short: 'Compact flood for accent lighting of signage and architectural details.' },
  { name: 'Linear Wall Washer', sku: 'FC-WW-24W', categoryId: 'c-facade-washer', family: 'facade', file: 'linear-wall-washer.png', watt: 24, cct: 'RGB / 3000K', dims: '1000 × 50 × 60 mm', short: 'Linear wall washer for continuous grazing along facades, bridges and parapets.' },
  // Pharmacy & clean room
  { name: '1×1 Clean Room Light', sku: 'CR-11-18W', categoryId: 'c-cleanroom-lum', family: 'cleanroom', file: 'cleanroom-1x1-cleanroom.jpg', watt: 18, dims: '300 × 300 mm', short: 'Compact gasketed clean-room luminaire for airlocks, passages and small rooms.' },
  { name: '1×2 Clean Room Light', sku: 'CR-12-24W', categoryId: 'c-cleanroom-lum', family: 'cleanroom', file: 'cleanroom-1x2clean-room.jpg', watt: 24, dims: '600 × 300 mm', short: 'Sealed 1×2 clean-room fixture for pharma and lab spaces.' },
  { name: 'Bottom Open Clean Room Light', sku: 'CR-BO-36W', categoryId: 'c-cleanroom-lum', family: 'cleanroom', file: 'cleanroom-bottom-open-cleanroom.jpg', watt: 36, dims: '600 × 600 mm', short: 'Bottom-opening clean-room light, serviced from inside the room.' },
  { name: '1×4 Clean Room Light', sku: 'CR-14-36W', categoryId: 'c-cleanroom-lum', family: 'cleanroom', file: 'cleanroom-1x4cleanroom.jpg', watt: 36, dims: '1200 × 300 mm', short: 'Long-format clean-room luminaire for production corridors and filling lines.' },
  { name: 'Top Open Clean Room Light', sku: 'CR-TO-36W', categoryId: 'c-cleanroom-lum', family: 'cleanroom', file: 'cleanroom-top-open-clean-room.jpg', watt: 36, dims: '600 × 600 mm', short: 'Top-opening clean-room light, serviced from the walkable ceiling void.' },
  { name: '2×2 Clean Room Light', sku: 'CR-22-36W', categoryId: 'c-cleanroom-lum', family: 'cleanroom', file: 'cleanroom-2x2cleanroom.jpg', watt: 36, dims: '600 × 600 mm', short: 'Flush 2×2 clean-room luminaire with a gasketed diffuser for GMP areas.', featured: true },
]

/** Packshot files with alt text, consumed by the media seed. */
export const PRODUCT_PACKSHOTS = PRODUCTS.map((p) => ({ file: p.file, alt: `${p.name} by Lumens LED` }))

const INDICATIVE_NOTE = 'Indicative values for this product type. Confirm against the latest Lumens datasheet.'

function buildSpecs(p: ProductSeed, f: FamilySpec, lumens: number, cct: string): SpecGroup[] {
  const perMetre = p.family === 'strip'
  return [
    {
      id: `${p.sku}-g-e`, name: 'Electrical', rows: [
        { id: `${p.sku}-e1`, label: 'Power', value: String(p.watt), unit: perMetre ? 'W/m' : 'W' },
        { id: `${p.sku}-e2`, label: 'Input voltage', value: f.input, unit: '' },
        { id: `${p.sku}-e3`, label: 'Power factor', value: f.pf, unit: '' },
      ],
    },
    {
      id: `${p.sku}-g-o`, name: 'Optical', rows: [
        { id: `${p.sku}-o1`, label: 'Luminous flux', value: lumens.toLocaleString('en-IN'), unit: perMetre ? 'lm/m' : 'lm' },
        { id: `${p.sku}-o2`, label: 'Efficacy', value: String(f.efficacy), unit: 'lm/W' },
        { id: `${p.sku}-o3`, label: 'Colour temperature', value: cct, unit: '' },
        { id: `${p.sku}-o4`, label: 'Colour rendering (CRI)', value: f.cri, unit: 'Ra' },
        { id: `${p.sku}-o5`, label: 'Beam angle', value: f.beam, unit: '' },
      ],
    },
    {
      id: `${p.sku}-g-p`, name: 'Physical', rows: [
        { id: `${p.sku}-p1`, label: 'Dimensions', value: p.dims.replace(/ mm$/, ''), unit: p.dims.endsWith(' mm') ? 'mm' : '' },
        { id: `${p.sku}-p2`, label: 'Ingress protection', value: f.ip, unit: '' },
        { id: `${p.sku}-p3`, label: 'Body', value: f.body, unit: '' },
        { id: `${p.sku}-p4`, label: 'Rated life (L70)', value: f.life, unit: 'h' },
        { id: `${p.sku}-p5`, label: 'Warranty', value: String(f.warranty), unit: 'years' },
      ],
    },
  ]
}

function describe(p: ProductSeed, f: FamilySpec): string {
  return `<p>${p.short}</p>
<h3>Built by Lumens</h3>
<ul>
<li><strong>Made in our own plants</strong> in Bangalore and Daman, with in-house sheet metal, powder coating and electronics.</li>
<li><strong>Quality checked at every stage</strong>, from raw material to dispatch, and BIS certified.</li>
<li><strong>Pan-India service</strong> from a team of more than 50 engineers and technicians.</li>
</ul>
<h3>Typical applications</h3>
<p>${f.apps.join(', ')}.</p>
<p><em>${INDICATIVE_NOTE}</em></p>`
}

export function seedProducts(): Product[] {
  const products: Product[] = PRODUCTS.map((p, i) => {
    const f = FAMILY[p.family]
    const id = `p-${slugify(p.sku)}`
    const lumens = Math.round((p.watt * f.efficacy) / 10) * 10
    const cct = p.cct ?? (p.family === 'spot' || p.family === 'decor' ? '3000K / 4000K' : p.family === 'highbay' || p.family === 'flood' || p.family === 'street' ? '5700K' : '4000K / 6500K')
    const documents: ProductDocument[] = [
      { id: `${id}-doc1`, mediaId: f.doc, type: 'Datasheet', title: `${p.name} datasheet` },
      { id: `${id}-doc2`, mediaId: 'd-catalogue', type: 'Brochure', title: 'Lumens LED product catalogue' },
    ]
    return {
      id,
      name: p.name,
      slug: slugify(p.name),
      sku: p.sku,
      categoryId: p.categoryId,
      shortDescription: p.short,
      description: describe(p, f),
      images: [
        { mediaId: packshotId(p.file), alt: `${p.name} by Lumens LED` },
        { mediaId: f.photo, alt: `${p.name} application: ${f.apps[0].toLowerCase()}` },
      ],
      specGroups: buildSpecs(p, f, lumens, cct),
      documents,
      applications: f.apps,
      relatedIds: [],
      seo: { metaTitle: `${p.name} (${p.sku}) | Lumens LED`, metaDescription: p.short.slice(0, 155), shareImageId: null, noIndex: false },
      status: p.draft ? 'draft' : 'published',
      featured: !!p.featured,
      sortOrder: i + 1,
      wattage: p.watt,
      lumens,
      cct,
      createdAt: daysAgo(200 - i * 3),
      updatedAt: daysAgo(Math.max(1, 45 - i)),
    }
  })
  // Related products: published siblings in the same sub-category, then the same family.
  products.forEach((p) => {
    p.relatedIds = products
      .filter((o) => o.id !== p.id && o.status === 'published' && o.categoryId === p.categoryId)
      .slice(0, 3)
      .map((o) => o.id)
  })
  return products
}
