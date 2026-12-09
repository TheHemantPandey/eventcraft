'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageUploadField } from '@/components/ui/image-upload';
import { useToast } from '@/components/ui/toast';
import { LandingBuilder } from '@/components/landing-builder/LandingBuilder';
import { FormBuilder } from '@/components/form-builder/FormBuilder';

export default function EditEventStudioPage({ params }) {
  const { id } = use(params);
  const { toast } = useToast();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeUploads, setActiveUploads] = useState(0);
  const [tab, setTab] = useState('landing');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const [details, setDetails] = useState({});
  const [landingConfig, setLandingConfig] = useState({});
  const [formSchema, setFormSchema] = useState([]);
  const [ticketsState, setTicketsState] = useState({
    maxRegistrations: 100,
    regStartDate: '',
    regEndDate: '',
    ticketCategories: [],
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch(`/api/events/${id}`);
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Could not load event');
        if (!active) return;
        const ev = json.event;
        setEvent(ev);
        setDetails({
          name: ev.name,
          description: ev.description,
          category: ev.category,
          date: ev.date?.slice(0, 10) || '',
          startTime: ev.startTime,
          endTime: ev.endTime,
          mode: ev.mode,
          venue: ev.venue,
          organizerDetails: ev.organizerDetails || '',
          contactEmail: ev.contactEmail,
          contactPhone: ev.contactPhone || '',
          bannerUrl: ev.bannerUrl || '',
          logoUrl: ev.logoUrl || '',
          galleryImages: Array.isArray(ev.galleryImages) ? ev.galleryImages : [],
          promoVideoUrl: ev.promoVideoUrl || '',
        });
        setLandingConfig(ev.landingConfig || {});
        setFormSchema(Array.isArray(ev.formSchema) ? ev.formSchema : []);
        setTicketsState({
          maxRegistrations: ev.maxRegistrations,
          regStartDate: ev.regStartDate?.slice(0, 10) || '',
          regEndDate: ev.regEndDate?.slice(0, 10) || '',
          ticketCategories: ev.ticketCategories || [],
        });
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
  }, [id]);

  async function patchEvent(payload, successMsg) {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`/api/events/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Save failed');
      setEvent((prev) => ({ ...prev, ...json.event }));
      setNotice(successMsg);
      toast({ title: successMsg, variant: 'success' });
    } catch (err) {
      setError(err.message);
      toast({ title: 'Save failed', description: err.message, variant: 'error' });
    } finally {
      setSaving(false);
    }
  }

  async function saveTickets() {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`/api/events/${id}/tickets`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ticketsState),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not update tickets');
      setEvent(json.event);
      setTicketsState((p) => ({ ...p, ticketCategories: json.event.ticketCategories }));
      setNotice('Ticket categories and capacity saved.');
      toast({ title: 'Tickets & capacity saved', variant: 'success' });
    } catch (err) {
      setError(err.message);
      toast({ title: 'Could not update tickets', description: err.message, variant: 'error' });
    } finally {
      setSaving(false);
    }
  }

  function copyPublicUrl() {
    if (!event) return;
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || window.location.origin).replace(/\/$/, '');
    const url = `${baseUrl}/event/${event.slug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin" />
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

  return (
    <div className="space-y-6">
      {/* Studio Top Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold text-slate-900">{event.name}</h1>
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
          <Button variant="outline" size="sm" onClick={copyPublicUrl} className="gap-1.5">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy Link'}
          </Button>

          {event.status === 'PUBLISHED' ? (
            <>
              <Link href={`/event/${event.slug}`} target="_blank">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <ExternalLink className="h-3.5 w-3.5" />
                  View Live
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                disabled={saving}
                onClick={() => patchEvent({ status: 'DRAFT' }, 'Event unpublished to Draft.')}
              >
                Unpublish
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              disabled={saving || event.status === 'TAKEDOWN'}
              onClick={() => patchEvent({ status: 'PUBLISHED' }, 'Event published live!')}
              className="gap-1.5"
            >
              <Globe className="h-3.5 w-3.5" />
              Publish Event
            </Button>
          )}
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

      {/* Studio Tabs */}
      <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1.5">
        {[
          { id: 'landing', label: 'Landing Page Studio' },
          { id: 'form', label: 'Registration Form' },
          { id: 'tickets', label: 'Tickets & Capacity' },
          { id: 'details', label: 'Event Details & Media' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              tab === t.id
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'landing' ? (
        <LandingBuilder
          event={{ ...event, ...details }}
          value={landingConfig}
          onChange={setLandingConfig}
          onSave={() => patchEvent({ landingConfig }, 'Landing page saved!')}
          saving={saving}
        />
      ) : null}

      {tab === 'form' ? (
        <FormBuilder
          fields={formSchema}
          onChange={setFormSchema}
          onSave={() => patchEvent({ formSchema }, 'Registration form saved!')}
          saving={saving}
        />
      ) : null}

      {tab === 'tickets' ? (
        <Card className="max-w-3xl">
          <CardHeader>
            <CardTitle className="text-base">Ticket Categories &amp; Window</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>Max Total Seats</Label>
                <Input
                  type="number"
                  min={1}
                  value={ticketsState.maxRegistrations}
                  onChange={(e) =>
                    setTicketsState((p) => ({ ...p, maxRegistrations: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Opens</Label>
                <Input
                  type="date"
                  value={ticketsState.regStartDate}
                  onChange={(e) =>
                    setTicketsState((p) => ({ ...p, regStartDate: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label>Closes</Label>
                <Input
                  type="date"
                  value={ticketsState.regEndDate}
                  onChange={(e) =>
                    setTicketsState((p) => ({ ...p, regEndDate: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Ticket Tiers</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setTicketsState((p) => ({
                      ...p,
                      ticketCategories: [
                        ...p.ticketCategories,
                        { name: '', description: '', capacity: 50 },
                      ],
                    }))
                  }
                  className="gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Tier
                </Button>
              </div>

              {ticketsState.ticketCategories.map((tier, idx) => (
                <div
                  key={tier.id || idx}
                  className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12 sm:items-end"
                >
                  <div className="sm:col-span-4 space-y-1">
                    <Label className="text-xs">Tier Name</Label>
                    <Input
                      value={tier.name}
                      onChange={(e) =>
                        setTicketsState((p) => ({
                          ...p,
                          ticketCategories: p.ticketCategories.map((t, i) =>
                            i === idx ? { ...t, name: e.target.value } : t
                          ),
                        }))
                      }
                    />
                  </div>
                  <div className="sm:col-span-5 space-y-1">
                    <Label className="text-xs">Description</Label>
                    <Input
                      value={tier.description || ''}
                      onChange={(e) =>
                        setTicketsState((p) => ({
                          ...p,
                          ticketCategories: p.ticketCategories.map((t, i) =>
                            i === idx ? { ...t, description: e.target.value } : t
                          ),
                        }))
                      }
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <Label className="text-xs">Seats</Label>
                    <Input
                      type="number"
                      min={1}
                      value={tier.capacity}
                      onChange={(e) =>
                        setTicketsState((p) => ({
                          ...p,
                          ticketCategories: p.ticketCategories.map((t, i) =>
                            i === idx ? { ...t, capacity: e.target.value } : t
                          ),
                        }))
                      }
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    {ticketsState.ticketCategories.length > 1 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-red-600"
                        onClick={() =>
                          setTicketsState((p) => ({
                            ...p,
                            ticketCategories: p.ticketCategories.filter((_, i) => i !== idx),
                          }))
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>

            <Button type="button" onClick={saveTickets} disabled={saving}>
              {saving ? 'Saving Tickets...' : 'Save Tickets & Capacity'}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {tab === 'details' ? (
        <Card className="max-w-3xl">
          <CardHeader>
            <CardTitle className="text-base">Event Details &amp; Media</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1 sm:col-span-2">
                <Label>Event Name</Label>
                <Input
                  value={details.name || ''}
                  onChange={(e) => setDetails((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label>Category</Label>
                <Input
                  value={details.category || ''}
                  onChange={(e) => setDetails((p) => ({ ...p, category: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label>Mode</Label>
                <select
                  value={details.mode || 'OFFLINE'}
                  onChange={(e) => setDetails((p) => ({ ...p, mode: e.target.value }))}
                  className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="OFFLINE">Offline</option>
                  <option value="ONLINE">Online</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <Label>Description</Label>
              <Textarea
                rows={4}
                value={details.description || ''}
                onChange={(e) => setDetails((p) => ({ ...p, description: e.target.value }))}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={details.date || ''}
                  onChange={(e) => setDetails((p) => ({ ...p, date: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label>Start Time</Label>
                <Input
                  type="time"
                  value={details.startTime || ''}
                  onChange={(e) => setDetails((p) => ({ ...p, startTime: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label>End Time</Label>
                <Input
                  type="time"
                  value={details.endTime || ''}
                  onChange={(e) => setDetails((p) => ({ ...p, endTime: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Venue / Link</Label>
              <Input
                value={details.venue || ''}
                onChange={(e) => setDetails((p) => ({ ...p, venue: e.target.value }))}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Contact Email</Label>
                <Input
                  type="email"
                  value={details.contactEmail || ''}
                  onChange={(e) => setDetails((p) => ({ ...p, contactEmail: e.target.value }))}
                />
              </div>
              <div className="space-y-1">
                <Label>Contact Phone</Label>
                <Input
                  value={details.contactPhone || ''}
                  onChange={(e) => setDetails((p) => ({ ...p, contactPhone: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Organizer Details</Label>
              <Input
                value={details.organizerDetails || ''}
                onChange={(e) => setDetails((p) => ({ ...p, organizerDetails: e.target.value }))}
                placeholder="Hosted by..."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Event Banner</Label>
                <ImageUploadField
                  value={details.bannerUrl || ''}
                  onChange={(url) => setDetails((p) => ({ ...p, bannerUrl: url }))}
                  onUploadingChange={(b) => setActiveUploads((c) => Math.max(0, c + (b ? 1 : -1)))}
                  folder="eventcraft/banners"
                />
              </div>
              <div className="space-y-1">
                <Label>Event Logo</Label>
                <ImageUploadField
                  value={details.logoUrl || ''}
                  onChange={(url) => setDetails((p) => ({ ...p, logoUrl: url }))}
                  onUploadingChange={(b) => setActiveUploads((c) => Math.max(0, c + (b ? 1 : -1)))}
                  folder="eventcraft/logos"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Gallery Images (Max 5 — {(details.galleryImages || []).length}/5)</Label>
              {(details.galleryImages || []).length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {details.galleryImages.map((img, i) => (
                    <div key={i} className="relative">
                      <img
                        src={img}
                        alt={`Gallery ${i + 1}`}
                        className="h-20 w-24 rounded-lg border border-slate-200 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDetails((p) => ({
                            ...p,
                            galleryImages: (p.galleryImages || []).filter((_, idx) => idx !== i),
                          }))
                        }
                        className="absolute -right-2 -top-2 rounded-full bg-red-600 p-1 text-white shadow-xs cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
              {(details.galleryImages || []).length < 5 ? (
                <ImageUploadField
                  value=""
                  onChange={(url) => {
                    if (!url) return;
                    setDetails((p) => ({
                      ...p,
                      galleryImages: [...(p.galleryImages || []), url].slice(0, 5),
                    }));
                  }}
                  onUploadingChange={(b) => setActiveUploads((c) => Math.max(0, c + (b ? 1 : -1)))}
                  folder="eventcraft/gallery"
                  label={`Add gallery photo (${5 - (details.galleryImages || []).length} remaining)`}
                />
              ) : (
                <p className="text-xs text-slate-500">Maximum 5 gallery images reached.</p>
              )}
            </div>

            <div className="space-y-1">
              <Label>Promotional Video URL (Optional)</Label>
              <Input
                type="url"
                value={details.promoVideoUrl || ''}
                onChange={(e) => setDetails((p) => ({ ...p, promoVideoUrl: e.target.value }))}
                placeholder="https://www.youtube.com/watch?v=..."
              />
            </div>

            <Button
              type="button"
              onClick={() => patchEvent(details, 'Event details updated!')}
              disabled={saving || activeUploads > 0}
            >
              {activeUploads > 0 ? 'Uploading image...' : saving ? 'Saving...' : 'Save Event Details'}
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
