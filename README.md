# LocalBiz Site Builder

A production-ready full-stack platform to create and publish one-page websites for local businesses. Built with Next.js 14, PostgreSQL, Prisma, Cloudinary, and NextAuth.

## Features

- 🏪 **Business CRUD** — Create, edit, and delete businesses with rich profile data
- 📸 **Image Uploads** — Logo, cover, and gallery uploads via Cloudinary
- 🗺️ **Google Maps & Street View** — Embed maps by Place ID or lat/lng
- ⏰ **Working Hours** — Weekly grid editor with timezone support
- 📦 **Products/Services** — Full CRUD with pricing, tags, and payment links
- 💳 **Payments** — Razorpay (primary) and Stripe link integration
- 🔍 **SEO** — Meta tags, OG, JSON-LD (LocalBusiness + Product schemas)
- 🌐 **Static Export** — Download a deployable ZIP of the public page
- 🗺️ **Sitemap** — Auto-generated XML sitemap of all published businesses
- 📧 **Contact Form** — Email inquiry via Resend
- 🎨 **Theming** — Custom primary/secondary colors, font, and layout variant

## Quick Start

### 1. Clone and install

```bash
git clone <repo-url> localbiz
cd localbiz
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Fill in all required variables (see below).

### 3. Set up the database

```bash
npm run db:generate    # Generate Prisma client
npm run db:migrate     # Run migrations
npm run db:seed        # Seed sample data + admin user
```

### 4. Run in development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Sign in

Use the demo admin account:
- **Email:** `admin@localbiz.dev`
- **Password:** `admin123`

> ⚠️ Change these credentials before deploying to production!

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `NEXTAUTH_URL` | ✅ | Your app URL (e.g. `http://localhost:3000`) |
| `NEXTAUTH_SECRET` | ✅ | Random secret for JWT signing |
| `CLOUDINARY_CLOUD_NAME` | ✅ | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | ✅ | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | ✅ | Cloudinary API secret |
| `GOOGLE_MAPS_EMBED_API_KEY` | ✅ | Google Maps Embed API key |
| `RESEND_API_KEY` | Optional | Resend API key for contact emails |

---

## Pages & Routes

| Route | Description |
|---|---|
| `/` | Redirects to `/businesses` (or `/signin`) |
| `/signin` | Admin login page |
| `/businesses` | Business list dashboard |
| `/businesses/new` | Create new business |
| `/businesses/[id]` | Edit business (tabbed) |
| `/b/[slug]` | **Public business website page** |
| `/api/businesses` | REST API for businesses |
| `/api/products` | REST API for products |
| `/api/upload` | Image upload endpoint |
| `/api/contact` | Contact form submission |
| `/api/export/[slug]` | Download static ZIP |
| `/api/sitemap` | XML sitemap |

---

## Data Models

### Business
Core model with all business details, location (geo/place_id), working hours (JSON), payment options (JSON), social links (JSON), theme (JSON), and SEO fields.

### Product
Items/services belonging to a business with optional per-product payment links (Razorpay/Stripe).

### User
Admin user with hashed password for email/password auth via NextAuth.

---

## Testing

```bash
# Unit tests (slugify, open-now, schema validation, JSON-LD)
npm test

# E2E tests (Playwright)
npm run test:e2e
```

---

## Build & Deploy

```bash
npm run build
npm start
```

### Deploy to Vercel

```bash
vercel --prod
```

Add all env variables in the Vercel dashboard under **Project → Settings → Environment Variables**.

### Deploy to Railway / Render

1. Connect your GitHub repo.
2. Set all env variables.
3. Add a PostgreSQL addon.
4. Deploy!

---

## Seed Data

The seed script creates:

1. **Shree Sai Veg Restaurant** (Vadodara)
   - 6 products (Thali, Pav Bhaji, Dhokla, Tea, Gulab Jamun, Dal Baati)
   - UPI + Razorpay payment
   - Working hours Tue–Sun 10am–10pm
   - Street View enabled

2. **Urban Cut Salon** (Ahmedabad)
   - 4 services (Men's Haircut, Women's Cut, Hair Colour, Spa Mani-Pedi)
   - Appointment booking via Calendly
   - Stripe payment link

---

## Architecture

```
src/
├── app/
│   ├── api/             # Next.js API routes
│   │   ├── auth/        # NextAuth handler
│   │   ├── businesses/  # Business CRUD
│   │   ├── products/    # Product CRUD
│   │   ├── upload/      # Cloudinary upload
│   │   ├── contact/     # Inquiry email
│   │   ├── export/      # Static ZIP export
│   │   └── sitemap/     # XML sitemap
│   ├── b/[slug]/        # Public business pages
│   ├── businesses/      # Admin dashboard
│   └── signin/          # Auth page
├── components/
│   ├── admin/           # Admin UI components
│   └── public/          # Public page components
├── lib/
│   ├── auth.ts          # NextAuth config
│   ├── prisma.ts        # Prisma client singleton
│   ├── cloudinary.ts    # Cloudinary config
│   ├── schemas/         # Zod validation schemas
│   └── utils/           # Helpers (slug, open-now, json-ld)
└── hooks/
    └── use-toast.ts     # Toast notifications
```

---

## Security

- All admin routes protected by NextAuth session
- Server-side Zod validation on all API mutations
- Upload size limit: 5MB
- Image type validation (images only)
- Rate limiting on contact endpoint (5 req/minute per IP)
- Passwords hashed with bcrypt (12 rounds)

---

## License

MIT
