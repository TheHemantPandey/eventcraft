'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Building2,
  Calendar,
  ExternalLink,
  Loader2,
  LogOut,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { formatDate } from '@/lib/utils';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('orgs');
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const [orgSearch, setOrgSearch] = useState('');
  const [orgFilter, setOrgFilter] = useState('ALL');
  const [eventSearch, setEventSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('ALL');

  async function loadOverview() {
    try {
      const res = await fetch('/api/admin/overview');
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load admin overview');
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOverview();
  }, []);

  async function toggleOrg(orgId, nextActive) {
    setBusyId(`org:${orgId}`);
    try {
      const res = await fetch(`/api/admin/orgs/${orgId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to update organization status');
      }
      toast({
        title: nextActive ? 'Organization activated' : 'Organization deactivated',
        variant: 'success',
      });
      await loadOverview();
    } catch (err) {
      toast({
        title: 'Action failed',
        description: err.message || 'Could not update organization.',
        variant: 'error',
      });
    } finally {
      setBusyId('');
    }
  }

  async function updateEventStatus(eventId, status) {
    setBusyId(`ev:${eventId}`);
    try {
      const res = await fetch(`/api/admin/events/${eventId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to update event status');
      }
      toast({
        title: status === 'TAKEDOWN' ? 'Event taken down' : 'Event restored',
        variant: 'success',
      });
      await loadOverview();
    } catch (err) {
      toast({
        title: 'Action failed',
        description: err.message || 'Could not update event status.',
        variant: 'error',
      });
    } finally {
      setBusyId('');
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  const filteredOrgs = useMemo(() => {
    const q = orgSearch.trim().toLowerCase();
    return (data?.organizations || []).filter((org) => {
      if (orgFilter === 'ACTIVE' && !org.isActive) return false;
      if (orgFilter === 'DEACTIVATED' && org.isActive) return false;
      if (!q) return true;
      return (
        org.name.toLowerCase().includes(q) ||
        org.email.toLowerCase().includes(q)
      );
    });
  }, [data, orgSearch, orgFilter]);

  const filteredEvents = useMemo(() => {
    const q = eventSearch.trim().toLowerCase();
    return (data?.events || []).filter((ev) => {
      if (eventFilter !== 'ALL' && ev.status !== eventFilter) return false;
      if (!q) return true;
      return (
        ev.name.toLowerCase().includes(q) ||
        (ev.organization?.name || '').toLowerCase().includes(q) ||
        ev.slug.toLowerCase().includes(q)
      );
    });
  }, [data, eventSearch, eventFilter]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 space-y-6">
        <div className="h-14 animate-pulse rounded-xl bg-white border border-slate-200" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-white border border-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  const activeOrgs = data.stats.activeOrganizationsCount ?? 0;
  const totalOrgs = data.stats.totalOrganizations ?? 0;
  const publishedEvents = data.stats.publishedEventsCount ?? 0;
  const totalEvents = data.stats.totalEvents ?? 0;

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="font-heading text-lg font-bold">EventCraft Admin</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" rel="noreferrer">
              <Button variant="outline" size="sm" className="gap-1.5">
                Public Site
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
        {/* KPI Cards with Sub-labels */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>Total Organizations</span>
                <Building2 className="h-4 w-4 text-slate-400" />
              </div>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums">
                {totalOrgs}
              </p>
              <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                {activeOrgs} active • {Math.max(0, totalOrgs - activeOrgs)} deactivated
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>Total Events</span>
                <Calendar className="h-4 w-4 text-[#EA580C]" />
              </div>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums">
                {totalEvents}
              </p>
              <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                {publishedEvents} published • {Math.max(0, totalEvents - publishedEvents)} draft/closed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>Platform Registrations</span>
                <Users className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums">
                {data.stats.totalRegistrations}
              </p>
              <p className="mt-1.5 text-xs text-slate-500">
                Free passes issued platform-wide
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('orgs')}
            className={`rounded-md px-4 py-1.5 text-sm font-medium cursor-pointer transition-colors ${
              tab === 'orgs' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Organizations ({data.organizations.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('events')}
            className={`rounded-md px-4 py-1.5 text-sm font-medium cursor-pointer transition-colors ${
              tab === 'events' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Events ({data.events.length})
          </button>
        </div>

        {tab === 'orgs' ? (
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle className="text-base">Organizations ({filteredOrgs.length})</CardTitle>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                    {[
                      { id: 'ALL', label: 'All' },
                      { id: 'ACTIVE', label: 'Active' },
                      { id: 'DEACTIVATED', label: 'Deactivated' },
                    ].map((pill) => (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setOrgFilter(pill.id)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                          orgFilter === pill.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Input
                      value={orgSearch}
                      onChange={(e) => setOrgSearch(e.target.value)}
                      placeholder="Search org name or email..."
                      className="h-9 pl-9 text-xs"
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredOrgs.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50/50 py-10 text-center text-sm text-slate-500">
                  No organizations match the current filter.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Organization</th>
                        <th className="px-4 py-3">Contact</th>
                        <th className="px-4 py-3">Events</th>
                        <th className="px-4 py-3">Registrations</th>
                        <th className="px-4 py-3">Joined</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {filteredOrgs.map((org) => {
                        const isBusy = busyId === `org:${org.id}`;
                        return (
                          <tr key={org.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2.5">
                                {org.logoUrl ? (
                                  <img
                                    src={org.logoUrl}
                                    alt={org.name}
                                    className="h-8 w-8 shrink-0 rounded-full border border-slate-200 object-cover"
                                  />
                                ) : (
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                                    {org.name?.[0]?.toUpperCase() || 'O'}
                                  </span>
                                )}
                                <span className="font-medium text-slate-900">{org.name}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-600">
                              <p>{org.email}</p>
                              <p className="font-mono">{org.phone}</p>
                            </td>
                            <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-700">
                              {org._count.events}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-700">
                              {org.registrationsCount ?? 0}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs text-slate-500">
                              {formatDate(org.createdAt)}
                            </td>
                            <td className="px-4 py-3">
                              <Badge variant={org.isActive ? 'published' : 'closed'}>
                                {org.isActive ? 'Active' : 'Deactivated'}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={isBusy}
                                onClick={() => toggleOrg(org.id, !org.isActive)}
                                className="gap-1.5"
                              >
                                {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                                {org.isActive ? 'Deactivate' : 'Activate'}
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle className="text-base">Platform Events ({filteredEvents.length})</CardTitle>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                    {[
                      { id: 'ALL', label: 'All' },
                      { id: 'PUBLISHED', label: 'Published' },
                      { id: 'TAKEDOWN', label: 'Taken Down' },
                      { id: 'DRAFT', label: 'Draft' },
                    ].map((pill) => (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setEventFilter(pill.id)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                          eventFilter === pill.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {pill.label}
                      </button>
                    ))}
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <Input
                      value={eventSearch}
                      onChange={(e) => setEventSearch(e.target.value)}
                      placeholder="Search event or org..."
                      className="h-9 pl-9 text-xs"
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredEvents.length === 0 ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50/50 py-10 text-center text-sm text-slate-500">
                  No events match the current filter.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Event</th>
                        <th className="px-4 py-3">Organization</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Regs</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Moderation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {filteredEvents.map((ev) => {
                        const isBusy = busyId === `ev:${ev.id}`;
                        return (
                          <tr key={ev.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                              <p className="font-medium text-slate-900">{ev.name}</p>
                              <p className="font-mono text-xs text-slate-500">/event/{ev.slug}</p>
                            </td>
                            <td className="px-4 py-3 text-slate-700">{ev.organization.name}</td>
                            <td className="px-4 py-3 font-mono text-xs text-slate-600">
                              {formatDate(ev.date)}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-700">
                              {ev._count.registrations}
                            </td>
                            <td className="px-4 py-3">
                              <Badge
                                variant={
                                  ev.status === 'PUBLISHED'
                                    ? 'published'
                                    : ev.status === 'DRAFT'
                                    ? 'draft'
                                    : 'closed'
                                }
                              >
                                {ev.status}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center justify-end gap-2">
                                <Link href={`/event/${ev.slug}`} target="_blank" rel="noreferrer">
                                  <Button variant="outline" size="sm" className="gap-1">
                                    View
                                    <ExternalLink className="h-3 w-3" />
                                  </Button>
                                </Link>
                                {ev.status === 'TAKEDOWN' ? (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={isBusy}
                                    onClick={() => updateEventStatus(ev.id, 'PUBLISHED')}
                                    className="gap-1"
                                  >
                                    {isBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                                    Restore
                                  </Button>
                                ) : (
                                  <Button
                                    variant="destructive"
                                    size="sm"
                                    disabled={isBusy}
                                    onClick={() => updateEventStatus(ev.id, 'TAKEDOWN')}
                                    className="gap-1"
                                  >
                                    {isBusy ? (
                                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                    ) : (
                                      <ShieldAlert className="h-3.5 w-3.5" />
                                    )}
                                    Take Down
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
