# Imitation Jewellery Wholesale Website

A wholesale catalogue website for an imitation jewellery business based in India.
The business starts by selling in bulk lots within India, with the long-term goal of **exporting worldwide**.

## Why a catalogue + inquiry site (not a normal store)?

New buyers rarely pay online for a large lot from a seller they don't know yet. So instead of cart and checkout, this site works like this:

1. A buyer browses the catalogue and sees the MOQ (minimum order quantity), lot size, and price range.
2. The buyer adds products to an **inquiry basket** and sends a quote request.
3. The owner receives the inquiry (database + email alert), replies, negotiates, and sends samples.
4. Payment happens outside the site (bank transfer or advance). Online payments come in a later phase.

## Features

### Buyer side
- Product catalogue with search, filters (category, material), and sorting
- Product pages with images, MOQ, lot size, and price range
- Inquiry basket and inquiry form (name, company, country, phone, email, message)
- WhatsApp button with a pre-filled message
- Trust pages: About, sample policy, how to order, contact, privacy, terms

### Owner side (admin panel at `/admin`)
- Add, edit, hide, and delete products, with image upload
- Inquiry management with status tracking: New, Contacted, Sample sent, Won, Lost
- Stats: inquiries over time, most inquired products, buyer countries, status counts

### Later (Phase 2)
Buyer accounts, wishlist, cart and Razorpay for sample orders, orders and stock management, coupons, sales stats, and export features (multi-currency, international payments).

## Tech stack

| Area | Tool |
|------|------|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Animation | GSAP |
| Database, Auth, Storage | Supabase (Postgres) |
| Email | Resend |
| Charts | Recharts |
| Hosting | Vercel + Supabase |
| Phase 2 payments | Razorpay |

## Getting started

```bash
# 1. Clone the repo
git clone <repo-url>
cd <project-folder>

# 2. Install packages
npm install

# 3. Create your environment file (see below)
#    .env.local is NOT in git, so create it by hand

# 4. Start the dev server
npm run dev
```

Open http://localhost:3000.

### Environment variables

Create a `.env.local` file in the project root:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
RESEND_API_KEY=
OWNER_EMAIL=
```

Never commit `.env.local` and never share these keys. Make sure it is listed in `.gitignore`.

## How this project is built

The project is built one step at a time, following the build order in [CLAUDE.md](./CLAUDE.md), using Claude Code.

For each step: plan first, then build only that step, test it, and commit.

Git workflow:
- `main` always works. Never commit directly to it.
- One branch per step, such as `feat/catalogue-page`.
- Merge into `main` only after the step is tested.

## Build phases

1. **Foundation:** project setup, Supabase connection, product tables
2. **Catalogue:** catalogue page, search and filters, product detail page
3. **Inquiry system:** inquiry basket, inquiry form, email alerts, WhatsApp button, spam protection
4. **Admin panel:** admin login, product management, inquiry management, stats
5. **Trust and launch:** trust pages, polish and SEO, deployment
6. **Phase 2:** accounts, wishlist, cart and Razorpay, orders, coupons, export features

## Current status

Step 2: Supabase connection (update as the project progresses).