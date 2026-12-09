import Link from 'next/link';
import { ArrowRight, CalendarDays, Layers, Ticket, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAFAF9] text-slate-900 flex flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EA580C] text-white font-bold text-sm">
              EC
            </span>
            <span className="font-heading text-lg font-bold tracking-tight text-slate-900">
              EventCraft
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/admin/login"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
            <Link href="/login">
              <Button variant="outline" size="sm">
                Org Login
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-4xl px-4 pt-16 pb-14 sm:px-6 sm:pt-24 text-center">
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
            tiers, and track attendees.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register">
              <Button size="lg" className="gap-2">
                Create Organization Account
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/event/buildwithai-summit-2027">
              <Button variant="outline" size="lg">
                View Live Sample Event
              </Button>
            </Link>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Sample slug:{' '}
            <span className="font-mono text-slate-700">/event/buildwithai-summit-2027</span>
          </p>
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#EA580C]">
                <Layers className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-slate-900">
                No-Code Page Studio
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Choose templates, customize colors and fonts, reorder sections, and
                preview desktop &amp; mobile live before publishing.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Ticket className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-slate-900">
                Smart Ticket Capacity
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Set free ticket tiers with atomic seat limits and registration
                windows that close automatically when full.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
                <CalendarDays className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-slate-900">
                Attendee Management
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Search and filter participants, inspect dynamic form answers, view
                registration trends, and export CSVs in one click.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <span>EventCraft Platform</span>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-slate-900">
              Organization Login
            </Link>
            <Link href="/admin/login" className="hover:text-slate-900">
              Admin Console
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
