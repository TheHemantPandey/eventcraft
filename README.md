# EventCraft — Event Management & Registration Platform

[![Live Demo](https://img.shields.io/badge/Live%20Demo-eventcraft.hemantpandey.in-EA580C?style=for-the-badge&logo=vercel&logoColor=white)](https://eventcraft.hemantpandey.in/)
[![Portfolio](https://img.shields.io/badge/Portfolio-hemantpandey.in-0F172A?style=for-the-badge&logo=googlechrome&logoColor=white)](https://hemantpandey.in/)
[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma%206-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Tests-Vitest%20Passing-059669?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

EventCraft is a full-stack multi-tenant event management and registration platform where organizations sign up, create events, design custom no-code event landing pages, build dynamic registration forms, manage free ticket categories with capacity limits, and track attendees from a unified dashboard.

## 🔗 Quick Links & Demo Access

| Resource | Link / Credentials |
|---|---|
| **Live Deployed App** | [https://eventcraft.hemantpandey.in](https://eventcraft.hemantpandey.in) |
| **3–5 Min Video Walkthrough** | [https://youtu.be/eWg-UU-Uv7U](https://youtu.be/eWg-UU-Uv7U) |
| **Organization Demo Account (`/login`)** | `org@craftlabs.in` / `CraftLabs@123` |
| **Platform Admin Demo Account (`/admin/login`)** | `admin@eventcraft.dev` / `Admin@123` |
| **Author & Portfolio** | Hemant Pandey ([https://hemantpandey.in/](https://hemantpandey.in/)) |

---

## 📸 Screenshots

| Public Homepage & Live Directory | Public Event Page & Registration |
|---|---|
| ![Public Homepage](docs/screenshots/home.png) | ![Public Event Page](docs/screenshots/event-page.png) |

| Organization Dashboard | No-Code Landing Page Studio |
|---|---|
| ![Organization Dashboard](docs/screenshots/dashboard.png) | ![Landing Page Studio](docs/screenshots/studio.png) |

| Event Analytics & Registrations Chart | Platform Admin Console |
|---|---|
| ![Event Analytics](docs/screenshots/analytics.png) | ![Admin Console](docs/screenshots/admin.png) |

---

## 🛠️ Tech Stack & Rationale

| Layer | Choice | Why We Chose It |
|---|---|---|
| **Framework & Language** | **Next.js (App Router, JavaScript `.js`/`.jsx`)** | Unified full-stack framework combining React UI, server-rendered public event pages (`/event/[slug]`), and RESTful API route handlers in one clean codebase. |
| **Database & ORM** | **PostgreSQL + Prisma (`6.19.3`)** | Relational integrity for organizations, events, ticket tiers, and registrations (`@@unique`, foreign keys, atomic `$transaction`), paired with native PostgreSQL `Json` columns for flexible landing page layouts, dynamic form schemas, and custom attendee responses. |
| **Authentication & Security** | **JWT (`jose`) + `bcryptjs` + Edge Middleware** | Stateless `httpOnly`, `SameSite=Lax` cookies (`ec_org_token` for organizations, `ec_admin_token` for platform admin), edge route guards in `src/middleware.js`, and strict server-side `organizationId` ownership checks on every protected API route. |
| **UI & Styling** | **Tailwind CSS + `shadcn/ui` + Lucide** | Accessible, responsive component primitives styled with a clean Warm Stone & Crisp Ink design system across mobile, tablet, and desktop. |
| **Validation** | **Zod + React Hook Form** | Shared validation schemas across client forms and server APIs, including runtime Zod schema generation for dynamic event registration forms. |
| **Media Storage** | **Cloudinary** | Reliable cloud storage for organization logos, event banners, gallery photos, speaker/sponsor images, and attendee file uploads. |
| **Email** | **Resend** | Clean transactional confirmation emails wrapped in a non-blocking `try/catch` so sandbox email limits never interrupt registration or QR ticket generation. |
| **Analytics, Tickets & Tests** | **Recharts, `qrcode`, `@dnd-kit`, Vitest** | Daily registration trend charts, downloadable QR entry passes, drag-and-drop section reordering, and pure unit test coverage. |

---

## 🚀 Local Setup Instructions

### 1. Prerequisites
- **Node.js** `v18+` (tested on `v26.13.1`)
- **PostgreSQL** database (local PostgreSQL or free cloud PostgreSQL via [Neon](https://neon.tech) / [Supabase](https://supabase.com))
- **Cloudinary** free account for media uploads
- **Resend** API key (optional in local dev)

### 2. Clone & Install
```bash
git clone https://github.com/TheHemantPandey/eventcraft.git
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

## 🗄️ Database Schema & ER Diagram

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

## 🔐 Seeded Test Credentials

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

> **Tip:** Both `/login` and `/admin/login` include a one-click **"Fill Demo Credentials"** button for instant testing.

---

## How to Use (End-to-End Walkthrough)

1. **Explore Public Events (`/`):** Browse all `PUBLISHED` events on the homepage directory, filter by category or search by title/venue/organization, and click **Register →** on any event.
2. **Register as a Visitor (`/event/[slug]`):** Pick a free ticket tier, fill in the dynamic registration form (including any custom fields or file uploads), and receive an instant **Registration ID** + downloadable **QR Code Ticket** on `/event/[slug]/confirmation/[code]`.
3. **Create & Customize Events (`/dashboard`):** Sign in at `/login`, view KPIs and recent registrations, click **+ New Event** for the 3-step creation wizard, then open **Studio** (`/dashboard/events/[id]/edit`) to customize the landing page (2 templates, colors/fonts, 7 drag-and-drop sections, live Desktop/Mobile preview), dynamic form builder, and ticket tiers.
4. **Manage Attendees (`/dashboard/events/[id]`):** Track per-tier seat capacity and the **Registrations Over Time** chart, search/filter participants, inspect full answers in a modal, export RFC-4180 CSVs, or publish/unpublish/close/cancel/delete the event.
5. **Platform Admin Moderation (`/admin`):** Sign in at `/admin/login` to view platform-wide metrics, activate/deactivate organizations, and take down or restore events.

---

## ✨ Features Completed

### Core Modules (1–9 + 11)
1. **Organization Registration & Authentication (Module 1):** Sign up with logo upload, login/logout, `httpOnly` JWT cookies (`ec_org_token`), edge middleware protection, and strict server-side `organizationId` ownership checks on all dashboard/event APIs.
2. **Organization Dashboard (Module 2):** KPI cards (total events, active events, total registrations), upcoming/past event tabs, recent registrations feed, and quick event creation.
3. **Event Creation (Module 3):** 3-step wizard with basic details, `ONLINE` / `OFFLINE` mode, organizer/contact info, and Cloudinary banner/logo media.
4. **Landing Page Builder (Module 4):** Custom headings/highlights/banners, 7 modular sections (*About*, *Schedule*, *Speakers*, *Sponsors*, *Venue*, *FAQs*, *Contact*) with add/remove/enable/reorder, custom colors & fonts, and an **instant split-screen live preview** (Desktop & Mobile viewports + full-screen modal).
5. **Dynamic Registration Form Builder (Module 5):** 1-click field presets, mandatory/optional toggles, all 9 core field types (`short_text`, `long_text`, `email`, `phone`, `number`, `dropdown`, `radio`, `checkbox`, `date`), custom options, and client/server Zod validation.
6. **Ticket Categories & Capacity (Module 6):** Multiple free ticket categories with per-tier capacity, overall event limit, registration start/end dates, public remaining seat counts, and automatic close when sold out or expired.
7. **Publishing & Public Link (Module 7):** Unique readable `/event/[slug]` public URLs accessible without login, with publish/unpublish/close controls.
8. **Participant Registration (Module 8):** Saves all dynamic fields, generates unique `registrationCode`, stores chosen ticket tier, displays confirmation page, and sends non-blocking Resend confirmation emails.
9. **Event Management Dashboard (Module 9):** Per-event seat stats, attendee search (name/email/phone/ID), ticket & date range filters (`dateFrom` / `dateTo`), full response modal, RFC-4180 CSV export, and lifecycle actions (edit, publish/unpublish, close registrations, cancel, delete).
10. **UI/UX (Module 11):** Responsive mobile/tablet/desktop layout, client & server Zod validation, loading skeletons, empty states, toast notifications, and step-by-step creation wizard.

### Bonus Features (7/7)
1. **Platform Admin Panel (Module 10):** Separate `/admin/login` (`ec_admin_token`), platform-wide KPIs, activate/deactivate organizations, and take down/restore events.
2. **Downloadable QR Code Ticket:** Client-generated PNG QR pass with download & print support on `/event/[slug]/confirmation/[code]`.
3. **Drag-and-Drop Section Reordering:** Powered by `@dnd-kit/core` and `@dnd-kit/sortable` alongside up/down buttons.
4. **2nd Landing Page Template:** *Minimal Editorial* alongside *Modern Summit*.
5. **Registrations-Over-Time Chart:** Interactive `recharts` area chart on the Event Management Dashboard.
6. **File-Upload Form Field & Custom Validation Rules:** Cloudinary `file` field type plus `minLength`, `maxLength`, `min`, and `max` rules, plus multi-image gallery & promo video link.
7. **Automated Unit Tests:** Vitest suite (`tests/core.test.js`) covering dynamic Zod validation, seat availability calculation, and RFC-4180 CSV formatting.

### Skipped / Known Issues
- **Features Skipped:** None — all 9 Core modules, Module 11 UI/UX, and all 7 Bonus features are implemented.
- **Known Issues:** None.

---

## Assumptions Made
1. **Free Registrations Only:** All ticket categories are free; no payment gateway is required.
2. **Locked Core Participant Fields:** `Full Name`, `Email Address`, and `Phone Number` are locked as mandatory fields in the Dynamic Form Builder so attendee search, confirmation emails, and duplicate-registration checks always have reliable data.
3. **One Registration Per Email Per Event:** Enforced via `@@unique([eventId, participantEmail])` (`409 Conflict`) to prevent duplicate ticket hoarding.
4. **Non-Blocking Email Delivery:** Resend confirmation emails are wrapped in a `try/catch` so missing `RESEND_API_KEY` or sandbox domain restrictions in local/demo environments never block registration or QR ticket generation.
5. **Event Modes:** Events support `ONLINE` and `OFFLINE` modes cleanly.

---

## 👨‍💻 Author

- **Hemant Pandey** — Portfolio: [https://hemantpandey.in/](https://hemantpandey.in/)
- **Live Demo:** [https://eventcraft.hemantpandey.in/](https://eventcraft.hemantpandey.in/)
