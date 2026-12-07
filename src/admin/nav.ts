import {
  Award,
  Boxes,
  Building2,
  Factory,
  FolderTree,
  Image,
  Inbox,
  LayoutDashboard,
  Newspaper,
  Settings,
  ShieldCheck,
  Users,
  BriefcaseBusiness,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
}

export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  { label: 'Overview', items: [{ label: 'Dashboard', to: '/admin', icon: LayoutDashboard }] },
  {
    label: 'Content',
    items: [
      { label: 'Blogs', to: '/admin/blogs', icon: Newspaper },
      { label: 'Media', to: '/admin/media', icon: Image },
    ],
  },
  {
    label: 'Catalogue',
    items: [
      { label: 'Products', to: '/admin/products', icon: Boxes },
      { label: 'Categories', to: '/admin/categories', icon: FolderTree },
    ],
  },
  {
    label: 'Company',
    items: [
      { label: 'Projects', to: '/admin/projects', icon: BriefcaseBusiness },
      { label: 'Clients', to: '/admin/clients', icon: Building2 },
      { label: 'Facilities', to: '/admin/facilities', icon: Factory },
      { label: 'Certifications', to: '/admin/certifications', icon: Award },
    ],
  },
  { label: 'Business', items: [{ label: 'Enquiries', to: '/admin/enquiries', icon: Inbox }] },
  {
    label: 'Administration',
    items: [
      { label: 'Users', to: '/admin/users', icon: Users },
      { label: 'Roles', to: '/admin/roles', icon: ShieldCheck },
      { label: 'Settings', to: '/admin/settings', icon: Settings },
    ],
  },
]

export const SECTION_LABELS: Record<string, string> = Object.fromEntries(
  NAV_GROUPS.flatMap((g) => g.items).map((i) => [i.to.replace('/admin/', '').replace('/admin', ''), i.label]),
)
