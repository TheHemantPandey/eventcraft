'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Building2,
  Calendar,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Users,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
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
      loadOverview();
    } catch (err) {
      toast({
        title: 'Action failed',
        description: err.message || 'Could not update organization.',
        variant: 'error',
      });
    }
  }

  async function updateEventStatus(eventId, status) {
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
      loadOverview();
    } catch (err) {
      toast({
        title: 'Action failed',
        description: err.message || 'Could not update event status.',
        variant: 'error',
      });
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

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

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="font-heading text-lg font-bold">EventCraft Admin</span>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>Total Organizations</span>
                <Building2 className="h-4 w-4 text-slate-400" />
              </div>
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums">
                {data.stats.totalOrganizations}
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
                {data.stats.totalEvents}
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
            </CardContent>
          </Card>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('orgs')}
            className={`rounded-md px-4 py-1.5 text-sm font-medium cursor-pointer ${
              tab === 'orgs' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Organizations ({data.organizations.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('events')}
            className={`rounded-md px-4 py-1.5 text-sm font-medium cursor-pointer ${
              tab === 'events' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Events ({data.events.length})
          </button>
        </div>

        {tab === 'orgs' ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Organizations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Organization</th>
                      <th className="px-4 py-3">Contact</th>
                      <th className="px-4 py-3">Events</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {data.organizations.map((org) => (
                      <tr key={org.id}>
                        <td className="px-4 py-3 font-medium text-slate-900">{org.name}</td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          <p>{org.email}</p>
                          <p className="font-mono">{org.phone}</p>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs">{org._count.events}</td>
                        <td className="px-4 py-3">
                          <Badge variant={org.isActive ? 'published' : 'closed'}>
                            {org.isActive ? 'Active' : 'Deactivated'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleOrg(org.id, !org.isActive)}
                          >
                            {org.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Platform Events</CardTitle>
            </CardHeader>
            <CardContent>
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
                    {data.events.map((ev) => (
                      <tr key={ev.id}>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">{ev.name}</p>
                          <Link
                            href={`/event/${ev.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 font-mono text-xs text-slate-500 hover:text-[#EA580C]"
                          >
                            /{ev.slug} <ExternalLink className="h-3 w-3" />
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{ev.organization.name}</td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">
                          {formatDate(ev.date)}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs">{ev._count.registrations}</td>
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
                          {ev.status === 'TAKEDOWN' ? (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateEventStatus(ev.id, 'PUBLISHED')}
                            >
                              Restore
                            </Button>
                          ) : (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => updateEventStatus(ev.id, 'TAKEDOWN')}
                              className="gap-1"
                            >
                              <ShieldAlert className="h-3.5 w-3.5" />
                              Take Down
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
