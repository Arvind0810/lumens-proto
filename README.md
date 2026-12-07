# Lumens LED: website and admin prototype

A clickable, presentation-ready prototype for **Lumens LED**, an Indian LED lighting manufacturer. It has two parts in one app:

- **Public website** at `/`: home, products, product detail, projects, clients, facilities, about, blogs and contact.
- **Admin dashboard** at `/admin`: dashboard, enquiries, products, categories, blogs, media, company pages, users, roles and settings.

This is a client demo, not production code. There is no backend and no real authentication. All data is mock data kept in the browser (Zustand, saved to `localStorage`), so changes made in the admin show up on the website straight away.

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # type-check + production build into dist/
pnpm preview    # serve the production build
```

On static hosting, rewrite every path to `index.html`, because the app uses client-side routing.

## Demo script

1. **Visitor enquiry.** Open `/`, click a product in the featured carousel, and submit **Enquire about this product**. You get a number like `ENQ-000042`.
2. **Handle it in the admin.** Open `/admin` and sign in. Any email and password work; the default is Vikram Desai, Super Admin. The new enquiry is at the top of **Recent enquiries** and the **Enquiries** inbox. Open it, then:
   - assign it to a teammate
   - add a note
   - set the status to **Quoted**, with an optional note
   - pick a follow-up date

   The activity timeline updates live.
3. **Edit a product.** In **Products**, open one (for example *2×2 Troffer*). Change the name, add a row under **Specifications**, and switch on **Featured**. Then click **Save & publish**. On the home page, the product now appears in the featured carousel.
4. **Publish a blog post.** In **Blogs**, open the draft *Planning lighting for a new manufacturing plant* (or write a new post) and click **Publish**. It now appears first in **Latest insights** on the home page.

To start over, open the user menu (top right) and choose **Reset demo data**.

## Sample content

Company facts, products, photography, plants, history, leadership and contact details come from the live site, lumensled.co.in. Images are self-hosted in `public/live/`. The live site lists products without specifications, so every spec is an indicative value for the product type. Product pages say so, and the values should be checked against Lumens datasheets. A dashed **SAMPLE** badge marks content that is still a placeholder: certificate numbers, testimonial quotes and the WhatsApp number. Demo admin users use the reserved `.example` email domain. Product photos are Unsplash images that load over the internet; if they fail to load, a warm gradient placeholder is shown instead. Product "studio" images are drawn in code (`src/data/product-art.ts`).

## Tech

Vite + React 19 + TypeScript, React Router, Tailwind CSS 4, shadcn-style components on Radix UI, lucide-react, Zustand (persisted), Recharts, TipTap, dnd-kit, sonner, and Geist / Geist Mono fonts.

| Path | What's there |
|---|---|
| `src/data/types.ts` | Domain types |
| `src/data/seed/` | Seed data: 5 categories with subcategories, 47 products, 5 projects, 16 clients, 6 plants and 4 certifications (from the live site), plus demo data: 8 blog posts, 25 enquiries, 5 users and 4 roles |
| `src/store/demo-store.ts` | Single client-side store: create/update/delete, enquiry workflow, activity log, reset |
| `src/site/` | Public website |
| `src/admin/` | Admin shell, pages and shared admin components |
| `src/components/ui/` | UI primitives |
