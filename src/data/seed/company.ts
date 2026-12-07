import type { Certification, Client, Facility, Project, SiteSettings, Testimonial } from '../types'

export function seedProjects(): Project[] {
  return [
    {
      id: 'pr-logistics-bhiwandi', title: '1.2 lakh sq ft fulfilment centre retrofit', slug: 'fulfilment-centre-retrofit-bhiwandi',
      clientName: 'Westline Logistics', location: 'Bhiwandi, Maharashtra', sector: 'Warehouse', year: 2025,
      summary: 'Replaced 640 metal halide fittings with sensor-equipped UFO high bays across a 24-hour fulfilment operation.',
      description: '<p>Westline needed brighter picking aisles without raising its power bill. We surveyed the site, modelled each aisle in DIALux and swapped 400 W metal halide fittings one-for-one with 150 W UFO high bays, plus occupancy sensors in the low-traffic zones.</p><p>We did the work in night shifts over three weeks, so operations never stopped. Average illuminance at the pick face went from 140 lux to 320 lux.</p>',
      imageIds: ['m-warehouse-floor', 'm-warehouse-aisle', 'm-logistics-yard'], productIds: ['p-hb-ufo-150w', 'p-hb-ufo-200w-ms'],
      highlights: [{ label: 'Energy saved', value: '61%' }, { label: 'Fixtures', value: '640' }, { label: 'Payback', value: '14 months' }],
      status: 'published', featured: true, sortOrder: 1,
    },
    {
      id: 'pr-office-bkc', title: 'Corporate headquarters, 9 floors', slug: 'corporate-headquarters-bkc',
      clientName: 'Arcadia Financial Services', location: 'BKC, Mumbai', sector: 'Office', year: 2025,
      summary: 'Tunable-white panels and DALI controls across nine office floors, designed around screen-heavy work.',
      description: '<p>Arcadia wanted lighting that follows the working day. We specified 2,100 tunable-white panels on a DALI-2 network that warms the light after 6 pm and dims along the windows when there is enough daylight.</p><p>Glare (UGR) stays below 17 at every desk, and the facilities team can change any zone from a tablet.</p>',
      imageIds: ['m-office-open', 'm-office-team', 'm-office-lobby'], productIds: ['p-lp-600-40w-tw', 'p-dl-cob-18w', 'p-st-pr-rc-20w'],
      highlights: [{ label: 'Panels', value: '2,100' }, { label: 'UGR', value: '< 17' }, { label: 'LEED points', value: '+4' }],
      status: 'published', featured: true, sortOrder: 2,
    },
    {
      id: 'pr-street-nashik', title: 'Smart street lighting, 38 km of municipal roads', slug: 'smart-street-lighting-nashik',
      clientName: 'Nashik Smart City Ltd (sample)', location: 'Nashik, Maharashtra', sector: 'Street & Infrastructure', year: 2024,
      summary: '4,800 NEMA-ready street lights linked to a central control system for remote dimming and fault alerts.',
      description: '<p>We supplied 90 W smart street lights with 7-pin NEMA controllers and commissioned them with the city’s central control system. Lights dim to 50% after midnight, and faults raise a ticket automatically.</p>',
      imageIds: ['m-city-dusk', 'm-city-street', 'm-highway-night'], productIds: ['p-sl-ur-90w-nema', 'p-sl-ur-60w'],
      highlights: [{ label: 'Luminaires', value: '4,800' }, { label: 'Road length', value: '38 km' }, { label: 'Uptime', value: '99.6%' }],
      status: 'published', featured: true, sortOrder: 3,
    },
    {
      id: 'pr-auto-pune', title: 'Automotive assembly plant upgrade', slug: 'automotive-assembly-plant-pune',
      clientName: 'Sahyadri Auto Components', location: 'Chakan, Pune', sector: 'Industrial', year: 2024,
      summary: 'High-CRI linear high bays for an inspection-critical assembly line, with zero flicker on camera.',
      description: '<p>Quality inspectors on the paint and trim line needed accurate colour and no flicker on vision cameras. We installed CRI 80 linear high bays with flicker-free drivers, plus CRI 95 task lighting at inspection booths.</p>',
      imageIds: ['m-factory-robots', 'm-sparks', 'm-plant-machinery'], productIds: ['p-hb-lin-120w', 'p-hb-ufo-100w'],
      highlights: [{ label: 'Avg. lux', value: '750' }, { label: 'Flicker', value: '< 1%' }, { label: 'Fixtures', value: '410' }],
      status: 'published', featured: false, sortOrder: 4,
    },
    {
      id: 'pr-retail-bengaluru', title: 'Flagship apparel stores, 14 locations', slug: 'flagship-apparel-stores',
      clientName: 'Thread & Loom Retail', location: 'Bengaluru and Hyderabad', sector: 'Retail', year: 2025,
      summary: 'CRI 95 track spots and dot-free cove lighting that make fabric colours look accurate in store.',
      description: '<p>Thread &amp; Loom found that customers were returning garments because the colours looked different at home. We relit 14 stores with CRI 95 track spots at 3000 K and dot-free COB strips in the shelving.</p>',
      imageIds: ['m-retail-store', 'm-retail-racks'], productIds: ['p-dl-trk-20w', 'p-st-cob-10w'],
      highlights: [{ label: 'Stores', value: '14' }, { label: 'CRI', value: '95+' }, { label: 'Energy saved', value: '48%' }],
      status: 'published', featured: false, sortOrder: 5,
    },
    {
      id: 'pr-hotel-goa', title: 'Resort hospitality relighting', slug: 'resort-hospitality-relighting-goa',
      clientName: 'Coral Bay Resorts', location: 'Candolim, Goa', sector: 'Hospitality', year: 2023,
      summary: 'Warm 2700–3000 K schemes across 180 keys, restaurants and landscape, with IP67 outdoor fittings.',
      description: '<p>The resort wanted warmer light and lower maintenance near the sea. We specified CRI 90 COB downlights indoors and IP67 neon flex with marine-grade hardware for the landscape.</p>',
      imageIds: ['m-hotel-room', 'm-restaurant', 'm-cafe'], productIds: ['p-dl-cob-18w', 'p-st-nf-8w'],
      highlights: [{ label: 'Keys', value: '180' }, { label: 'CCT', value: '2700–3000K' }, { label: 'Maint. calls', value: '−70%' }],
      status: 'published', featured: false, sortOrder: 6,
    },
  ]
}

export function seedClients(): Client[] {
  const rows: [string, string, string | null, string | null, string | null][] = [
    ['Westline Logistics', 'Warehousing', 'Lumens ran the retrofit in night shifts and our pick rates went up the week it finished. The energy savings paid for it within the first year and a bit.', 'Sanjay Kulkarni', 'VP Operations'],
    ['Arcadia Financial Services', 'BFSI', 'Our staff noticed the difference on day one: no glare on screens, and the evening light feels calmer.', 'Meera Raghavan', 'Head of Facilities'],
    ['Nashik Smart City Ltd', 'Government', null, null, null],
    ['Sahyadri Auto Components', 'Automotive', 'Flicker was breaking our vision inspection system. Lumens’ engineers solved it in the first site visit.', 'Aditya Joshi', 'Plant Head'],
    ['Thread & Loom Retail', 'Retail', 'Colour-related returns dropped noticeably after the relight. The track spots make the fabric look true to life.', 'Nisha Kapoor', 'Store Design Lead'],
    ['Coral Bay Resorts', 'Hospitality', null, null, null],
    ['Deccan Cold Chain', 'Cold storage', null, null, null],
    ['Indus Pharma Park', 'Pharmaceutical', null, null, null],
    ['Konkan Ports & Terminals', 'Ports', null, null, null],
    ['Greenfield Schools Trust', 'Education', null, null, null],
    ['Metroline Infra', 'Infrastructure', null, null, null],
    ['Saffron Malls', 'Retail real estate', null, null, null],
  ]
  return rows.map(([name, sector, quote, quoteBy, quoteRole], i) => ({
    id: `cl-${i + 1}`,
    name,
    sector,
    logoText: name.split(' ').slice(0, 2).join(' '),
    quote,
    quoteBy,
    quoteRole,
    status: 'published',
    sortOrder: i + 1,
  }))
}

export function seedFacilities(): Facility[] {
  return [
    {
      id: 'f-chakan', name: 'Chakan Manufacturing Plant', kind: 'Manufacturing', location: 'Chakan MIDC, Pune (sample)', areaSqft: 85000,
      summary: 'Our main plant runs SMT, die-casting, assembly and 100% burn-in testing under one roof, with a capacity of 1.8 million luminaires a year.',
      imageIds: ['m-factory-robots', 'm-sparks', 'm-plant-machinery'],
      capabilities: ['2 high-speed SMT lines (Fuji NXT)', 'In-house aluminium die-casting and powder coating', '8-hour burn-in on every luminaire', 'Surge and ingress test chambers', 'Rooftop solar meeting 40% of plant load', 'ISO 9001 / 14001 / 45001 certified processes'],
      status: 'published', sortOrder: 1,
    },
    {
      id: 'f-rnd', name: 'Photometry & R&D Lab', kind: 'R&D', location: 'Hinjewadi, Pune (sample)', areaSqft: 12000,
      summary: 'Our NABL-accredited lab designs optics and drivers and verifies every product family before it reaches the catalogue.',
      imageIds: ['m-lab-engineer', 'm-lab-drawing', 'm-pcb'],
      capabilities: ['Goniophotometer for IES/LDT photometry', '2 m integrating sphere', 'Thermal and EMC pre-compliance testing', 'In-house driver design and firmware', 'Optics simulation and rapid prototyping', 'LM-80 / TM-21 data analysis'],
      status: 'published', sortOrder: 2,
    },
  ]
}

export function seedCertifications(): Certification[] {
  const rows: Omit<Certification, 'id' | 'status' | 'sortOrder'>[] = [
    { name: 'BIS Registration (IS 10322)', issuer: 'Bureau of Indian Standards', number: 'R-41XXXXXX (sample)', year: 2016, kind: 'Certification', description: 'Compulsory registration for LED luminaires sold in India.' },
    { name: 'ISO 9001:2015', issuer: 'TÜV SÜD', number: 'QMS-XXXX-2023 (sample)', year: 2018, kind: 'Certification', description: 'Quality management system covering design, manufacture and service.' },
    { name: 'ISO 14001:2015', issuer: 'TÜV SÜD', number: 'EMS-XXXX-2023 (sample)', year: 2020, kind: 'Certification', description: 'Environmental management, including solar power and waste reduction.' },
    { name: 'NABL Accredited Lab', issuer: 'NABL, Govt. of India', number: 'TC-XXXX (sample)', year: 2021, kind: 'Certification', description: 'Accreditation for photometric and electrical testing.' },
    { name: 'BEE Star Rating', issuer: 'Bureau of Energy Efficiency', number: 'Listed models (sample)', year: 2022, kind: 'Certification', description: 'Star-labelled models across the panel and downlight ranges.' },
    { name: 'ELCOMA Excellence Award, Industrial Lighting', issuer: 'ELCOMA (sample)', number: '—', year: 2024, kind: 'Award', description: 'Recognised for the UFO High Bay range and its retrofit programmes.' },
  ]
  return rows.map((r, i) => ({ ...r, id: `ce-${i + 1}`, status: 'published', sortOrder: i + 1 }))
}

export function seedTestimonials(): Testimonial[] {
  return [
    { id: 't1', quote: 'The retrofit paid for itself in 14 months. More importantly, our pickers can finally read labels on the top racks.', name: 'Sanjay Kulkarni', role: 'VP Operations', company: 'Westline Logistics' },
    { id: 't2', quote: 'Lumens’ team did the photometric studies before quoting. We knew exactly what lux levels we were buying.', name: 'Meera Raghavan', role: 'Head of Facilities', company: 'Arcadia Financial Services' },
    { id: 't3', quote: 'Four thousand eight hundred street lights, and fault tickets arrive before citizens call us. That is the difference.', name: 'R. Deshmukh', role: 'Executive Engineer (sample)', company: 'Municipal Electrical Dept.' },
  ]
}

export function seedSettings(): SiteSettings {
  return {
    siteName: 'Lumens LED',
    tagline: 'Lighting that works',
    logoText: 'Lumens',
    salesEmail: 'sales@lumensled.example',
    supportEmail: 'support@lumensled.example',
    phone: '+91 20 4000 0000',
    whatsapp: '+91 98000 00000',
    addresses: [
      { id: 'ad-1', label: 'Head office & plant', lines: 'Plot 00, Chakan MIDC Phase II', city: 'Pune, Maharashtra 410501', phone: '+91 20 4000 0000' },
      { id: 'ad-2', label: 'Mumbai sales office', lines: '00 Business Centre, Andheri East', city: 'Mumbai, Maharashtra 400069', phone: '+91 22 4000 0000' },
      { id: 'ad-3', label: 'Delhi NCR sales office', lines: 'Unit 00, Udyog Vihar Phase IV', city: 'Gurugram, Haryana 122015', phone: '+91 124 400 0000' },
    ],
    social: {
      linkedin: 'https://www.linkedin.com/',
      youtube: 'https://www.youtube.com/',
      instagram: 'https://www.instagram.com/',
      x: 'https://x.com/',
    },
    defaultSeo: {
      metaTitle: 'Lumens LED | Commercial & Industrial LED Lighting, Made in India',
      metaDescription: 'BIS-certified LED panels, downlights, high bays, flood and street lights for offices, factories, warehouses and cities. Designed and manufactured in Pune.',
    },
    notificationEmails: ['sales@lumensled.example', 'ananya.iyer@lumensled.example'],
    stats: { years: 18, projects: 2400, cities: 140, products: 24 },
  }
}
