import type { ActivityItem, Enquiry, EnquiryEvent, EnquiryStatus } from '../types'
import { daysAgo, daysFromNow, hoursAgo } from './time'

/** First seeded number; the next live submission becomes ENQ-000042. */
export const FIRST_ENQUIRY_NUMBER = 17

export const formatEnquiryNumber = (n: number) => `ENQ-${String(n).padStart(6, '0')}`

interface EnquirySeed {
  name: string
  company: string
  city: string
  productId: string | null
  message: string
  status: EnquiryStatus
  assigneeId: string | null
  /** days ago received */
  ago: number
  /** follow-up offset from today in days; negative = overdue */
  follow?: number
  note?: string
  source?: Enquiry['source']
}

const ROWS: EnquirySeed[] = [
  { name: 'Sanjay Kulkarni', company: 'Westline Logistics', city: 'Bhiwandi', productId: 'p-hb-ufo-150w', status: 'quoted', assigneeId: 'u-ananya', ago: 58, follow: -6, note: 'Sent revised quote for 220 units, phase 2 (Warehouse B). Waiting on PO.', message: 'We are planning phase 2 of our high bay retrofit for Warehouse B, roughly 220 fittings at 11 m mounting height. Please share pricing for 150 W with 90° optics and occupancy sensors.' },
  { name: 'Farhan Shaikh', company: 'Konkan Ports & Terminals', city: 'Ratnagiri', productId: 'p-fl-ar-200w', status: 'closed', assigneeId: 'u-ananya', ago: 57, note: 'PO received for 48 units. Handed over to projects team.', message: 'Need 200 W floodlights for the container yard with marine-grade hardware. Salt spray exposure is high. Can you confirm the coating spec?' },
  { name: 'Lakshmi Narayan', company: 'Greenfield Schools Trust', city: 'Chennai', productId: 'p-lp-600-36w', status: 'closed', assigneeId: 'u-karan', ago: 52, note: 'Lost to a lower-priced competitor quote. Keep in touch for the next campus.', message: 'We are refurbishing 60 classrooms across three campuses. Looking for flicker-free 2×2 panels. Do you offer an education discount?' },
  { name: 'Deepak Agarwal', company: 'Indus Pharma Park', city: 'Ahmedabad', productId: 'p-hb-lin-120w', status: 'quoted', assigneeId: 'u-ananya', ago: 49, follow: -3, message: 'Require cleanroom-compatible linear fixtures for a new packaging block. IP65 minimum and easy to wipe down. Please share the datasheet and lead time.' },
  { name: 'Spam Bot', company: 'SEO Rank Pro', city: '—', productId: null, status: 'spam', assigneeId: null, ago: 46, source: 'Contact page', message: 'We can put your website on page 1 of Google in 7 days, guaranteed! Reply for our packages.' },
  { name: 'Ritu Malhotra', company: 'Saffron Malls', city: 'Gurugram', productId: 'p-st-pr-rc-20w', status: 'in_progress', assigneeId: 'u-rahul', ago: 44, follow: -2, note: 'Site visit done. Measuring corridor lengths for profile runs.', message: 'Our mall corridors need continuous linear lighting, about 1.4 km in total. Can your team visit the site and propose a layout?' },
  { name: 'Mohammed Irfan', company: 'Deccan Cold Chain', city: 'Hyderabad', productId: 'p-hb-ufo-100w', status: 'quoted', assigneeId: 'u-ananya', ago: 41, follow: 2, message: 'Looking for high bays rated for -25 °C cold rooms, 8 m height, approx 90 units. Do your drivers have a cold-start rating?' },
  { name: 'Anjali Verma', company: 'Studio Verma Architects', city: 'New Delhi', productId: 'p-dl-trk-20w', status: 'closed', assigneeId: 'u-karan', ago: 39, note: 'Samples delivered and approved. Order placed via distributor.', message: 'Specifying track lighting for a jewellery boutique. Need CRI 95+ and a narrow 15° beam. Can we get two samples for a mock-up?' },
  { name: 'Prakash Rao', company: 'Metroline Infra', city: 'Bengaluru', productId: 'p-sl-hw-150w', status: 'in_progress', assigneeId: 'u-rahul', ago: 38, follow: -1, message: 'Tender requirement: 1,200 highway luminaires with 20 kV SPD and 7-year warranty. Please share compliance documents (IS 10322, LM-80).' },
  { name: 'Neha Bhatt', company: 'Bhatt Interiors', city: 'Surat', productId: null, status: 'closed', assigneeId: 'u-ananya', ago: 36, source: 'Contact page', note: 'Referred to Surat channel partner.', message: 'Do you have a dealer in Surat? I do residential and small office projects and would like to stock your downlights.' },
  { name: 'Arjun Menon', company: 'Coral Bay Resorts', city: 'Goa', productId: 'p-st-nf-8w', status: 'quoted', assigneeId: 'u-ananya', ago: 29, follow: 5, message: 'Need 300 m of warm white neon flex for landscape outlines near the pool. Must be IP67 and UV stable.' },
  { name: 'Kavita Joshi', company: 'Sahyadri Auto Components', city: 'Pune', productId: 'p-hb-lin-120w', status: 'in_progress', assigneeId: 'u-rahul', ago: 26, follow: -4, note: 'Customer asked for DIALux report before approval.', message: 'Expanding our paint shop. Need high-CRI linear high bays similar to the previous install, about 140 units.' },
  { name: 'Suresh Pillai', company: 'Pillai Builders', city: 'Kochi', productId: 'p-sl-sol-40w', status: 'new', assigneeId: null, ago: 22, message: 'We need solar street lights for an internal road in a gated township, about 1.8 km. How many poles would you recommend?' },
  { name: 'Harpreet Gill', company: 'Gill Agro Foods', city: 'Ludhiana', productId: 'p-hb-ufo-150w', status: 'in_progress', assigneeId: 'u-karan', ago: 21, follow: 1, message: 'Warehouse for grain storage, 10 m height. Looking for dust-proof high bays. Please share a quote for 64 nos.' },
  { name: 'Nisha Kapoor', company: 'Thread & Loom Retail', city: 'Bengaluru', productId: 'p-dl-trk-20w', status: 'quoted', assigneeId: 'u-ananya', ago: 17, follow: 3, message: 'Rolling out 6 new stores in Q1. Same track spot spec as before. Can you hold pricing from the last order?' },
  { name: 'Tarun Bose', company: 'Eastern Rail Sidings', city: 'Kolkata', productId: 'p-fl-sp-400w', status: 'new', assigneeId: null, ago: 14, message: 'Need floodlights for a rail siding and loading platform, about 400 m long. Night operations, so we need good uniformity.' },
  { name: 'Spam Sender', company: 'Crypto Wallet Promo', city: '—', productId: null, status: 'spam', assigneeId: null, ago: 12, source: 'Contact page', message: 'Claim your free tokens now, limited airdrop for businesses!!!' },
  { name: 'Meenakshi Sundaram', company: 'Sundaram Textiles', city: 'Coimbatore', productId: 'p-lp-bl-600-45w', status: 'in_progress', assigneeId: 'u-ananya', ago: 10, follow: -1, message: 'Replacing T5 tube lights in our weaving shed office. About 180 panels. What is the price for 45 W backlit?' },
  { name: 'Ajay Thakur', company: 'Himalaya Hotels', city: 'Shimla', productId: 'p-dl-cob-18w', status: 'new', assigneeId: 'u-karan', ago: 9, follow: 0, message: 'Renovating 64 rooms and the lobby. We want warm 2700 K downlights with good colour. Can you share options?' },
  { name: 'Pooja Reddy', company: 'Reddy Hospitals', city: 'Vijayawada', productId: 'p-lp-600-40w-tw', status: 'new', assigneeId: null, ago: 6, message: 'For a new 120-bed hospital, interested in tunable white panels for wards and ICU. Do you support DALI integration with our BMS?' },
  { name: 'Rohit Saxena', company: 'Saxena Warehousing', city: 'Indore', productId: null, status: 'new', assigneeId: null, ago: 5, source: 'Quote request', message: 'Need a complete lighting quote for a new 60,000 sq ft warehouse, including the yard and offices. Drawings attached via email.' },
  { name: 'Fatima Khan', company: 'Khan Electricals', city: 'Lucknow', productId: null, status: 'new', assigneeId: null, ago: 3, source: 'Contact page', message: 'We are an electrical contractor and would like to become an authorised installer for UP. Please share the partner programme details.' },
  { name: 'Gaurav Jain', company: 'Jain Logistics Park', city: 'Nagpur', productId: 'p-hb-ufo-200w-ms', status: 'new', assigneeId: 'u-ananya', ago: 2, message: 'Interested in the sensor high bays for a 14 m logistics shed. Can you send the occupancy sensor coverage pattern?' },
  { name: 'Sneha Kulkarni', company: 'Pune Municipal Ward Office (sample)', city: 'Pune', productId: 'p-sl-ur-90w-nema', status: 'new', assigneeId: null, ago: 1, message: 'Ward office is planning a pilot of 150 smart street lights. Please share CCMS compatibility and an indicative cost.' },
  { name: 'Vivek Choudhary', company: 'Choudhary Sports Academy', city: 'Jaipur', productId: 'p-fl-sp-400w', status: 'new', assigneeId: null, ago: 0, message: 'Lighting two cricket practice nets and a football turf. Need a quote with a lux plan for evening training.' },
]

const PHONE_PREFIX = ['98', '97', '99', '96', '93', '88', '91', '70']

function buildTimeline(r: EnquirySeed, receivedAt: string, idx: number): EnquiryEvent[] {
  const ev: EnquiryEvent[] = [{ id: `ev-${idx}-0`, kind: 'received', at: receivedAt, byUserId: null, text: r.source ?? 'Product page' }]
  const step = (d: number) => daysAgo(Math.max(0, r.ago - d), 12 + (d % 5), 15)
  if (r.assigneeId) ev.push({ id: `ev-${idx}-1`, kind: 'assigned', at: step(0.2), byUserId: 'u-rahul', to: r.assigneeId })
  if (r.status !== 'new') {
    ev.push({ id: `ev-${idx}-2`, kind: 'status', at: step(1), byUserId: r.assigneeId ?? 'u-rahul', from: 'new', to: r.status === 'spam' ? 'spam' : 'in_progress' })
  }
  if (r.status === 'quoted' || r.status === 'closed') {
    ev.push({ id: `ev-${idx}-3`, kind: 'status', at: step(4), byUserId: r.assigneeId, from: 'in_progress', to: 'quoted' })
  }
  if (r.status === 'closed') {
    ev.push({ id: `ev-${idx}-4`, kind: 'status', at: step(9), byUserId: r.assigneeId, from: 'quoted', to: 'closed' })
  }
  if (r.note) ev.push({ id: `ev-${idx}-5`, kind: 'note', at: step(Math.min(r.ago, 5)), byUserId: r.assigneeId, text: r.note })
  if (r.follow !== undefined) ev.push({ id: `ev-${idx}-6`, kind: 'followup', at: step(Math.min(r.ago, 2)), byUserId: r.assigneeId, to: daysFromNow(r.follow) })
  return ev.sort((a, b) => a.at.localeCompare(b.at))
}

export function seedEnquiries(): Enquiry[] {
  return ROWS.map((r, i): Enquiry => {
    const receivedAt = r.ago === 0 ? hoursAgo(3) : daysAgo(r.ago, 9 + (i % 8), (i * 7) % 60)
    const first = r.name.split(' ')[0].toLowerCase()
    const domain = r.company.toLowerCase().replace(/\(sample\)/, '').replace(/[^a-z]+/g, '').slice(0, 14)
    return {
      id: `e-${i + 1}`,
      number: formatEnquiryNumber(FIRST_ENQUIRY_NUMBER + i),
      name: r.name,
      email: `${first}@${domain || 'example'}.example`,
      phone: `+91 ${PHONE_PREFIX[i % PHONE_PREFIX.length]}${String(100 + i * 37).slice(-3)} ${String(10000 + i * 4111).slice(-5)}`,
      company: r.company,
      city: r.city,
      message: r.message,
      type: r.productId ? 'product' : 'general',
      productId: r.productId,
      source: r.source ?? (r.productId ? 'Product page' : 'Contact page'),
      status: r.status,
      assigneeId: r.assigneeId,
      followUpAt: r.follow !== undefined ? daysFromNow(r.follow) : null,
      receivedAt,
      timeline: buildTimeline(r, receivedAt, i),
    }
  }).reverse()
}

export function seedActivity(): ActivityItem[] {
  return [
    { id: 'ac-1', at: hoursAgo(1.5), userId: 'u-ananya', verb: 'added a note on', target: 'ENQ-000031', link: '/admin/enquiries/e-15' },
    { id: 'ac-2', at: hoursAgo(5), userId: 'u-priya', verb: 'published', target: 'Slim Panel 36W', link: '/admin/products/p-lp-600-36w' },
    { id: 'ac-3', at: hoursAgo(9), userId: 'u-rahul', verb: 'assigned ENQ-000039 to', target: 'Ananya Iyer', link: '/admin/enquiries/e-23' },
    { id: 'ac-4', at: hoursAgo(26), userId: 'u-priya', verb: 'published blog post', target: 'Metal halide to LED: a retrofit playbook for warehouses', link: '/admin/blogs/b-1' },
    { id: 'ac-5', at: hoursAgo(30), userId: 'u-vikram', verb: 'updated site settings', target: 'Enquiry notifications', link: '/admin/settings' },
    { id: 'ac-6', at: hoursAgo(50), userId: 'u-priya', verb: 'uploaded', target: '3 images to Media', link: '/admin/media' },
    { id: 'ac-7', at: hoursAgo(74), userId: 'u-rahul', verb: 'marked as featured', target: 'UFO High Bay 150W', link: '/admin/products/p-hb-ufo-150w' },
  ]
}
