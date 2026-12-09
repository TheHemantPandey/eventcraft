import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Building2,
  CalendarCheck,
  Compass,
  LayoutTemplate,
  ListChecks,
  LogIn,
  Paintbrush,
  QrCode,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import prisma from '@/lib/prisma';
import { Button } from '@/components/ui/button';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { PublicFooter } from '@/components/layout/PublicFooter';
import { LiveEventsSection } from '@/components/home/LiveEventsSection';

export const dynamic = 'force-dynamic';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Create Org & Event',
    description:
      'Register your organization, configure event schedules, venue details, media banners, and free ticket tiers.',
    icon: Building2,
  },
  {
    step: '02',
    title: 'Design Landing Page & Form',
    description:
      'Choose a template, tune brand colors/fonts, reorder sections live, and build custom registration fields with validation rules.',
    icon: Paintbrush,
  },
  {
    step: '03',
    title: 'Publish & Track Attendees',
    description:
      'Share your public /event/[slug] link, issue downloadable QR passes, and filter or export participant CSVs.',
    icon: QrCode,
  },
];

const PLATFORM_FEATURES = [
  {
    title: 'No-Code Page Studio',
    description:
      'Two templates, custom brand colors/fonts, drag-and-drop sections, and instant desktop/mobile preview.',
    icon: LayoutTemplate,
    tint: 'bg-orange-50 text-[#EA580C]',
  },
  {
    title: 'Dynamic Registration Forms',
    description:
      '10+ field types including file uploads, custom min/max validation rules, and 1-click presets.',
    icon: ListChecks,
    tint: 'bg-emerald-50 text-emerald-700',
  },
  {
    title: 'Smart Ticket Tiers & Capacity',
    description:
      'Multiple free pass categories, registration windows, and atomic seat limits that auto-close when full.',
    icon: Ticket,
    tint: 'bg-amber-50 text-amber-700',
  },
  {
    title: 'Instant QR Event Passes',
    description:
      'Every attendee gets a unique registration code, email confirmation, and downloadable QR ticket.',
    icon: QrCode,
    tint: 'bg-slate-100 text-slate-800',
  },
  {
    title: 'Attendee Analytics & CSV Export',
    description:
      'Track daily registration trends, search/filter participants, inspect responses, and export CSVs.',
    icon: BarChart3,
    tint: 'bg-orange-50 text-[#EA580C]',
  },
  {
    title: 'Multi-Tenant & Admin Controls',
    description:
      'Strict organization data isolation, role-based cookies, and a platform moderation console.',
    icon: ShieldCheck,
    tint: 'bg-emerald-50 text-emerald-700',
  },
];

export default async function HomePage() {
  const [publishedEvents, activeOrgsCount, totalRegistrations] = await Promise.all([
    prisma.event.findMany({
      where: {
        status: 'PUBLISHED',
        organization: { isActive: true },
      },
      orderBy: { date: 'asc' },
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        category: true,
        date: true,
        startTime: true,
        endTime: true,
        mode: true,
        venue: true,
        bannerUrl: true,
        maxRegistrations: true,
        regEndDate: true,
        organization: {
          select: { name: true, logoUrl: true },
        },
        ticketCategories: {
          select: { capacity: true },
        },
        _count: {
          select: { registrations: true },
        },
      },
    }),
    prisma.organization.count({ where: { isActive: true } }),
    prisma.registration.count(),
  ]);

  const serializedEvents = publishedEvents.map((ev) => ({
    ...ev,
    date: ev.date.toISOString(),
    regEndDate: ev.regEndDate.toISOString(),
  }));

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-slate-900 flex flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-4xl px-4 pt-16 pb-12 sm:px-6 sm:pt-24 sm:pb-16 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-600 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
            Free registrations • Zero-code landing builder
          </div>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Launch event pages and collect registrations in minutes.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            EventCraft gives organizations a unified studio to design custom event
            landing pages, configure dynamic registration forms, manage free ticket
            tiers, and issue instant QR passes.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register">
              <Button size="lg" className="gap-2">
                Create Organization Account
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a href="#events">
              <Button variant="outline" size="lg" className="gap-2 bg-white">
                <Compass className="h-4 w-4 text-slate-600" />
                Browse Live Events
              </Button>
            </a>
          </div>

          {/* 3-Pill Live Stats Strip */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-700">
              <CalendarCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {publishedEvents.length}
              </span>
              Live Events Open
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-700">
              <Building2 className="h-3.5 w-3.5 text-[#EA580C]" />
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {activeOrgsCount}
              </span>
              Verified Organizations
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-700">
              <Ticket className="h-3.5 w-3.5 text-slate-600" />
              <span>100% Free Instant QR Tickets</span>
              {totalRegistrations > 0 ? (
                <span className="font-mono text-slate-500 tabular-nums">
                  ({totalRegistrations} issued)
                </span>
              ) : null}
            </div>
          </div>
        </section>

        {/* Live Published Events Directory */}
        <LiveEventsSection events={serializedEvents} />

        {/* How It Works 3-Step Workflow */}
        <section id="how-it-works" className="border-y border-slate-200 bg-white scroll-mt-20">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
                Workflow
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                From signup to live registrations in three steps
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Everything your team needs to launch, customize, and manage public events without writing code.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {HOW_IT_WORKS_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-xl border border-slate-200 bg-[#FAFAF9] p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center justify-center rounded-md bg-slate-900 px-2.5 py-1 font-mono text-xs font-semibold text-white tabular-nums">
                        {item.step}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#EA580C]">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Expanded 6-Card Platform Capabilities Grid */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 scroll-mt-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
              Platform Capabilities
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Built for modern event teams
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              End-to-end tooling for landing pages, custom registration schemas, atomic capacity, and attendee check-in.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {PLATFORM_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-colors hover:border-slate-300"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${feat.tint}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-slate-200 bg-white p-8 sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Ready to host your next event?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Create your organization workspace in seconds, design a custom landing page, and start accepting free registrations immediately.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link href="/register">
                <Button size="lg" className="gap-2">
                  Create Free Organization
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg" className="gap-2">
                  <LogIn className="h-4 w-4" />
                  Sign In to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
