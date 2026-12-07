export type PublishStatus = 'draft' | 'published'

export interface Seo {
  metaTitle: string
  metaDescription: string
  shareImageId: string | null
  noIndex: boolean
}

export interface Category {
  id: string
  name: string
  slug: string
  parentId: string | null
  description: string
  imageId: string | null
  sortOrder: number
  seo: Seo
}

export type SpecGroupName = 'Electrical' | 'Optical' | 'Physical' | string

export interface SpecRow {
  id: string
  label: string
  value: string
  unit: string
}

export interface SpecGroup {
  id: string
  name: SpecGroupName
  rows: SpecRow[]
}

export interface ProductImage {
  mediaId: string
  alt: string
}

export type DocumentType = 'Datasheet' | 'Brochure' | 'Installation guide' | 'Certificate' | 'IES file'

export interface ProductDocument {
  id: string
  mediaId: string
  type: DocumentType
  title: string
}

export interface Product {
  id: string
  name: string
  slug: string
  sku: string
  categoryId: string
  shortDescription: string
  description: string // HTML
  images: ProductImage[]
  specGroups: SpecGroup[]
  documents: ProductDocument[]
  applications: string[]
  relatedIds: string[]
  seo: Seo
  status: PublishStatus
  featured: boolean
  sortOrder: number
  /** Headline figures shown on cards; derived from specs when editing */
  wattage: number
  lumens: number
  cct: string
  createdAt: string
  updatedAt: string
}

export interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string // HTML
  coverId: string | null
  tags: string[]
  authorId: string
  status: PublishStatus
  publishedAt: string | null
  readMinutes: number
  seo: Seo
  createdAt: string
  updatedAt: string
}

export type MediaKind = 'image' | 'pdf'

export interface MediaItem {
  id: string
  kind: MediaKind
  name: string
  url: string
  alt: string
  size: number // bytes
  width?: number
  height?: number
  uploadedAt: string
  uploadedBy: string
}

export type EnquiryStatus = 'new' | 'in_progress' | 'quoted' | 'closed' | 'spam'
export type EnquiryType = 'product' | 'general'

export type EnquiryEventKind = 'received' | 'status' | 'assigned' | 'note' | 'followup'

export interface EnquiryEvent {
  id: string
  kind: EnquiryEventKind
  at: string
  byUserId: string | null
  text?: string
  from?: string
  to?: string
}

export interface Enquiry {
  id: string
  number: string
  name: string
  email: string
  phone: string
  company: string
  city: string
  message: string
  type: EnquiryType
  productId: string | null
  source: 'Product page' | 'Contact page' | 'Quote request'
  status: EnquiryStatus
  assigneeId: string | null
  followUpAt: string | null
  receivedAt: string
  timeline: EnquiryEvent[]
}

export type RoleId = 'super_admin' | 'admin' | 'editor' | 'sales'

export interface User {
  id: string
  name: string
  email: string
  roleId: RoleId
  active: boolean
  lastLoginAt: string | null
  avatarColor: string
  title: string
}

export type Permission = 'read' | 'write' | 'delete' | 'publish'

export const RESOURCES = [
  'Products',
  'Categories',
  'Blogs',
  'Media',
  'Projects',
  'Clients',
  'Facilities',
  'Certifications',
  'Enquiries',
  'Users',
  'Settings',
] as const
export type Resource = (typeof RESOURCES)[number]

export interface Role {
  id: RoleId
  name: string
  description: string
  permissions: Record<Resource, Permission[]>
}

export interface Project {
  id: string
  title: string
  slug: string
  clientName: string
  location: string
  sector: 'Office' | 'Industrial' | 'Warehouse' | 'Street & Infrastructure' | 'Retail' | 'Hospitality'
  year: number
  summary: string
  description: string
  imageIds: string[]
  productIds: string[]
  highlights: { label: string; value: string }[]
  status: PublishStatus
  featured: boolean
  sortOrder: number
}

export interface Client {
  id: string
  name: string
  sector: string
  logoText: string
  quote: string | null
  quoteBy: string | null
  quoteRole: string | null
  status: PublishStatus
  sortOrder: number
}

export interface Facility {
  id: string
  name: string
  kind: 'Manufacturing' | 'R&D'
  location: string
  areaSqft: number
  summary: string
  imageIds: string[]
  capabilities: string[]
  status: PublishStatus
  sortOrder: number
}

export interface Certification {
  id: string
  name: string
  issuer: string
  number: string
  year: number
  kind: 'Certification' | 'Award'
  description: string
  status: PublishStatus
  sortOrder: number
}

export interface Testimonial {
  id: string
  quote: string
  name: string
  role: string
  company: string
}

export interface Address {
  id: string
  label: string
  lines: string
  city: string
  phone: string
}

export interface SiteSettings {
  siteName: string
  tagline: string
  logoText: string
  salesEmail: string
  supportEmail: string
  phone: string
  whatsapp: string
  addresses: Address[]
  social: { linkedin: string; youtube: string; instagram: string; x: string }
  defaultSeo: { metaTitle: string; metaDescription: string }
  notificationEmails: string[]
  stats: { years: number; plants: number; workforce: number; dailyOutput: number }
}

export interface ActivityItem {
  id: string
  at: string
  userId: string
  verb: string
  target: string
  link?: string
}
