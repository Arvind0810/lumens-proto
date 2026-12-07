import { createBrowserRouter, Navigate } from 'react-router'
import SiteLayout from '@/site/SiteLayout'
import HomePage from '@/site/pages/Home'
import ProductsPage from '@/site/pages/Products'
import ProductDetailPage from '@/site/pages/ProductDetail'
import ProjectsPage from '@/site/pages/Projects'
import ProjectDetailPage from '@/site/pages/ProjectDetail'
import ClientsPage from '@/site/pages/Clients'
import FacilitiesPage from '@/site/pages/Facilities'
import AboutPage from '@/site/pages/About'
import BlogsPage from '@/site/pages/Blogs'
import BlogDetailPage from '@/site/pages/BlogDetail'
import ContactPage from '@/site/pages/Contact'
import NotFoundPage from '@/site/pages/NotFound'
import AdminLayout from '@/admin/AdminLayout'
import AdminLogin from '@/admin/Login'
import AdminDashboard from '@/admin/pages/Dashboard'
import AdminProducts from '@/admin/pages/Products'
import AdminProductEdit from '@/admin/pages/ProductEdit'
import AdminCategories from '@/admin/pages/Categories'
import AdminBlogs from '@/admin/pages/Blogs'
import AdminBlogEdit from '@/admin/pages/BlogEdit'
import AdminMedia from '@/admin/pages/Media'
import AdminEnquiries from '@/admin/pages/Enquiries'
import AdminEnquiryDetail from '@/admin/pages/EnquiryDetail'
import AdminProjects from '@/admin/pages/Projects'
import AdminProjectEdit from '@/admin/pages/ProjectEdit'
import AdminClients from '@/admin/pages/Clients'
import AdminFacilities from '@/admin/pages/Facilities'
import AdminCertifications from '@/admin/pages/Certifications'
import AdminUsers from '@/admin/pages/Users'
import AdminRoles from '@/admin/pages/Roles'
import AdminSettings from '@/admin/pages/Settings'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <SiteLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'products/:slug', element: <ProductDetailPage /> },
      { path: 'projects', element: <ProjectsPage /> },
      { path: 'projects/:slug', element: <ProjectDetailPage /> },
      { path: 'clients', element: <ClientsPage /> },
      { path: 'facilities', element: <FacilitiesPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'blogs', element: <BlogsPage /> },
      { path: 'blogs/:slug', element: <BlogDetailPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  { path: '/admin/login', element: <AdminLogin /> },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: 'products', element: <AdminProducts /> },
      { path: 'products/new', element: <AdminProductEdit /> },
      { path: 'products/:id', element: <AdminProductEdit /> },
      { path: 'categories', element: <AdminCategories /> },
      { path: 'blogs', element: <AdminBlogs /> },
      { path: 'blogs/new', element: <AdminBlogEdit /> },
      { path: 'blogs/:id', element: <AdminBlogEdit /> },
      { path: 'media', element: <AdminMedia /> },
      { path: 'enquiries', element: <AdminEnquiries /> },
      { path: 'enquiries/:id', element: <AdminEnquiryDetail /> },
      { path: 'projects', element: <AdminProjects /> },
      { path: 'projects/new', element: <AdminProjectEdit /> },
      { path: 'projects/:id', element: <AdminProjectEdit /> },
      { path: 'clients', element: <AdminClients /> },
      { path: 'facilities', element: <AdminFacilities /> },
      { path: 'certifications', element: <AdminCertifications /> },
      { path: 'users', element: <AdminUsers /> },
      { path: 'roles', element: <AdminRoles /> },
      { path: 'settings', element: <AdminSettings /> },
      { path: '*', element: <Navigate to="/admin" replace /> },
    ],
  },
])
