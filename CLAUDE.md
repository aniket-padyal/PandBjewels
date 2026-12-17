# CLAUDE.md

## Project

Wholesale (bulk lot) catalogue website for an imitation jewellery business in India.
The business starts by selling in India, and the main goal is to EXPORT out of India later.

Buyers will not pay online for a big lot from a seller they don't know yet. So this is NOT a normal
cart-and-checkout store. It is a **catalogue + inquiry (quote request) system**:

1. Buyer browses the catalogue and sees MOQ (minimum order quantity), lot size, and price range.
2. Buyer adds products to an **inquiry basket** and sends one quote request.
3. The owner gets the inquiry (database + email alert), replies, negotiates, sends samples.
4. Payment happens outside the site (bank transfer / advance). Online payment (Razorpay) is a LATER phase for small sample orders.

The owner uses an admin panel (`/admin`) to manage products, manage inquiries, and see inquiry statistics.

## Existing work (IMPORTANT)

A React project for this website ALREADY EXISTS in this repo (homepage, components, GSAP animations such as the preloader/hero).

- Do NOT start from scratch and do NOT delete or rewrite existing work.
- Before step 1, inspect the project and report what is there: how it is built (e.g. Vite or Create React App), which pages and components exist, which libraries are used, and how data/products are currently stored.
- Reuse the existing components, styling, and animations wherever possible. Migrate them into Next.js step by step.
- Keep the current look and animations unless I ask to change them.

## About the developer

- Self-taught frontend developer. Comfortable with React, JavaScript, Tailwind CSS, GSAP.
- NOT confident with backend, databases, or TypeScript yet. Explain these in simple words.
- Prefer simple, readable code over clever code. Add short comments where logic is not obvious.

## Tech stack

- Framework: Next.js (App Router) + TypeScript
- Styling: Tailwind CSS
- Animation: GSAP (keep the existing preloader and homepage animations)
- Database, Auth, Storage: Supabase (Postgres)
- Email: Resend
- Charts: Recharts
- Hosting: Vercel (app) + Supabase (data)
- Phase 2 only: Razorpay

Do not add new libraries without asking first and explaining why.

## How we work (IMPORTANT)

We build ONE step at a time from the build order below.

For every step:

1. **Plan first.** Do not write code yet. Say which files you will create or change, and why.
2. **Wait for my approval.**
3. **Build only that step.** No extra features, no refactoring unrelated code.
4. **Explain the changes.** What changed, in which files, in simple words.
5. **Tell me how to test it** (exact things to click or check).
6. **Remind me to commit** with a suggested commit message.

Never start the next step on your own.

## Git rules

- `main` branch must always work. Never commit directly to `main`.
- One branch per step: `feat/<short-name>` (e.g. `feat/catalogue-page`, `feat/inquiry-basket`).
- Small commits with clear messages (e.g. `feat: add inquiry form validation`).
- Merge to `main` only after the step's "Done when" check passes.

## Security rules (never break these)

- Secret keys (Supabase service role key, Resend key, later Razorpay secret) live ONLY in `.env.local`. Never in frontend code, never committed to git.
- `.env.local` must stay in `.gitignore`.
- Only variables starting with `NEXT_PUBLIC_` may be used in browser code.
- Use Supabase Row Level Security (RLS):
  - Anyone can READ published products.
  - Anyone can INSERT an inquiry, but only admins can READ, UPDATE, or DELETE inquiries.
  - Only admins can create/edit/delete products.
- Inquiries contain personal data (name, email, phone). Never expose them to the public.
- Validate every inquiry on the SERVER (required fields, email format, quantity is a number, message length limit).
- Add spam protection to the inquiry form (honeypot field + rate limiting; Cloudflare Turnstile if spam appears).
- Admin pages and admin API routes must check the admin role on the SERVER, not only hide buttons in the UI.

## Code conventions

- TypeScript everywhere. Avoid `any`; define types for Product, Inquiry, InquiryItem, etc.
- Folder structure:
  - `app/` pages and API routes (`app/admin/` for the admin panel)
  - `components/` reusable UI components
  - `lib/` helpers (supabase client, email, utils)
  - `types/` shared TypeScript types
- Keep components small. One component per file.
- Mobile-first with Tailwind (many buyers will open the site from WhatsApp links on phones).
- Prices are stored as integers in the smallest unit (paise/cents). Format for display only.
- Product prices are shown as a RANGE per piece, with an option "Contact for price".
- Show loading and error states for every data fetch.
- Keep the site fast: optimise and lazy-load product images.

## Build order (check off as we go)

### Foundation

- [x] 1. Project setup: inspect the existing React project first, then move it to Next.js + TypeScript + Tailwind + GSAP with the existing homepage and components migrated. _Done when:_ homepage runs the same as before.
- [x] 2. Database connection: Supabase connected, env variables set. _Done when:_ a test query returns data.
- [x] 3. Product tables: products (with MOQ, lot size, price min/max, material, category), categories, product_images. _Done when:_ a few products exist in Supabase.

### Catalogue

- [x] 4. Catalogue page with products from the database. _Done when:_ grid shows real data.
- [x] 5. Search, filter (category, material), sort. _Done when:_ each works on the catalogue page.
- [x] 6. Product detail page: images, MOQ, lot size, price range, description. _Done when:_ clicking a product opens its page with all details.

### Inquiry system

- [x] 7. Inquiry basket: add/remove products, set quantity per product (localStorage). _Done when:_ basket survives page refresh.
- [x] 8. Inquiry form: name, company, country, phone, email, message. Tables: inquiries, inquiry_items. _Done when:_ submitting saves the inquiry and its products in the database; invalid data is rejected on the server.
- [x] 9. Email alerts (Resend): owner gets a new-inquiry email, buyer gets a "we received your inquiry" email. _Done when:_ both emails arrive after a test inquiry.
- [x] 10. Single-product "Inquire now" button and WhatsApp button (pre-filled message with product name). _Done when:_ both open correctly on mobile and desktop.
- [x] 11. Spam protection on the inquiry form. _Done when:_ bot-style submissions are blocked.

### Admin panel

- [x] 12. Admin login (Supabase Auth) and role protection. _Done when:_ a normal visitor cannot open `/admin` or its API routes.
- [x] 13. Product management: add, edit, delete, image upload, hide/show product. _Done when:_ the owner can add a product without touching code.
- [x] 14. Inquiry management: list, filters, details, status (New, Contacted, Sample sent, Won, Lost), owner notes. _Done when:_ the owner can track an inquiry from New to Won.
- [x] 15. Stats dashboard: inquiries per day/week, most inquired products, buyer countries, inquiry status counts, date-range chart. _Done when:_ numbers match the inquiries list.

### Trust and launch

- [x] 16. Trust pages: About (real workshop photos), sample policy, how to order, contact, privacy policy, terms. _Done when:_ all pages are linked from the footer.
- [x] 17. Polish: SEO basics (titles, meta, Open Graph images for WhatsApp sharing, sitemap), loading and error states, mobile testing. _Done when:_ Lighthouse mobile score is good and pages look right on a phone.
- [x] 18. Deploy to Vercel, set production env variables, connect domain, send one real test inquiry end to end. _Done when:_ a real inquiry reaches the owner's email and appears in admin.
  - Live at https://pand-bjewels.vercel.app (Mumbai region, `vercel.json`).
  - **Domain later:** no own domain yet. Owner alerts work through a Resend account made with the owner's Gmail (its key is only in Vercel).
    Still to do when a domain is bought: connect it in Vercel, verify it in Resend, switch `EMAIL_FROM` to it (then buyers get the "we received your inquiry" email), and update `NEXT_PUBLIC_SITE_URL` in Vercel and Supabase.
  - **Also still to do before sharing with real buyers:** real business details in `lib/business-info.ts` (then `BUSINESS_INFO_IS_DRAFT = false`), business photos, and a lawyer/CA check of the privacy policy and terms.

### Phase 2 (only after the owner has real buyers, do not start before)

- [ ] 19. Buyer accounts (signup/login), inquiry history.
- [ ] 20. Wishlist.
- [ ] 21. Cart + checkout + Razorpay (test mode first) for sample orders in India. Server-side price calculation and webhook payment verification.
- [ ] 22. Orders tables, order management in admin, stock tracking.
- [ ] 23. Coupons (table, validation, admin management).
- [ ] 24. Sales stats (revenue, orders, best sellers) added to the dashboard.
- [ ] 25. Export support: multi-currency display, shipping/country info, international payment options (decide with the owner).

## Current step

Step: Steps 1–18 done; Phase 2 waits for real buyers. Open launch tasks: see the notes under step 18 (update this line as we progress)
