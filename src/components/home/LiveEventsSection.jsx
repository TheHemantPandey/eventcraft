'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Calendar,
  CalendarPlus,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Cpu,
  Globe,
  Layers,
  MapPin,
  Palette,
  Rocket,
  Search,
  Sparkles,
  Users,
  Video,
  Wrench,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';

const CATEGORY_COVERS = [
  {
    match: ['ai', 'technology', 'saas', 'tech'],
    bg: '#0F172A',
    accent: '#EA580C',
    icon: Cpu,
  },
  {
    match: ['workshop', 'hackathon', 'devtools', 'code'],
    bg: '#9A3412',
    accent: '#FDBA74',
    icon: Wrench,
  },
  {
    match: ['design', 'product'],
    bg: '#065F46',
    accent: '#6EE7B7',
    icon: Palette,
  },
  {
    match: ['founders', 'demo', 'career', 'marketing'],
    bg: '#92400E',
    accent: '#FDE68A',
    icon: Rocket,
  },
  {
    match: ['meetup', 'community'],
    bg: '#1E293B',
    accent: '#94A3B8',
    icon: Users,
  },
];

function getCategoryCover(category) {
  const lower = String(category || '').toLowerCase();
  for (const preset of CATEGORY_COVERS) {
    if (preset.match.some((kw) => lower.includes(kw))) {
      return preset;
    }
  }
  return { bg: '#0F172A', accent: '#EA580C', icon: Code2 };
}

export function LiveEventsSection({ events }) {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const categories = useMemo(() => {
    const set = new Set();
    for (const ev of events || []) {
      if (ev.category) set.add(ev.category);
    }
    return Array.from(set);
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (events || []).filter((ev) => {
      const matchesCat = selectedCategory === 'ALL' || ev.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        ev.name.toLowerCase().includes(q) ||
        (ev.venue || '').toLowerCase().includes(q) ||
        (ev.organization?.name || '').toLowerCase().includes(q) ||
        (ev.category || '').toLowerCase().includes(q)
      );
    });
  }, [events, selectedCategory, searchQuery]);

  const visibleEvents = showAll ? filteredEvents : filteredEvents.slice(0, 6);

  return (
    <section id="events" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 scroll-mt-20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
            Live Directory
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Upcoming &amp; Live Events
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Discover public events hosted on EventCraft and reserve your free pass in seconds.
          </p>
        </div>

        {(events || []).length > 0 ? (
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowAll(false);
              }}
              placeholder="Search title, venue, or org..."
              className="bg-white pl-9"
              aria-label="Search live events"
            />
          </div>
        ) : null}
      </div>

      {/* Category Filter Pills */}
      {categories.length > 0 ? (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('ALL');
              setShowAll(false);
            }}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === 'ALL'
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
            }`}
          >
            All Events ({events.length})
          </button>
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setShowAll(false);
                }}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#EA580C] bg-[#EA580C] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Empty State: No Published Events in DB */}
      {(events || []).length === 0 ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-[#FAFAF9] text-slate-500">
            <CalendarPlus className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            No published events yet
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
            Be the first organization to launch a custom event landing page and start collecting free registrations.
          </p>
          <Link href="/register" className="mt-5 inline-block">
            <Button className="gap-1.5">
              Create First Event
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      ) : filteredEvents.length === 0 ? (
        /* Empty Filter State */
        <div className="mt-8 rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <Search className="mx-auto h-8 w-8 text-slate-300" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">
            No matching events found
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Try another keyword or clear the active category filter.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setSelectedCategory('ALL');
              setSearchQuery('');
              setShowAll(false);
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <>
          {/* 3-Column Event Cards Grid */}
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleEvents.map((ev) => {
              const registered = ev._count?.registrations || 0;
              const remaining = Math.max(0, ev.maxRegistrations - registered);
              const isExpired = new Date() > new Date(ev.regEndDate);
              const isSoldOut = remaining <= 0;

              let seatBadgeVariant = 'published';
              let seatLabel = `${remaining} seats left`;
              if (isExpired) {
                seatBadgeVariant = 'closed';
                seatLabel = 'Registration Closed';
              } else if (isSoldOut) {
                seatBadgeVariant = 'closed';
                seatLabel = 'Sold Out';
              } else if (remaining < 10) {
                seatBadgeVariant = 'draft';
                seatLabel = `${remaining} left`;
              }

              const cover = getCategoryCover(ev.category);
              const WatermarkIcon = cover.icon || Sparkles || Layers;

              return (
                <article
                  key={ev.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
                >
                  {/* Top Banner (160px / h-40) */}
                  <div className="relative h-40 w-full overflow-hidden border-b border-slate-100">
                    {ev.bannerUrl ? (
                      <>
                        <img
                          src={ev.bannerUrl}
                          alt={ev.name}
                          className="h-full w-full object-cover"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15" />
                      </>
                    ) : (
                      <div
                        className="relative flex h-full w-full items-end justify-between p-3.5"
                        style={{
                          backgroundColor: cover.bg,
                          backgroundImage:
                            'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                          backgroundSize: '24px 24px',
                        }}
                      >
                        <WatermarkIcon
                          className="pointer-events-none absolute -right-3 -bottom-3 h-28 w-28 opacity-15"
                          style={{ color: cover.accent }}
                        />
                        <span className="relative z-10 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/30 px-2.5 py-1 font-mono text-[11px] font-medium text-white backdrop-blur-xs">
                          <Calendar className="h-3 w-3" style={{ color: cover.accent }} />
                          {formatDate(ev.date)}
                        </span>
                      </div>
                    )}

                    {/* Top-left Category Badge */}
                    <span className="absolute left-3 top-3 rounded-md border border-slate-200/80 bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-800 backdrop-blur-xs">
                      {ev.category}
                    </span>

                    {/* Top-right Mode Badge */}
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md border border-white/15 bg-slate-900/85 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
                      {ev.mode === 'ONLINE' ? (
                        <>
                          <Globe className="h-3 w-3" />
                          Online
                        </>
                      ) : (
                        <>
                          <MapPin className="h-3 w-3" />
                          Offline
                        </>
                      )}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-5">
                    {/* Organizer Row */}
                    <div className="flex items-center gap-2">
                      {ev.organization?.logoUrl ? (
                        <img
                          src={ev.organization.logoUrl}
                          alt={ev.organization.name}
                          className="h-6 w-6 rounded-full border border-slate-200 object-cover"
                        />
                      ) : (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[11px] font-semibold text-white">
                          {ev.organization?.name?.[0]?.toUpperCase() || 'O'}
                        </span>
                      )}
                      <span className="truncate text-xs font-medium text-slate-600">
                        {ev.organization?.name}
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900">
                      {ev.name}
                    </h3>

                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                      {ev.description}
                    </p>

                    <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#EA580C]" />
                        <span className="font-mono">{formatDate(ev.date)}</span>
                        <span className="text-slate-300">•</span>
                        <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="font-mono">
                          {ev.startTime}–{ev.endTime}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {ev.mode === 'ONLINE' ? (
                          <Video className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        ) : (
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        )}
                        <span className="truncate">
                          {ev.mode === 'ONLINE' ? 'Online Event (Link on registration)' : ev.venue}
                        </span>
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="mt-auto pt-5">
                      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <Badge
                          variant={seatBadgeVariant}
                          className="font-mono text-[11px] tabular-nums"
                        >
                          {seatLabel}
                        </Badge>

                        <Link href={`/event/${ev.slug}`}>
                          <Button size="sm" className="gap-1">
                            Register
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Show All / Show Less Toggle */}
          {filteredEvents.length > 6 ? (
            <div className="mt-8 flex justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAll((prev) => !prev)}
                className="gap-2 bg-white px-6"
              >
                {showAll ? (
                  <>
                    Show Less
                    <ChevronUp className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    Show All {filteredEvents.length} Events
                    <ChevronDown className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
