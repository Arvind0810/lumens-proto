import type { BlogPost } from '../types'
import { slugify } from '@/lib/slug'
import { emptySeo } from './catalogue'
import { daysAgo } from './time'

interface BlogSeed {
  title: string
  excerpt: string
  coverId: string
  tags: string[]
  authorId: string
  ago: number | null
  content: string
}

const BLOGS: BlogSeed[] = [
  {
    title: 'Metal halide to LED: a retrofit playbook for warehouses',
    excerpt: 'How to plan a high bay retrofit that pays back in under 18 months, without stopping the warehouse.',
    coverId: 'm-warehouse-aisle', tags: ['Warehousing', 'Retrofit', 'Energy'], authorId: 'u-priya', ago: 4,
    content: `<p>Most Indian warehouses built before 2015 still run 250–400 W metal halide high bays. They take minutes to restrike after a power dip, lose about 30% of their output in the first two years, and run hot enough to raise the HVAC load in temperature-controlled zones.</p>
<h2>Start with a lux survey, not a wattage swap</h2>
<p>A one-for-one wattage swap usually over-lights open floors and under-lights racking. Measure the illuminance at the pick face (vertical), not just on the floor, and model the aisles in DIALux before you choose optics.</p>
<ul><li>Open floors and staging areas: 150–200 lux, 90° or 120° optics</li><li>Racking aisles: 200–300 lux vertical, with asymmetric linear optics</li><li>Loading docks: 300 lux, with IP65 fittings for rain ingress</li></ul>
<h2>Add sensors where traffic is low</h2>
<p>Aisles in slow-moving SKU zones are empty for 70–80% of a shift. Occupancy sensors that dim to 20% instead of switching off avoid the "dark aisle" complaint and typically add another 25–35% saving on top of the LED upgrade.</p>
<blockquote>A well-planned high bay retrofit typically cuts lighting energy by more than half and pays back within two years.</blockquote>
<h2>Plan the installation around shifts</h2>
<p>Use scissor lifts in off-peak windows and complete one aisle block at a time. A crew of six can typically change 40–50 fittings a night.</p>`,
  },
  {
    title: 'UGR explained: why glare ratings matter in modern offices',
    excerpt: 'Unified Glare Rating is the most misunderstood figure on a panel datasheet. Here is what it means at the desk.',
    coverId: 'm-office-open', tags: ['Offices', 'Wellbeing', 'Standards'], authorId: 'u-priya', ago: 11,
    content: `<p>UGR, or Unified Glare Rating, estimates how much discomfort glare a lighting layout causes from a given viewing position. It is a property of the room and the layout, not of a single luminaire, which is why "UGR &lt; 19" on a datasheet always comes with reference conditions.</p>
<h2>What the numbers mean</h2>
<ul><li><strong>UGR &lt; 16</strong>: drawing offices, precision work</li><li><strong>UGR &lt; 19</strong>: general offices, classrooms, meeting rooms</li><li><strong>UGR &lt; 22</strong>: industrial work, corridors</li></ul>
<h2>How panels achieve it</h2>
<p>Micro-prismatic diffusers redirect light downward and cut the luminance seen at high viewing angles. The trade-off is a few percent of efficacy, which is worth it anywhere people spend the day looking at screens.</p>`,
  },
  {
    title: 'Smart street lighting: what CCMS really delivers for cities',
    excerpt: 'Centralised control and monitoring systems promise savings and fewer complaints. Here is what to look for when you specify one.',
    coverId: 'm-city-dusk', tags: ['Smart cities', 'Street lighting'], authorId: 'u-rahul', ago: 19,
    content: `<p>A centralised control and monitoring system (CCMS) links each street light to a dashboard through a NEMA socket controller. The energy savings come from scheduled dimming. Most of the operational value comes from automatic fault detection.</p>
<h2>Three outcomes worth measuring</h2>
<ol><li>Energy: 30–45% extra savings from dimming to 50% between midnight and 5 am</li><li>Uptime: faults are flagged in minutes instead of waiting for a citizen complaint</li><li>Asset records: wattage, burn hours and location for every pole</li></ol>
<p>Specify luminaires with 7-pin NEMA sockets and DALI drivers from day one. Retrofitting control later costs far more than the socket.</p>`,
  },
  {
    title: 'CRI 90 vs CRI 80: when colour rendering pays for itself',
    excerpt: 'In retail and hospitality, a better CRI can do more for sales than a lower watt figure. A guide to when it is worth the premium.',
    coverId: 'm-retail-store', tags: ['Retail', 'Colour quality'], authorId: 'u-priya', ago: 27,
    content: `<p>CRI, the Colour Rendering Index, measures how faithfully a light source shows colours compared with a reference source. Above CRI 90, check R9 (saturated red) too: it is what makes skin tones, fabrics and fresh food look right.</p>
<h2>Where CRI 90+ is worth it</h2>
<ul><li>Apparel and jewellery retail</li><li>Restaurants and food display</li><li>Hotel rooms and spas</li><li>Healthcare examination areas</li></ul>
<p>For warehouses and car parks, CRI 70–80 is perfectly adequate, and the extra efficacy is the better investment.</p>`,
  },
  {
    title: 'Surge protection: why 10 kV matters for Indian outdoor lighting',
    excerpt: 'Voltage spikes, not LED failure, cause most early outdoor fixture failures in India. Here is how to specify against them.',
    coverId: 'm-power-lines', tags: ['Outdoor', 'Reliability'], authorId: 'u-rahul', ago: 36,
    content: `<p>Long cable runs, monsoon lightning and switching on shared feeders all create transient surges. A driver with 2–4 kV internal protection will survive in a lab and often fail within a year on an exposed street pole.</p>
<h2>Specifying protection</h2>
<ul><li>Street lights: 10 kV differential and common mode, using an external surge protection device</li><li>Highway and high-mast: 20 kV</li><li>Floodlights in ports and coastal areas: 10 kV, plus stainless hardware</li></ul>
<p>A surge protection device costs a fraction of a single truck roll to replace a failed driver.</p>`,
  },
  {
    title: 'Inside a Lumens plant: how quality is built in',
    excerpt: 'From raw material checks to dispatch, a look at the machines, people and tests behind every Lumens LED luminaire.',
    coverId: 'ls-factory-floor', tags: ['Manufacturing', 'Behind the scenes'], authorId: 'u-vikram', ago: 45,
    content: `<p>Lumens LED is part of the Lumens Group, which has been making lighting luminaires for more than 45 years, first as an OEM for major brands and, since 2014, under its own LUMENS LED brand.</p>
<h2>Machines</h2><p>Our plants in Bangalore and Daman run imported machinery from Japan, Italy, the USA and Germany: Amada turret punching, Juki and Topaz SMD assembly lines, aluminium extrusion and milling, and laser cutting for diffusers and acrylic.</p>
<h2>Finishing</h2><p>Every metal part goes through an in-house 8-tank pre-treatment plant before powder coating, on both conveyor and batch lines, so the finish lasts in humid and coastal sites.</p>
<h2>Testing</h2><p>Quality is checked at each stage of production, from raw material procurement to dispatch of the finished product, and all products are BIS certified.</p>`,
  },
  {
    title: 'Lighting for cold storage: what changes below 0 °C',
    excerpt: 'Condensation, brittle plastics and driver start-up are all harder in cold rooms. Here is how we design for them.',
    coverId: 'm-plant-machinery', tags: ['Cold chain', 'Industrial'], authorId: 'u-rahul', ago: 58,
    content: `<p>LEDs actually perform better in the cold, but the rest of the fixture does not always cope. Polycarbonate becomes brittle, gaskets harden, and condensation forms every time the doors open.</p>
<ul><li>Choose IP65 or IP66 with silicone gaskets rated to −30 °C</li><li>Use drivers with a cold-start rating</li><li>Prefer toughened glass lenses near forklift paths</li></ul>`,
  },
  {
    title: 'Planning lighting for a new manufacturing plant: a checklist',
    excerpt: 'From mounting heights to maintenance access, the decisions to lock in before the steel goes up.',
    coverId: 'm-factory-robots', tags: ['Industrial', 'Planning'], authorId: 'u-priya', ago: null,
    content: `<p>Lighting is often specified after the building design is frozen, which limits mounting options and forces compromises. Bring your lighting partner in at the structural stage.</p>
<h2>The checklist</h2>
<ol><li>Mounting heights and crane clearances for each bay</li><li>Task illuminance by zone: assembly, inspection, storage, dispatch</li><li>Daylight from roof sheets, and how sensors will use it</li><li>Maintenance access: lifts, walkways, or high-mast lowering</li><li>Emergency lighting and backup circuits</li></ol>
<p>Ask for a photometric layout and a 10-year cost of ownership comparison along with the quote.</p>`,
  },
]

export function seedBlogs(): BlogPost[] {
  return BLOGS.map((b, i) => ({
    id: `b-${i + 1}`,
    title: b.title,
    slug: slugify(b.title),
    excerpt: b.excerpt,
    content: b.content,
    coverId: b.coverId,
    tags: b.tags,
    authorId: b.authorId,
    status: b.ago === null ? 'draft' : 'published',
    publishedAt: b.ago === null ? null : daysAgo(b.ago, 9, 30),
    readMinutes: Math.max(3, Math.round(b.content.split(/\s+/).length / 180)),
    seo: { ...emptySeo(), metaTitle: b.title, metaDescription: b.excerpt },
    createdAt: daysAgo((b.ago ?? 1) + 3),
    updatedAt: daysAgo(b.ago ?? 1),
  }))
}
