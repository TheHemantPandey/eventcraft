'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Check,
  Copy,
  MapPin,
  Plus,
  Users,
  Sparkles,
  ExternalLink,
  Settings,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { formatDate } from '@/lib/utils';

const STATUS_BADGE = {
  PUBLISHED: { label: 'Published', variant: 'published' },
  DRAFT: { label: 'Draft', variant: 'draft' },
  CLOSED: { label: 'Closed', variant: 'closed' },
  CANCELLED: { label: 'Cancelled', variant: 'closed' },
  TAKEDOWN: { label: 'Taken Down', variant: 'closed' },
};

export default function DashboardPage() {
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('upcoming');
  const [copiedId, setCopiedId] = useState('');

  async function handleCopyLink(ev) {
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || window.location.origin).replace(/\/$/, '');
    const url = `${baseUrl}/event/${ev.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(ev.id);
      toast({
        title: 'Public link copied',
        description: url,
        variant: 'success',
      });
      setTimeout(() => setCopiedId((prev) => (prev === ev.id ? '' : prev)), 2000);
    } catch {
      toast({
        title: 'Could not copy link',
        description: 'Open the public event page and copy the URL from your browser.',
        variant: 'error',
      });
    }
  }

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch('/api/dashboard');
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load dashboard');
        if (active) setData(json);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-9 w-64 animate-pulse rounded-lg bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const eventsList = tab === 'upcoming' ? data.upcomingEvents : data.pastEvents;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {data.organization.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your events, customize landing pages, and track registrations.
          </p>
        </div>

        <Link href="/dashboard/events/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Create New Event
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">Total Events</span>
              <Calendar className="h-4 w-4 text-slate-400" />
            </div>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-slate-900">
              {data.stats.totalEvents}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">Active (Published)</span>
              <Sparkles className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-emerald-700">
              {data.stats.activeEvents}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">Total Registrations</span>
              <Users className="h-4 w-4 text-[#EA580C]" />
            </div>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-slate-900">
              {data.stats.totalRegistrations}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Events List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
              <button
                type="button"
                onClick={() => setTab('upcoming')}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  tab === 'upcoming'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Upcoming ({data.upcomingEvents.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('past')}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  tab === 'past'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Past ({data.pastEvents.length})
              </button>
            </div>
          </div>

          {eventsList.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="mx-auto h-10 w-10 text-slate-300" />
                <h3 className="mt-3 text-base font-semibold text-slate-900">
                  No {tab} events yet
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {tab === 'upcoming'
                    ? 'Create your first event to build a landing page and collect registrations.'
                    : 'Completed events will appear here after their event date passes.'}
                </p>
                {tab === 'upcoming' ? (
                  <Link href="/dashboard/events/new" className="mt-4 inline-block">
                    <Button size="sm">Create Event</Button>
                  </Link>
                ) : null}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {eventsList.map((ev) => {
                const badge = STATUS_BADGE[ev.status] || STATUS_BADGE.DRAFT;
                return (
                  <Card key={ev.id} className="hover:border-slate-300 transition-colors">
                    <CardContent className="p-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant={badge.variant}>{badge.label}</Badge>
                            <span className="text-xs font-medium text-slate-500">
                              {ev.category}
                            </span>
                          </div>

                          <h3 className="text-lg font-semibold text-slate-900">
                            {ev.name}
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-slate-400" />
                              {formatDate(ev.date)} • {ev.startTime}–{ev.endTime}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-slate-400" />
                              {ev.mode === 'ONLINE' ? 'Online' : ev.venue}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                          <span className="mr-1 font-mono text-xs text-slate-600 tabular-nums">
                            {ev._count.registrations} / {ev.maxRegistrations} seats
                          </span>
                          <Link href={`/dashboard/events/${ev.id}`}>
                            <Button variant="outline" size="sm" className="gap-1.5">
                              <BarChart3 className="h-3.5 w-3.5" />
                              Manage
                            </Button>
                          </Link>
                          <Link href={`/dashboard/events/${ev.id}/edit`}>
                            <Button variant="outline" size="sm" className="gap-1.5">
                              <Settings className="h-3.5 w-3.5" />
                              Studio
                            </Button>
                          </Link>
                          {ev.status === 'PUBLISHED' ? (
                            <>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleCopyLink(ev)}
                                aria-label="Copy Public Link"
                                title="Copy Public Link"
                                className="text-slate-600 hover:text-slate-900"
                              >
                                {copiedId === ev.id ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </Button>
                              <Link href={`/event/${ev.slug}`} target="_blank">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="gap-1 text-[#EA580C]"
                                  aria-label="Open Public Page"
                                  title="Open Public Page"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </Button>
                              </Link>
                            </>
                          ) : null}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Registrations */}
        <div>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recent Registrations</CardTitle>
            </CardHeader>
            <CardContent>
              {data.recentRegistrations.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  No registrations collected yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.recentRegistrations.map((reg) => (
                    <div key={reg.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {reg.participantName}
                        </p>
                        <span className="shrink-0 font-mono text-[11px] text-slate-500">
                          {reg.registrationCode}
                        </span>
                      </div>
                      <p className="truncate text-xs text-slate-500">{reg.participantEmail}</p>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
                        <span className="truncate max-w-[150px]">{reg.event.name}</span>
                        <Badge variant="default" className="text-[10px] px-2 py-0">
                          {reg.ticketCategory.name}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
