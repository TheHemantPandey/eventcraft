# EventCraft — Architecture & Engineering Plan

> **EventCraft** is a multi-tenant event management and registration platform where organizations can create events, design custom no-code event landing pages, build dynamic registration forms, manage free ticket tiers with capacity limits, and track attendees from a unified dashboard.

---

## 1. System Architecture & Tech Stack

| Layer | Technology | Rationale |
|---|---|---|
| **Framework & Language** | **Next.js (App Router, JavaScript)** | Unified full-stack architecture with server-rendered public event pages and RESTful API route handlers. |
| **Database & ORM** | **PostgreSQL + Prisma (`6.19.3`)** | Relational integrity for organizations, events, tickets, and registrations paired with native PostgreSQL `Json` columns for flexible landing page layouts and dynamic form schemas. |
| **Authentication & Security** | **JWT (`jose`) + `bcryptjs`** | Stateless `httpOnly` cookie sessions (`ec_org_token` and `ec_admin_token`), edge route protection via `src/middleware.js`, and strict server-side `organizationId` tenant isolation on all API routes. |
| **Validation** | **Zod + React Hook Form** | Shared validation schemas across client forms and server API routes, including runtime schema generation for custom event forms. |
| **UI & Styling** | **Tailwind CSS + `shadcn/ui` + Lucide** | Accessible, responsive component primitives styled with a warm, crisp editorial design system. |
| **Media & Email** | **Cloudinary + Resend / Nodemailer** | Reliable cloud media storage for logos, banners, speaker photos, and attendee uploads; non-blocking transactional confirmation emails. |
| **Analytics, Tickets & Testing** | **Recharts, `qrcode`, `@dnd-kit`, Vitest** | Interactive registration trend charts, downloadable QR code passes, drag-and-drop section ordering, and unit test coverage. |

---

## 2. Database Design & ER Diagram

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

### Key Data Integrity Safeguards
- **Atomic Seat Allocation:** Registrations execute inside `prisma.$transaction`, verifying event status, registration window, category capacity, and overall event capacity before inserting.
- **Duplicate Prevention:** A composite unique constraint `@@unique([eventId, participantEmail])` prevents duplicate ticket bookings with the same email for an event (`409 Conflict`).
- **Indexed Search + Dynamic Payloads:** `participantName`, `participantEmail`, and `participantPhone` are stored as indexed columns for fast dashboard search, while custom form responses are preserved in `responses` (`Json`).

---

## 3. Core Platform Capabilities

- **Multi-Tenant Organization Portal:** Organization sign-up, login/logout, KPI dashboard (total events, active events, total registrations, upcoming/past split, recent registrations), and strict server-side tenant isolation.
- **No-Code Landing Page Studio:** Selectable templates (*Modern Summit*, *Minimal Editorial*), custom colors & typography, 7 modular sections (*About*, *Schedule*, *Speakers*, *Sponsors*, *Venue*, *FAQs*, *Contact*) with drag-and-drop + button reordering, and an instant split-screen live preview (Desktop & Mobile viewports).
- **Dynamic Registration Form Builder:** 1-click field presets, mandatory/optional toggles, 10 field types (including file uploads), custom options, and min/max validation rules enforced on both client and server.
- **Ticketing & Public Event Pages:** Multiple free ticket categories with capacity limits, registration start/end windows, automatic sold-out/expired gating, and public `/event/[slug]` pages.
- **Attendee Experience & Ticketing:** Instant confirmation page (`/event/[slug]/confirmation/[code]`), non-blocking confirmation email delivery, and downloadable QR code tickets.
- **Event Management & Analytics:** Per-event capacity breakdown, daily registrations chart, attendee search/filtering, full response inspector, RFC-4180 CSV export, and lifecycle controls (publish, unpublish, close, cancel, delete).
- **Platform Administration (`/admin`):** Separate admin authentication, platform-wide metrics, organization activation/deactivation, and event moderation/takedown.

---

## 4. UI/UX Design System

EventCraft uses a clean, editorial SaaS design system:
- **Palette:** Warm Alabaster background (`#FAFAF9`), pure white elevated cards (`#FFFFFF`), Slate-900 ink (`#0F172A`), Slate-600 secondary text (`#475569`), Burnt Orange primary accent (`#EA580C`), and semantic Emerald/Amber/Red status indicators.
- **Typography:** `Plus Jakarta Sans` for headings, `Inter` for body and UI controls, and `JetBrains Mono` for registration IDs, timestamps, seat counters, and URL slugs.
- **Interaction Standards:** `1px solid #E2E8F0` borders, `12px` card radii, `tabular-nums` on all metrics, skeleton loading states, purposeful empty states, and responsive layouts across mobile, tablet, and desktop.

---

## 5. Development Roadmap

1. **Milestone 1 — Foundation & Data Layer:** Next.js App Router (`.js`/`.jsx`) setup, Tailwind + `shadcn/ui` configuration, design tokens, `prisma/schema.prisma`, and realistic seed data (`prisma/seed.js`).
2. **Milestone 2 — Authentication, Org Dashboard & Event Setup:** Dual-cookie JWT auth, `src/middleware.js`, Cloudinary upload pipeline, Organization dashboard, event creation wizard, and ticket category management.
3. **Milestone 3 — Builders, Public Pages & Registration Engine:** No-code Landing Page Studio with live preview, Dynamic Form Builder, public `/event/[slug]` rendering, atomic `prisma.$transaction` registration, and confirmation emails.
4. **Milestone 4 — Event Management & UI Polish:** Attendee search/filter, detail modal, CSV export, event lifecycle actions, responsive polish, loading skeletons, and empty states.
5. **Milestone 5 — Platform Admin, QR Tickets, Charts & Testing:** `/admin` moderation console, 2nd landing template, `@dnd-kit` drag-and-drop reordering, QR code ticket downloads, Recharts analytics, file-upload fields, and Vitest unit tests.
6. **Milestone 6 — Documentation & Release Readiness:** Complete `.env.example`, comprehensive `README.md` with setup guide and ER diagram, and final production build verification.
