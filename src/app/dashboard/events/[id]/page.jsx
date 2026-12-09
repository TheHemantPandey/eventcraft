'use client';

import { useEffect, useState, useCallback, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Search,
  Settings,
  Trash2,
  Users,
  Ticket,
  Ban,
  CheckCircle2,
  Eye,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ParticipantModal } from '@/components/event-manage/ParticipantModal';
import { RegistrationsChart } from '@/components/event-manage/RegistrationsChart';
import { formatDate } from '@/lib/utils';

export default function EventManagePage({ params }) {
  const { id } = use(params);
  const router = useRouter();

  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [registrationDates, setRegistrationDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    ticketCategoryId: 'ALL',
    dateFrom: '',
    dateTo: '',
  });

  const fetchData = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (filters.search) qs.set('search', filters.search);
      if (filters.ticketCategoryId !== 'ALL') qs.set('ticketCategoryId', filters.ticketCategoryId);
      if (filters.dateFrom) qs.set('dateFrom', filters.dateFrom);
      if (filters.dateTo) qs.set('dateTo', filters.dateTo);

      const res = await fetch(`/api/events/${id}/participants?${qs.toString()}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load event');
      setEvent(json.event);
      setParticipants(json.participants || []);
      setRegistrationDates(json.registrationDates || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchData]);

  async function updateStatus(status, msg) {
    setActionLoading(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`/api/events/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Action failed');
      setEvent((prev) => ({ ...prev, status: json.event.status }));
      setNotice(msg);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDelete() {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/events/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || 'Could not delete event');
      }
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err.message);
      setActionLoading(false);
      setConfirmDelete(false);
    }
  }

  function buildExportUrl() {
    const qs = new URLSearchParams();
    if (filters.search) qs.set('search', filters.search);
    if (filters.ticketCategoryId !== 'ALL') qs.set('ticketCategoryId', filters.ticketCategoryId);
    if (filters.dateFrom) qs.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) qs.set('dateTo', filters.dateTo);
    return `/api/events/${id}/export?${qs.toString()}`;
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error || 'Event not found.'}
      </div>
    );
  }

  const totalRegistered = event._count?.registrations || 0;
  const seatsRemaining = Math.max(0, event.maxRegistrations - totalRegistered);
  const fillPct =
    event.maxRegistrations > 0
      ? Math.min(100, Math.round((totalRegistered / event.maxRegistrations) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900">{event.name}</h1>
            <Badge
              variant={
                event.status === 'PUBLISHED'
                  ? 'published'
                  : event.status === 'DRAFT'
                  ? 'draft'
                  : 'closed'
              }
            >
              {event.status}
            </Badge>
          </div>
          <p className="mt-1 font-mono text-xs text-slate-500">/event/{event.slug}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/dashboard/events/${id}/edit`}>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Settings className="h-3.5 w-3.5" />
              Edit in Studio
            </Button>
          </Link>

          {event.status === 'PUBLISHED' ? (
            <>
              <Link href={`/event/${event.slug}`} target="_blank">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Public Page
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                disabled={actionLoading}
                onClick={() => updateStatus('CLOSED', 'Registrations closed.')}
                className="gap-1.5"
              >
                <Ban className="h-3.5 w-3.5" />
                Close Regs
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={actionLoading}
                onClick={() => updateStatus('DRAFT', 'Event moved to Draft.')}
              >
                Unpublish
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              disabled={actionLoading || event.status === 'TAKEDOWN'}
              onClick={() => updateStatus('PUBLISHED', 'Event published!')}
              className="gap-1.5"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Publish
            </Button>
          )}

          {event.status !== 'CANCELLED' && event.status !== 'TAKEDOWN' ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={actionLoading}
              onClick={() => updateStatus('CANCELLED', 'Event cancelled.')}
              className="text-amber-700 hover:bg-amber-50 gap-1"
            >
              <XCircle className="h-3.5 w-3.5" />
              Cancel
            </Button>
          ) : null}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setConfirmDelete(true)}
            className="text-red-600 hover:bg-red-50 gap-1"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </Button>
        </div>
      </div>

      {notice ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
          {notice}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">Total Registrations</span>
              <Users className="h-4 w-4 text-[#EA580C]" />
            </div>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-slate-900">
              {totalRegistered}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">Seats Remaining</span>
              <Ticket className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-emerald-700">
              {seatsRemaining}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">Capacity Filled</span>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {totalRegistered} / {event.maxRegistrations}
              </span>
            </div>
            <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-slate-900">
              {fillPct}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Per-Tier Breakdown */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Registrations by Ticket Tier</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {event.ticketCategories.map((tier) => {
            const count = tier._count?.registrations || 0;
            const pct = tier.capacity > 0 ? Math.min(100, Math.round((count / tier.capacity) * 100)) : 0;
            return (
              <div key={tier.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-900">{tier.name}</span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    {count} / {tier.capacity}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-[#EA580C] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Registrations Over Time Chart */}
      <RegistrationsChart registrationDates={registrationDates} />

      {/* Participant Management Table */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">
            Participants ({participants.length})
          </CardTitle>
          <a href={buildExportUrl()}>
            <Button variant="outline" size="sm" className="gap-1.5">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </a>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Search & Filters */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative sm:col-span-2">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by name, email, phone, or ID..."
                value={filters.search}
                onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
                className="pl-9"
              />
            </div>

            <select
              value={filters.ticketCategoryId}
              onChange={(e) =>
                setFilters((p) => ({ ...p, ticketCategoryId: e.target.value }))
              }
              className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="ALL">All Ticket Tiers</option>
              {event.ticketCategories.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            <Input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters((p) => ({ ...p, dateFrom: e.target.value }))}
              aria-label="Filter from date"
              title="From date"
            />

            <Input
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters((p) => ({ ...p, dateTo: e.target.value }))}
              aria-label="Filter to date"
              title="To date"
            />
          </div>

          {filters.search ||
          filters.ticketCategoryId !== 'ALL' ||
          filters.dateFrom ||
          filters.dateTo ? (
            <div className="flex justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() =>
                  setFilters({ search: '', ticketCategoryId: 'ALL', dateFrom: '', dateTo: '' })
                }
                className="text-xs text-slate-600 hover:text-slate-900"
              >
                Clear Filters
              </Button>
            </div>
          ) : null}

          {participants.length === 0 ? (
            <div className="py-12 text-center">
              <Users className="mx-auto h-9 w-9 text-slate-300" />
              <p className="mt-2 text-sm font-medium text-slate-900">
                No matching participants
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try clearing filters or share your public event link to collect registrations.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Reg ID</th>
                    <th className="px-4 py-3">Participant</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Ticket Tier</th>
                    <th className="px-4 py-3">Registered</th>
                    <th className="px-4 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {participants.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {p.registrationCode}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{p.participantName}</p>
                        <p className="text-xs text-slate-500">{p.participantEmail}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {p.participantPhone}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="default">{p.ticketCategory?.name}</Badge>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">
                        {formatDate(p.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedParticipant(p)}
                          className="gap-1"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <ParticipantModal
        participant={selectedParticipant}
        formSchema={event.formSchema}
        onClose={() => setSelectedParticipant(null)}
      />

      {confirmDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Delete Event?</h3>
            <p className="text-sm text-slate-600">
              This will permanently delete <strong>{event.name}</strong> and all{' '}
              {totalRegistered} registrations. This cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setConfirmDelete(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={actionLoading}
                onClick={handleDelete}
              >
                {actionLoading ? 'Deleting...' : 'Delete Permanently'}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
