import { RESOURCES, type Permission, type Resource, type Role, type User } from '../types'
import { daysAgo, hoursAgo } from './time'

export function seedUsers(): User[] {
  return [
    { id: 'u-vikram', name: 'Vikram Desai', email: 'vikram.desai@lumensled.example', roleId: 'super_admin', active: true, lastLoginAt: hoursAgo(2), avatarColor: '#D42A1F', title: 'Head of Digital' },
    { id: 'u-rahul', name: 'Rahul Mehta', email: 'rahul.mehta@lumensled.example', roleId: 'admin', active: true, lastLoginAt: hoursAgo(20), avatarColor: '#4F8FD6', title: 'Marketing Manager' },
    { id: 'u-priya', name: 'Priya Nair', email: 'priya.nair@lumensled.example', roleId: 'editor', active: true, lastLoginAt: hoursAgo(5), avatarColor: '#D46A9F', title: 'Content Lead' },
    { id: 'u-ananya', name: 'Ananya Iyer', email: 'ananya.iyer@lumensled.example', roleId: 'sales', active: true, lastLoginAt: hoursAgo(1), avatarColor: '#3BA58B', title: 'Key Account Manager, West' },
    { id: 'u-karan', name: 'Karan Singh', email: 'karan.singh@lumensled.example', roleId: 'sales', active: false, lastLoginAt: daysAgo(34), avatarColor: '#8A6BD1', title: 'Sales Engineer, North' },
  ]
}

const all: Permission[] = ['read', 'write', 'delete', 'publish']
const grid = (fn: (r: Resource) => Permission[]) =>
  Object.fromEntries(RESOURCES.map((r) => [r, fn(r)])) as Record<Resource, Permission[]>

const CONTENT: Resource[] = ['Products', 'Categories', 'Blogs', 'Media', 'Projects', 'Clients', 'Facilities', 'Certifications']

export function seedRoles(): Role[] {
  return [
    { id: 'super_admin', name: 'Super Admin', description: 'Full access to everything, including users, roles and site settings.', permissions: grid(() => [...all]) },
    { id: 'admin', name: 'Admin', description: 'Manages content, catalogue and enquiries. Cannot change roles.', permissions: grid((r) => (r === 'Users' ? ['read'] : r === 'Settings' ? ['read', 'write'] : [...all])) },
    { id: 'editor', name: 'Editor', description: 'Creates and publishes website content and catalogue entries.', permissions: grid((r) => (CONTENT.includes(r) ? (r === 'Categories' ? ['read', 'write'] : ['read', 'write', 'publish']) : r === 'Enquiries' ? [] : [])) },
    { id: 'sales', name: 'Sales', description: 'Works the enquiry inbox: assigns, follows up and quotes. Reads the catalogue.', permissions: grid((r) => (r === 'Enquiries' ? ['read', 'write'] : r === 'Products' || r === 'Categories' ? ['read'] : [])) },
  ]
}
