import { seedBlogs } from './blogs'
import { PRODUCT_PACKSHOTS, seedCategories, seedProducts } from './catalogue'
import { seedCertifications, seedClients, seedFacilities, seedProjects, seedSettings, seedTestimonials } from './company'
import { FIRST_ENQUIRY_NUMBER, seedActivity, seedEnquiries } from './enquiries'
import { seedMedia } from './media'
import { seedRoles, seedUsers } from './people'

export function createSeed() {
  const enquiries = seedEnquiries()
  return {
    media: seedMedia(PRODUCT_PACKSHOTS),
    categories: seedCategories(),
    products: seedProducts(),
    blogs: seedBlogs(),
    enquiries,
    users: seedUsers(),
    roles: seedRoles(),
    projects: seedProjects(),
    clients: seedClients(),
    facilities: seedFacilities(),
    certifications: seedCertifications(),
    testimonials: seedTestimonials(),
    settings: seedSettings(),
    activity: seedActivity(),
    nextEnquiryNumber: FIRST_ENQUIRY_NUMBER + enquiries.length,
  }
}

export type SeedData = ReturnType<typeof createSeed>
