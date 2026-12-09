# EventCraft — Event Management & Registration Platform

EventCraft is a full-stack multi-tenant event management and registration platform where organizations sign up, create events, design custom no-code event landing pages, build dynamic registration forms, manage free ticket categories with capacity limits, and track attendees from a unified dashboard.

---

## Tech Stack & Rationale

| Layer | Choice | Why We Chose It |
|---|---|---|
| **Framework & Language** | **Next.js (App Router, JavaScript)** | Unified full-stack framework combining React UI, server-rendered public event pages (`/event/[slug]`), and RESTful API route handlers in one clean codebase. |
| **Database & ORM** | **PostgreSQL + Prisma (`6.19.3`)** | Relational integrity for organizations, events, ticket tiers, and registrations (`@@unique`, foreign keys, atomic `$transaction`), paired with native PostgreSQL `Json` columns for flexible landing page layouts, dynamic form schemas, and custom attendee responses. |
| **Authentication & Security** | **JWT (`jose`) + `bcryptjs` + Edge Middleware** | Stateless `httpOnly`, `SameSite=Lax` cookies (`ec_org_token` for organizations, `ec_admin_token` for platform admin), edge route guards in `src/middleware.js`, and strict server-side `organizationId` ownership checks on every protected API route. |
| **UI & Styling** | **Tailwind CSS + `shadcn/ui` + Lucide** | Accessible, responsive component primitives styled with a clean Warm Stone & Crisp Ink design system across mobile, tablet, and desktop. |
| **Validation** | **Zod + React Hook Form** | Shared validation schemas across client forms and server APIs, including runtime Zod schema generation for dynamic event registration forms. |
| **Media Storage** | **Cloudinary** | Reliable cloud storage for organization logos, event banners, gallery photos, speaker/sponsor images, and attendee file uploads. |
| **Email** | **Resend** | Clean transactional confirmation emails wrapped in a non-blocking `try/catch` so sandbox email limits never interrupt registration or QR ticket generation. |
| **Analytics, Tickets & Tests** | **Recharts, `qrcode`, `@dnd-kit`, Vitest** | Daily registration trend charts, downloadable QR entry passes, drag-and-drop section reordering, and pure unit test coverage. |

---

## Local Setup Instructions

### 1. Prerequisites
- **Node.js** `v18+` (tested on `v26.13.1`)
- **PostgreSQL** database (local PostgreSQL or free cloud PostgreSQL via [Neon](https://neon.tech) / [Supabase](https://supabase.com))
- **Cloudinary** free account for media uploads
- **Resend** API key (optional in local dev)

### 2. Clone & Install
```bash
git clone <your-repo-url>
cd eventcraft
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

### 4. Push Database Schema & Seed Sample Data
```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

### 5. Run the Application
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

### 6. Run Unit Tests & Production Build
```bash
npm test
npm run build
```

---

## Database Schema & ER Diagram

```mermaid
erDiagram
    Organization ||--o{ Event : owns
    Event ||--o{ TicketCategory : has
    Event ||--o{ Registration : receives
    TicketCategory ||--o{ Registration : categorizes

    Organization {
        string id PK
        string name
        string email UK
        string phone
        string passwordHash
        string logoUrl
        string description
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    AdminUser {
        string id PK
        string name
        string email UK
        string passwordHash
        datetime createdAt
    }

    Event {
        string id PK
        string organizationId FK
        string slug UK
        string name
        string description
        string category
        datetime date
        string startTime
        string endTime
        string mode
        string venue
        string organizerDetails
        string contactEmail
        string contactPhone
        string bannerUrl
        string logoUrl
        json galleryImages
        string promoVideoUrl
        string status
        int maxRegistrations
        datetime regStartDate
        datetime regEndDate
        json landingConfig
        json formSchema
        datetime createdAt
        datetime updatedAt
    }

    TicketCategory {
        string id PK
        string eventId FK
        string name
        string description
        int capacity
        int sortOrder
    }

    Registration {
        string id PK
        string registrationCode UK
        string eventId FK
        string ticketCategoryId FK
        string participantName
        string participantEmail
        string participantPhone
        json responses
        datetime createdAt
    }
```

---

## Seeded Test Credentials

After running `npx prisma db seed`, the following accounts and sample event are ready immediately:

- **Organization Account (CraftLabs Tech Community):**
  - **Login URL:** `/login`
  - **Email:** `org@craftlabs.in`
  - **Password:** `CraftLabs@123`
- **Platform Admin Account:**
  - **Login URL:** `/admin/login`
  - **Email:** `admin@eventcraft.dev`
  - **Password:** `Admin@123`
- **Live Sample Event:**
  - **Public URL:** `/event/buildwithai-summit-2027`

---

## Features Completed

### Core Platform
- **Organization Authentication & Tenant Isolation:** Sign up with logo upload, login/logout, `httpOnly` JWT cookies, edge middleware protection, and strict server-side `organizationId` checks on all dashboard/event APIs.
- **Organization Dashboard:** KPI cards (total events, active events, total registrations), upcoming/past event tabs, recent registrations feed, and quick event creation.
- **Event Creation & Ticketing:** 3-step wizard (basic details, `ONLINE` / `OFFLINE` mode, Cloudinary banner/logo/gallery + promo video, multiple free ticket categories with per-tier capacity and registration start/end dates).
- **No-Code Landing Page Studio:** 2 selectable templates (*Modern Summit* and *Minimal Editorial*), custom colors and fonts, hero & highlights editor, 7 modular sections (*About*, *Schedule*, *Speakers*, *Sponsors*, *Venue*, *FAQs*, *Contact*) with drag-and-drop + button reordering, and an **instant split-screen live preview** (Desktop & Mobile viewports + full-screen modal).
- **Dynamic Registration Form Builder:** 1-click field presets, mandatory/optional toggles, 10 field types (including Cloudinary file upload), custom options, and min/max validation rules enforced on both client and server.
- **Public Event Page & Atomic Registration:** Unauthenticated `/event/[slug]` page with live remaining seat counts, automatic sold-out/expired gating, duplicate email prevention (`409 Conflict`), atomic `prisma.$transaction` booking, unique registration IDs, non-blocking Resend confirmation emails, and downloadable QR code tickets.
- **Event Management Dashboard:** Per-event seat stats, daily registrations trend chart, attendee search (name/email/phone/ID), ticket & date filters, full response modal, RFC-4180 CSV export, and lifecycle actions (publish, unpublish, close registrations, cancel, delete).
- **Platform Admin Panel (`/admin`):** Separate admin login, platform-wide metrics, activate/deactivate organizations, and take down/restore events.
- **Unit Tests:** Vitest suite covering dynamic Zod validation, seat availability calculation, and CSV formatting.

### Skipped / Known Issues
- **Features Skipped:** None — all Core and additional platform features are implemented.
- **Known Issues:** If `RESEND_API_KEY` is omitted or using Resend's onboarding sandbox domain for unverified recipient emails, email delivery logs a non-blocking warning while registration and QR ticket generation still succeed.

---

## Assumptions Made
1. **Free Registrations Only:** All ticket categories are free; no payment gateway is required.
2. **Locked Core Participant Fields:** `Full Name`, `Email Address`, and `Phone Number` are locked as mandatory fields in the Dynamic Form Builder so attendee search, confirmation emails, and duplicate-registration checks always have reliable data.
3. **One Registration Per Email Per Event:** Enforced via `@@unique([eventId, participantEmail])` to prevent duplicate ticket hoarding.
4. **Event Modes:** Events support `ONLINE` and `OFFLINE` modes cleanly.
