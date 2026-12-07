import type { MediaItem } from '../types'
import type { FixtureKind } from '../product-art'
import { daysAgo } from './time'

/** Unsplash photo ids verified to resolve; grouped by what they show. */
const PHOTOS: { id: string; name: string; alt: string; photo: string }[] = [
  { id: 'm-office-corridor', name: 'office-corridor-linear-lighting.jpg', alt: 'Bright office corridor lit by recessed linear LEDs', photo: 'photo-1497366216548-37526070297c' },
  { id: 'm-office-open', name: 'open-plan-office-daylight.jpg', alt: 'Open-plan office with glass walls and even ceiling lighting', photo: 'photo-1497366811353-6870744d04b2' },
  { id: 'm-office-floor', name: 'office-floor-panel-grid.jpg', alt: 'Large office floor with exposed ceiling services and panel lighting', photo: 'photo-1504384308090-c894fdcc538d' },
  { id: 'm-office-ceiling', name: 'office-ceiling-services.jpg', alt: 'Open office with suspended linear lights and exposed ducts', photo: 'photo-1531973576160-7125cd663d86' },
  { id: 'm-office-lobby', name: 'office-lobby-ring-light.jpg', alt: 'Reception lobby with a circular LED feature light', photo: 'photo-1604328698692-f76ea9498e76' },
  { id: 'm-office-studio', name: 'office-studio-pendants.jpg', alt: 'Office studio with pendant lighting over desks', photo: 'photo-1600508774634-4e11d34730e2' },
  { id: 'm-office-team', name: 'office-team-workstations.jpg', alt: 'Team working at desks under glare-free lighting', photo: 'photo-1556761175-b413da4baf72' },
  { id: 'm-warehouse-aisle', name: 'warehouse-high-racking-aisle.jpg', alt: 'Tall warehouse racking aisle lit by high bay fixtures', photo: 'photo-1553413077-190dd305871c' },
  { id: 'm-warehouse-floor', name: 'warehouse-fulfilment-floor.jpg', alt: 'Fulfilment centre floor with rows of high bays', photo: 'photo-1586528116311-ad8dd3c8310d' },
  { id: 'm-logistics-yard', name: 'logistics-yard-aerial.jpg', alt: 'Aerial view of a logistics yard with trailers', photo: 'photo-1565793298595-6a879b1d9492' },
  { id: 'm-plant-machinery', name: 'process-plant-machinery.jpg', alt: 'Process plant with stainless pipework and machinery', photo: 'photo-1513828583688-c52646db42da' },
  { id: 'm-factory-robots', name: 'automotive-assembly-line.jpg', alt: 'Automotive assembly line with robotic arms', photo: 'photo-1567789884554-0b844b597180' },
  { id: 'm-sparks', name: 'metal-fabrication-sparks.jpg', alt: 'Sparks from metal fabrication on the shop floor', photo: 'photo-1504917595217-d4dc5ebe6122' },
  { id: 'm-site-workers', name: 'site-installation-crew.jpg', alt: 'Installation crew working on a construction site', photo: 'photo-1504307651254-35680f356dfd' },
  { id: 'm-city-dusk', name: 'city-avenue-dusk.jpg', alt: 'City avenue at dusk with street lighting', photo: 'photo-1519501025264-65ba15a82390' },
  { id: 'm-highway-night', name: 'highway-night-light-trails.jpg', alt: 'Highway at night with light trails and city lights', photo: 'photo-1470723710355-95304d8aece4' },
  { id: 'm-power-lines', name: 'transmission-lines-sunset.jpg', alt: 'Transmission lines at sunset', photo: 'photo-1473341304170-971dccb5ac1e' },
  { id: 'm-city-street', name: 'downtown-street-daytime.jpg', alt: 'Downtown street lined with commercial buildings', photo: 'photo-1449824913935-59a10b8d2000' },
  { id: 'm-retail-store', name: 'retail-store-track-lighting.jpg', alt: 'Apparel store with warm accent lighting on displays', photo: 'photo-1441986300917-64674bd600d8' },
  { id: 'm-retail-racks', name: 'retail-racks-warm-light.jpg', alt: 'Clothing racks under warm retail lighting', photo: 'photo-1567401893414-76b7b1e5a7a5' },
  { id: 'm-restaurant', name: 'restaurant-pendant-lighting.jpg', alt: 'Restaurant interior with warm pendant lighting', photo: 'photo-1517248135467-4c7edcad34c4' },
  { id: 'm-cafe', name: 'cafe-industrial-pendants.jpg', alt: 'Cafe with industrial pendants over seating', photo: 'photo-1555396273-367ea4eb4db5' },
  { id: 'm-hotel-room', name: 'hotel-room-warm-white.jpg', alt: 'Hotel room lit in warm white', photo: 'photo-1631049307264-da0ec9d70304' },
  { id: 'm-pendants-copper', name: 'copper-pendants.jpg', alt: 'Copper pendant luminaires glowing warm', photo: 'photo-1540932239986-30128078f3c5' },
  { id: 'm-pendant-teal', name: 'pendant-on-teal.jpg', alt: 'Single white pendant against a teal wall', photo: 'photo-1513506003901-1e6a229e2d15' },
  { id: 'm-bulbs', name: 'filament-bulbs-glow.jpg', alt: 'Cluster of glowing filament bulbs', photo: 'photo-1507494924047-60b8ee826ca9' },
  { id: 'm-lab-engineer', name: 'rnd-lab-engineer.jpg', alt: 'Engineer at a test bench in the R&D lab', photo: 'photo-1581091226825-a6a2a5aee158' },
  { id: 'm-lab-drawing', name: 'optical-design-drawings.jpg', alt: 'Engineer reviewing optical design drawings', photo: 'photo-1581092160562-40aa08e78837' },
  { id: 'm-pcb', name: 'led-driver-pcb.jpg', alt: 'Close-up of an LED driver circuit board', photo: 'photo-1581092918056-0c4c3acd3789' },
  { id: 'm-pcb-glow', name: 'pcb-glow.jpg', alt: 'Illuminated circuit pattern', photo: 'photo-1550751827-4bd374c3f58b' },
  { id: 'm-soldering', name: 'soldering-inspection.jpg', alt: 'Technician inspecting a fixture with a head lamp', photo: 'photo-1558618666-fcd25c85cd64' },
  { id: 'm-electrician', name: 'electrician-panel.jpg', alt: 'Electrician wiring a distribution panel', photo: 'photo-1621905251189-08b45d6a269e' },
  { id: 'm-tower', name: 'glass-office-tower.jpg', alt: 'Glass office tower against a blue sky', photo: 'photo-1560179707-f14e90ef3623' },
  { id: 'm-house-dusk', name: 'facade-dusk-lighting.jpg', alt: 'Residential facade lit at dusk', photo: 'photo-1600585154340-be6161a56a0c' },
  { id: 'm-solar', name: 'rooftop-solar-field.jpg', alt: 'Solar panels powering the plant', photo: 'photo-1509391366360-2e959784a276' },
  { id: 'm-meeting', name: 'client-meeting.jpg', alt: 'Project team meeting with a client', photo: 'photo-1600880292203-757bb62b4baf' },
]

export const unsplash = (photo: string, w = 1600) =>
  `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=${w}&q=75`

const ART: { id: string; kind: FixtureKind; variant: number; name: string; alt: string }[] = [
  { id: 'a-panel-0', kind: 'panel', variant: 0, name: 'panel-light-studio.png', alt: 'Slim LED panel light, studio render' },
  { id: 'a-panel-1', kind: 'panel', variant: 1, name: 'panel-light-white.png', alt: 'LED panel light on a light backdrop' },
  { id: 'a-downlight-0', kind: 'downlight', variant: 0, name: 'downlight-studio.png', alt: 'Recessed LED downlight, studio render' },
  { id: 'a-downlight-1', kind: 'downlight', variant: 1, name: 'downlight-white.png', alt: 'LED downlight on a light backdrop' },
  { id: 'a-highbay-0', kind: 'highbay', variant: 0, name: 'ufo-highbay-studio.png', alt: 'UFO high bay with die-cast heat sink' },
  { id: 'a-highbay-2', kind: 'highbay', variant: 2, name: 'highbay-dark.png', alt: 'High bay fixture on a dark backdrop' },
  { id: 'a-flood-0', kind: 'flood', variant: 0, name: 'floodlight-studio.png', alt: 'LED flood light with lens array' },
  { id: 'a-flood-2', kind: 'flood', variant: 2, name: 'floodlight-dark.png', alt: 'Flood light on a dark backdrop' },
  { id: 'a-street-0', kind: 'street', variant: 0, name: 'streetlight-studio.png', alt: 'LED street light on a pole arm' },
  { id: 'a-street-2', kind: 'street', variant: 2, name: 'streetlight-dark.png', alt: 'Street light on a dark backdrop' },
  { id: 'a-strip-0', kind: 'strip', variant: 0, name: 'strip-reel-studio.png', alt: 'LED strip on a reel' },
  { id: 'a-strip-1', kind: 'strip', variant: 1, name: 'strip-reel-white.png', alt: 'LED strip reel on a light backdrop' },
]

const PDFS: { id: string; name: string; size: number }[] = [
  { id: 'd-panel-ds', name: 'Lumens-SlimPanel-Datasheet.pdf', size: 842_112 },
  { id: 'd-downlight-ds', name: 'Lumens-Downlight-Series-Datasheet.pdf', size: 615_904 },
  { id: 'd-highbay-ds', name: 'Lumens-HighBay-Datasheet.pdf', size: 1_204_224 },
  { id: 'd-flood-ds', name: 'Lumens-Floodlight-Datasheet.pdf', size: 932_864 },
  { id: 'd-street-ds', name: 'Lumens-StreetLight-Datasheet.pdf', size: 1_458_176 },
  { id: 'd-strip-ds', name: 'Lumens-Strip-Datasheet.pdf', size: 402_432 },
  { id: 'd-catalogue', name: 'Lumens-Product-Catalogue-2026.pdf', size: 9_873_408 },
  { id: 'd-install-highbay', name: 'HighBay-Installation-Guide.pdf', size: 512_000 },
  { id: 'd-bis-cert', name: 'BIS-Registration-Certificate.pdf', size: 288_768 },
]


/**
 * Photography from the live Lumens LED website (lumensled.co.in), self-hosted under /public/live
 * so the demo works offline. Product shots are 600 × 600 packshots on white.
 */
const LIVE_SITE: { id: string; file: string; alt: string; w: number; h: number }[] = [
  { id: 'ls-cat-indoor', file: 'site/cat-indoor.jpg', alt: 'Atrium lit with circular LED ring pendants', w: 1200, h: 900 },
  { id: 'ls-cat-outdoor', file: 'site/cat-outdoor.jpg', alt: 'City street at night lit by LED street lights', w: 1200, h: 900 },
  { id: 'ls-cat-industrial', file: 'site/cat-industrial.jpg', alt: 'Factory hall lit by rows of LED high bays', w: 1200, h: 900 },
  { id: 'ls-cat-facade', file: 'site/cat-facade.jpg', alt: 'Building facade washed with warm LED light', w: 1200, h: 900 },
  { id: 'ls-cat-pharmacy', file: 'site/cat-pharmacy.jpg', alt: 'Laboratory with clean-room LED luminaires', w: 1200, h: 900 },
  { id: 'ls-award', file: 'site/award-ceremony.jpg', alt: 'Lumens India team receiving an award on stage', w: 768, h: 512 },
  { id: 'ls-project-amul', file: 'site/project-amul-macho-kolkata.jpg', alt: 'Production floor at Amul Macho, Kolkata, lit by Lumens LED linear lights', w: 768, h: 768 },
  { id: 'ls-project-marvel', file: 'site/project-marvel.jpg', alt: 'Breakout lounge at Marvel, Bangalore, with linear slot lighting', w: 768, h: 768 },
  { id: 'ls-project-symega', file: 'site/project-symega.jpg', alt: 'Triangle moon lights at Symega, Bangalore', w: 768, h: 768 },
  { id: 'ls-project-infosys', file: 'site/project-infosys-bubneshwar.jpg', alt: 'Hexagon moon lights in a hall at Infosys, Bhubaneswar', w: 768, h: 768 },
  { id: 'ls-project-schunk', file: 'site/project-schink-bangalore.jpg', alt: 'Industrial bay at Schunk, Bangalore, with LED battens', w: 768, h: 768 },
  { id: 'ls-plant-1', file: 'site/plant1.jpg', alt: 'Lumens Aircon Pvt Ltd plant, Hoskote, Bangalore', w: 768, h: 576 },
  { id: 'ls-plant-2', file: 'site/plant2.jpg', alt: 'K C Fixtures plant, Daman', w: 768, h: 576 },
  { id: 'ls-plant-3', file: 'site/plant3.jpg', alt: 'Lumens Industries plant, Daman', w: 768, h: 576 },
  { id: 'ls-plant-4', file: 'site/plant4.jpg', alt: 'Lumtech carton plant, Bangalore', w: 768, h: 576 },
  { id: 'ls-plant-5', file: 'site/plant5.jpg', alt: 'Lumens Aircon Unit-2', w: 768, h: 576 },
  { id: 'ls-plant-6', file: 'site/plant6.jpg', alt: 'Lumens Aircon, Vapi', w: 768, h: 576 },
  { id: 'ls-factory-floor', file: 'site/factory-floor.jpg', alt: 'Luminaire assembly line at a Lumens plant', w: 768, h: 512 },
  { id: 'ls-human-centric', file: 'site/human-centric.jpg', alt: 'Human-centric lighting concept: mind, body, light', w: 1600, h: 876 },
  { id: 'ls-kc-shetty', file: 'site/kc-shetty.jpg', alt: 'Mr K. C. Shetty, Chairman and Managing Director', w: 400, h: 490 },
  { id: 'ls-team-bagjun', file: 'site/team-bagjun-shetty.jpg', alt: 'Mr Bagjun Shetty, Co-founder and Managing Director', w: 400, h: 490 },
  { id: 'ls-team-karthik', file: 'site/team-karthik-shetty.jpg', alt: 'Mr Karthik Shetty, Co-founder and Managing Director', w: 400, h: 490 },
  { id: 'ls-clients-mnc', file: 'site/clients-MNC.jpg', alt: 'Logos of MNC and corporate clients', w: 1600, h: 897 },
  { id: 'ls-clients-industries', file: 'site/clients-industries.jpg', alt: 'Logos of industrial and warehouse clients', w: 1600, h: 815 },
  { id: 'ls-clients-builders', file: 'site/clients-builders_hospitals.jpg', alt: 'Logos of builder and hospital clients', w: 1500, h: 904 },
]

/** Product packshot media id for a file in /public/live/products. */
export const packshotId = (file: string) => `lp-${file.replace(/\.(png|jpe?g)$/i, '')}`

export function seedMedia(productFiles: { file: string; alt: string }[] = []): MediaItem[] {
  const photos: MediaItem[] = PHOTOS.map((p, i) => ({
    id: p.id,
    kind: 'image',
    name: p.name,
    url: unsplash(p.photo),
    alt: p.alt,
    size: 380_000 + ((i * 73_211) % 900_000),
    width: 2400,
    height: 1600,
    uploadedAt: daysAgo(120 - i),
    uploadedBy: i % 2 ? 'u-priya' : 'u-rahul',
  }))
  const art: MediaItem[] = ART.map((a, i) => ({
    id: a.id,
    kind: 'image',
    name: a.name,
    url: `art:${a.kind}:${a.variant}`,
    alt: a.alt,
    size: 210_000 + i * 9_400,
    width: 1600,
    height: 1200,
    uploadedAt: daysAgo(90 - i),
    uploadedBy: 'u-priya',
  }))
  const pdfs: MediaItem[] = PDFS.map((d, i) => ({
    id: d.id,
    kind: 'pdf',
    name: d.name,
    url: `/docs/${d.name}`,
    alt: '',
    size: d.size,
    uploadedAt: daysAgo(80 - i * 3),
    uploadedBy: 'u-rahul',
  }))
  const liveSite: MediaItem[] = LIVE_SITE.map((m, i) => ({
    id: m.id,
    kind: 'image',
    name: m.file.split('/').pop() ?? m.file,
    url: `/live/${m.file}`,
    alt: m.alt,
    size: 90_000 + ((i * 37_123) % 160_000),
    width: m.w,
    height: m.h,
    uploadedAt: daysAgo(30 - (i % 20)),
    uploadedBy: 'u-priya',
  }))
  const packshots: MediaItem[] = productFiles.map((p, i) => ({
    id: packshotId(p.file),
    kind: 'image',
    name: p.file,
    url: `/live/products/${p.file}`,
    alt: p.alt,
    size: 60_000 + ((i * 29_311) % 170_000),
    width: 600,
    height: 600,
    uploadedAt: daysAgo(25 - (i % 15)),
    uploadedBy: 'u-priya',
  }))
  return [...packshots, ...liveSite, ...art, ...photos, ...pdfs]
}
