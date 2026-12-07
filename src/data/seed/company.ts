import type { Certification, Client, Facility, Project, SiteSettings, Testimonial } from '../types'

/** Not stated on the live site. Pages hide a year or area of 0 instead of showing an invented figure. */
export const UNKNOWN = 0

/** "Our Work" installations from lumensled.co.in. Descriptions are based on the project photos. */
export function seedProjects(): Project[] {
  return [
    {
      id: 'pr-infosys-bhubaneswar', title: 'Infosys campus, Bhubaneswar', slug: 'infosys-bhubaneswar',
      clientName: 'Infosys', location: 'Bhubaneswar, Odisha', sector: 'Office', year: UNKNOWN,
      summary: 'Hexagon moon lights arranged in a honeycomb pattern across a large open hall.',
      description: '<p>For this Infosys space in Bhubaneswar, Lumens LED supplied hexagonal moon lights that tile into a continuous honeycomb across the ceiling, giving even, glare-free light and a distinctive look for a high-traffic hall.</p>',
      imageIds: ['ls-project-infosys', 'ls-cat-indoor'], productIds: ['p-ar-hx-48w', 'p-ar-geo-60w'],
      highlights: [{ label: 'Client', value: 'Infosys' }, { label: 'City', value: 'Bhubaneswar' }, { label: 'Fixture', value: 'Hexa moon' }],
      status: 'published', featured: true, sortOrder: 1,
    },
    {
      id: 'pr-amul-macho-kolkata', title: 'Amul Macho plant, Kolkata', slug: 'amul-macho-kolkata',
      clientName: 'Amul Macho', location: 'Kolkata, West Bengal', sector: 'Industrial', year: UNKNOWN,
      summary: 'Continuous linear lighting over a production floor for bright, uniform task light.',
      description: '<p>At the Amul Macho facility in Kolkata, rows of Lumens linear luminaires run the length of the production floor, giving uniform light on work tables and keeping maintenance simple.</p>',
      imageIds: ['ls-project-amul', 'ls-factory-floor'], productIds: ['p-ln-ll-40w', 'p-in-bt-40w'],
      highlights: [{ label: 'Client', value: 'Amul Macho' }, { label: 'City', value: 'Kolkata' }, { label: 'Fixture', value: 'Linear' }],
      status: 'published', featured: true, sortOrder: 2,
    },
    {
      id: 'pr-symega-bangalore', title: 'Symega office, Bangalore', slug: 'symega-bangalore',
      clientName: 'Symega', location: 'Bangalore, Karnataka', sector: 'Office', year: UNKNOWN,
      summary: 'Triangle moon lights forming a geometric feature ceiling.',
      description: '<p>Triangle moon lights from Lumens LED create a geometric feature ceiling at Symega in Bangalore, combining general lighting with a strong architectural statement.</p>',
      imageIds: ['ls-project-symega'], productIds: ['p-ar-tr-36w', 'p-lp-el-22-36w'],
      highlights: [{ label: 'Client', value: 'Symega' }, { label: 'City', value: 'Bangalore' }, { label: 'Fixture', value: 'Triangle moon' }],
      status: 'published', featured: true, sortOrder: 3,
    },
    {
      id: 'pr-marvel-bangalore', title: 'Marvel workspace, Bangalore', slug: 'marvel-bangalore',
      clientName: 'Marvel', location: 'Bangalore, Karnataka', sector: 'Office', year: UNKNOWN,
      summary: 'Linear slot lighting and downlights for a contemporary breakout lounge.',
      description: '<p>Slim linear lights set into a slatted ceiling, with downlights over the seating, give Marvel’s Bangalore breakout lounge a warm, relaxed feel.</p>',
      imageIds: ['ls-project-marvel'], productIds: ['p-ln-le-36w', 'p-dl-rc-15w'],
      highlights: [{ label: 'Client', value: 'Marvel' }, { label: 'City', value: 'Bangalore' }, { label: 'Fixture', value: 'Linear + downlight' }],
      status: 'published', featured: false, sortOrder: 4,
    },
    {
      id: 'pr-schunk-bangalore', title: 'Schunk facility, Bangalore', slug: 'schunk-bangalore',
      clientName: 'Schunk', location: 'Bangalore, Karnataka', sector: 'Industrial', year: UNKNOWN,
      summary: 'Industrial battens for an open shop floor ready for fit-out.',
      description: '<p>For Schunk’s Bangalore facility, Lumens LED industrial battens provide bright, even light across an open shop floor, ready for machinery and fit-out.</p>',
      imageIds: ['ls-project-schunk'], productIds: ['p-in-bt-40w', 'p-hb-lin-120w'],
      highlights: [{ label: 'Client', value: 'Schunk' }, { label: 'City', value: 'Bangalore' }, { label: 'Fixture', value: 'Industrial batten' }],
      status: 'published', featured: false, sortOrder: 5,
    },
  ]
}

/** Clients named on the live About and Customers pages. */
export function seedClients(): Client[] {
  const rows: [string, string][] = [
    ['Infosys', 'IT services'],
    ['BYJU’S', 'Education'],
    ['Bosch', 'Engineering'],
    ['American Express', 'Financial services'],
    ['Flipkart', 'E-commerce'],
    ['Cognizant', 'IT services'],
    ['Aditya Birla Group', 'Conglomerate'],
    ['Toyota', 'Automotive'],
    ['Samsung', 'Electronics'],
    ['Siemens', 'Engineering'],
    ['Schunk', 'Industrial'],
    ['Amul Macho', 'Apparel manufacturing'],
    ['Daicel', 'Chemicals'],
    ['Sobha', 'Real estate'],
    ['Prestige Group', 'Real estate'],
    ['Bagmane', 'Real estate'],
  ]
  return rows.map(([name, sector], i) => ({
    id: `cl-${i + 1}`,
    name,
    sector,
    logoText: name,
    quote: null,
    quoteBy: null,
    quoteRole: null,
    status: 'published',
    sortOrder: i + 1,
  }))
}

/** The six plants listed on the live Facilities page. */
export function seedFacilities(): Facility[] {
  const common = ['Lighting products', 'Sheet metal components', 'Supply to major OEM customers']
  return [
    {
      id: 'f-aircon', name: 'Lumens Aircon Pvt Ltd', kind: 'Manufacturing', location: 'Hoskote, Bangalore', areaSqft: UNKNOWN,
      summary: 'Manufacturing unit of the Lumens Group, started in 2007 in Bangalore. Makes lighting products, control panels, cable trays, furniture and sheet metal components for major OEM customers.',
      imageIds: ['ls-plant-1', 'ls-factory-floor'],
      capabilities: [...common, 'Control panels', 'Cable trays and raceways', 'Modular furniture'],
      status: 'published', sortOrder: 1,
    },
    {
      id: 'f-kc-fixtures', name: 'K C Fixtures', kind: 'Manufacturing', location: 'Daman', areaSqft: UNKNOWN,
      summary: 'Manufacturing unit of the Lumens Group, started in 1998 in Daman. Makes lighting products, drivers, solar battery boxes, electronic ballasts and sheet metal components.',
      imageIds: ['ls-plant-2'],
      capabilities: [...common, 'LED drivers', 'Solar battery boxes', 'Electronic ballasts'],
      status: 'published', sortOrder: 2,
    },
    {
      id: 'f-lumens-industries', name: 'Lumens Industries', kind: 'Manufacturing', location: 'Daman', areaSqft: UNKNOWN,
      summary: 'Manufacturing unit of the Lumens Group, started in 2008 in Daman, dedicated to lighting products and sheet metal components.',
      imageIds: ['ls-plant-3'],
      capabilities: common,
      status: 'published', sortOrder: 3,
    },
    {
      id: 'f-lumtech', name: 'Lumtech', kind: 'Manufacturing', location: 'Hoskote, Bangalore', areaSqft: UNKNOWN,
      summary: 'Manufacturing unit of the Lumens Group, started in 2017 in Bangalore, producing corrugated cartons for packaging.',
      imageIds: ['ls-plant-4'],
      capabilities: ['Corrugated cartons', 'Packaging for Lumens products'],
      status: 'published', sortOrder: 4,
    },
    {
      id: 'f-aircon-2', name: 'Lumens Aircon Unit-2', kind: 'Manufacturing', location: 'Bangalore', areaSqft: UNKNOWN,
      summary: 'Second Lumens Aircon unit, adding capacity for lighting and sheet metal production.',
      imageIds: ['ls-plant-5'],
      capabilities: common,
      status: 'published', sortOrder: 5,
    },
    {
      id: 'f-aircon-vapi', name: 'Lumens Aircon Vapi', kind: 'Manufacturing', location: 'Vapi, Gujarat', areaSqft: UNKNOWN,
      summary: 'Lumens Aircon unit in Vapi, serving customers in western India.',
      imageIds: ['ls-plant-6'],
      capabilities: common,
      status: 'published', sortOrder: 6,
    },
  ]
}

export function seedCertifications(): Certification[] {
  const rows: Omit<Certification, 'id' | 'status' | 'sortOrder'>[] = [
    { name: 'BIS certification', issuer: 'Bureau of Indian Standards', number: 'R-XXXXXXXX (sample)', year: UNKNOWN, kind: 'Certification', description: 'All Lumens LED products are BIS certified.' },
    { name: 'ISO 9001 quality management', issuer: 'TÜV NORD', number: 'Certificate no. (sample)', year: UNKNOWN, kind: 'Certification', description: 'Quality management system covering manufacture and supply of lighting fixtures.' },
    { name: 'ISO certified plants', issuer: 'TÜV NORD', number: 'Certificate no. (sample)', year: UNKNOWN, kind: 'Certification', description: 'Lumens Aircon, K C Fixtures and Lumens Industries each hold ISO certification.' },
    { name: 'Industry award', issuer: 'Presented by Union Ministers', number: '—', year: UNKNOWN, kind: 'Award', description: 'Received from Union Minister Mr D. V. Sadananda Gowda, Union Minister Mr Nitin Gadkari and Mumbai MP Mr Gopal Shetty.' },
  ]
  return rows.map((r, i) => ({ ...r, id: `ce-${i + 1}`, status: 'published', sortOrder: i + 1 }))
}

/** No customer quotes are published on the live site, so these are anonymised samples. */
export function seedTestimonials(): Testimonial[] {
  return [
    { id: 't1', quote: 'Delivery was on schedule and the fittings went in without a single return. Their service team was on site whenever we needed them.', name: 'Facilities Manager', role: 'IT campus', company: 'Bangalore' },
    { id: 't2', quote: 'Lumens built the luminaires to our ceiling layout instead of asking us to change the design. The finish matches the drawings.', name: 'Project Architect', role: 'Commercial developer', company: 'Bangalore' },
    { id: 't3', quote: 'The clean-room fittings passed our audits first time, and replacements arrive quickly.', name: 'Engineering Head', role: 'Pharmaceutical plant', company: 'Daman' },
  ]
}

/** Contact details from the live Contact page. */
export function seedSettings(): SiteSettings {
  return {
    siteName: 'Lumens LED',
    tagline: 'Enlighten your world with Lumens',
    logoText: 'Lumens',
    salesEmail: 'sales.cp@lumensindia.com',
    supportEmail: 'bns@lumensindia.com',
    phone: '+91 80 2797 1138',
    whatsapp: '+91 99801 53377',
    addresses: [
      { id: 'ad-1', label: 'Lumens Aircon Pvt Ltd (head office)', lines: 'Plot No. 5C, KIADB, Hoskote Industrial Area, Hoskote Taluka', city: 'Bangalore 562 114, Karnataka', phone: '+91 80 2797 1138' },
    ],
    social: {
      linkedin: 'https://www.linkedin.com/',
      youtube: 'https://youtu.be/5ViFSdus9Yw',
      instagram: 'https://www.instagram.com/',
      x: 'https://twitter.com/',
    },
    defaultSeo: {
      metaTitle: 'Lumens LED | LED Lighting Manufacturer, Bangalore',
      metaDescription: 'Lumens LED, part of the 45-year-old Lumens Group, manufactures indoor, outdoor, industrial, facade and clean-room LED lighting in six plants across India.',
    },
    notificationEmails: ['sales.cp@lumensindia.com', 'bns@lumensindia.com'],
    stats: { years: 45, plants: 6, workforce: 1000, dailyOutput: 20000 },
  }
}
