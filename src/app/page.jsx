import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Building2,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Compass,
  LayoutTemplate,
  ListChecks,
  LogIn,
  MapPin,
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
        {/* 2-Column Hero Section on Warm Stone Dot-Grid Surface */}
        <section
          className="border-b border-slate-200 bg-[#F5F5F4]"
          style={{
            backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        >
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-700 shadow-xs">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  Free registrations • Zero-code landing builder
                </div>

                <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                  Launch event pages and collect registrations in minutes.
                </h1>

                <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  EventCraft gives organizations a unified studio to design custom event
                  landing pages, configure dynamic registration forms, manage free ticket
                  tiers, and issue instant QR passes.
                </p>

                <div className="flex flex-wrap items-center gap-3">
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
                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700">
                    <CalendarCheck className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {publishedEvents.length}
                    </span>
                    Live Events Open
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700">
                    <Building2 className="h-3.5 w-3.5 text-[#EA580C]" />
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {activeOrgsCount}
                    </span>
                    Verified Organizations
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700">
                    <Ticket className="h-3.5 w-3.5 text-slate-600" />
                    <span>100% Free Instant QR Tickets</span>
                    {totalRegistrations > 0 ? (
                      <span className="font-mono text-slate-500 tabular-nums">
                        ({totalRegistrations} issued)
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Right Column: Live Studio + QR Ticket Visual */}
              <div className="lg:col-span-5">
                <div className="relative mx-auto max-w-md pb-8 sm:pb-10">
                  {/* Miniature EventCraft Page Card */}
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                      </div>
                      <span className="font-mono text-[11px] text-slate-500">
                        /event/buildwithai-summit-2027
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                        LIVE
                      </span>
                    </div>

                    <div className="bg-[#0F172A] px-5 py-5 text-white">
                      <div className="flex items-center gap-2 text-[11px] font-medium">
                        <span className="rounded-full bg-[#EA580C] px-2.5 py-0.5 text-white">
                          Technology
                        </span>
                        <span className="text-slate-300">Free Entry</span>
                      </div>
                      <h3 className="mt-2.5 text-lg font-bold leading-snug">
                        BuildWithAI Summit 2027 • Bengaluru
                      </h3>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Calendar className="h-3.5 w-3.5 text-[#EA580C]" />
                          20 Feb 2027
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />
                          NIMHANS Convention
                        </span>
                      </div>
                    </div>

                    <div className="space-y-4 p-5">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">Live Seat Capacity</span>
                          <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                            198 / 200 seats available
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full w-[99%] rounded-full bg-emerald-600" />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-[11px]">
                        {['Guest Pass', 'Student Pass', 'Member Pass'].map((tier) => (
                          <div
                            key={tier}
                            className="rounded-lg border border-slate-200 bg-[#FAFAF9] px-2.5 py-2 font-medium text-slate-700 text-center"
                          >
                            {tier}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Floating Overlapping Instant QR Pass Card */}
                  <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-2 sm:-right-4 w-full sm:w-64 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-[#FAFAF9] text-slate-900">
                        <QrCode className="h-7 w-7" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span className="text-xs font-semibold text-slate-900">
                            Instant QR Pass
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-xs font-bold text-[#EA580C] tabular-nums">
                          EC-2027-8492
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          Confirmed • Ready for check-in
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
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
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-colors hover:border-slate-300 hover:bg-stone-50/80"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${feat.tint}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Deep Slate Bottom CTA Banner */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#0F172A] p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold tracking-tight text-white">
                Ready to host your next event?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-300">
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
                <Button
                  variant="outline"
                  size="lg"
                  className="gap-2 border-slate-700 bg-transparent text-white hover:bg-slate-800 hover:text-white"
                >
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
