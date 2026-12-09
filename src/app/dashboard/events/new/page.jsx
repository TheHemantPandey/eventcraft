'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, Loader2, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ImageUploadField } from '@/components/ui/image-upload';
import { useToast } from '@/components/ui/toast';
import { slugify } from '@/lib/utils';

const STEPS = [
  { id: 1, title: 'Basic Details' },
  { id: 2, title: 'Media & Links' },
  { id: 3, title: 'Tickets & Capacity' },
];

export default function NewEventPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [activeUploads, setActiveUploads] = useState(0);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    category: 'Technology',
    date: '',
    startTime: '10:00',
    endTime: '17:00',
    mode: 'OFFLINE',
    venue: '',
    organizerDetails: '',
    contactEmail: '',
    contactPhone: '',
    bannerUrl: '',
    logoUrl: '',
    galleryImages: [],
    promoVideoUrl: '',
    maxRegistrations: 100,
    regStartDate: new Date().toISOString().slice(0, 10),
    regEndDate: '',
    ticketCategories: [
      { name: 'General Pass', description: 'Standard free entry', capacity: 100 },
    ],
  });

  function updateField(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'name' && !prev.slugEdited) {
        next.slug = slugify(value);
      }
      return next;
    });
  }

  function addTicketTier() {
    setForm((prev) => ({
      ...prev,
      ticketCategories: [
        ...prev.ticketCategories,
        { name: '', description: '', capacity: 50 },
      ],
    }));
  }

  function updateTicketTier(idx, key, val) {
    setForm((prev) => ({
      ...prev,
      ticketCategories: prev.ticketCategories.map((t, i) =>
        i === idx ? { ...t, [key]: val } : t
      ),
    }));
  }

  function removeTicketTier(idx) {
    if (form.ticketCategories.length <= 1) return;
    setForm((prev) => ({
      ...prev,
      ticketCategories: prev.ticketCategories.filter((_, i) => i !== idx),
    }));
  }

  function addGalleryImage(url) {
    if (!url) return;
    setForm((prev) => {
      if (prev.galleryImages.length >= 5) {
        toast({ title: 'Gallery limit reached', description: 'Maximum 5 gallery images allowed.', variant: 'error' });
        return prev;
      }
      return { ...prev, galleryImages: [...prev.galleryImages, url] };
    });
  }

  function handleUploadingChange(isUploading) {
    setActiveUploads((c) => Math.max(0, c + (isUploading ? 1 : -1)));
  }

  function removeGalleryImage(idx) {
    setForm((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((_, i) => i !== idx),
    }));
  }

  function validateStep() {
    setError('');
    if (step === 1) {
      if (form.name.trim().length < 3) return 'Event name must be at least 3 characters.';
      if (form.description.trim().length < 10) return 'Description must be at least 10 characters.';
      if (!form.date) return 'Event date is required.';
      if (!form.venue.trim()) return 'Venue or meeting link is required.';
      if (!form.contactEmail.trim()) return 'Contact email is required.';
    }
    if (step === 3) {
      if (!form.regStartDate || !form.regEndDate) return 'Registration start and end dates are required.';
      if (new Date(form.regEndDate) < new Date(form.regStartDate)) {
        return 'Registration end date must be after start date.';
      }
      if (form.ticketCategories.some((t) => !t.name.trim() || Number(t.capacity) < 1)) {
        return 'Every ticket category needs a name and capacity of at least 1.';
      }
    }
    return '';
  }

  function handleNext() {
    if (activeUploads > 0) {
      toast({ title: 'Upload in progress', description: 'Please wait for your image upload to finish.', variant: 'info' });
      return;
    }
    const err = validateStep();
    if (err) {
      setError(err);
      toast({ title: 'Missing or invalid field', description: err, variant: 'error' });
      return;
    }
    setStep((s) => Math.min(3, s + 1));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (activeUploads > 0) {
      toast({ title: 'Upload in progress', description: 'Please wait for image uploads to finish.', variant: 'info' });
      return;
    }
    const err = validateStep();
    if (err) {
      setError(err);
      toast({ title: 'Missing or invalid field', description: err, variant: 'error' });
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create event.');
        toast({ title: 'Could not create event', description: data.error || 'Check your inputs.', variant: 'error' });
        return;
      }
      toast({ title: 'Event created!', description: 'Customize your landing page and publish when ready.', variant: 'success' });
      router.push(`/dashboard/events/${data.event.id}/edit`);
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      toast({ title: 'Network error', description: 'Please try again.', variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Create New Event
          </h1>
        </div>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-3 gap-2">
        {STEPS.map((s) => {
          const active = step === s.id;
          const done = step > s.id;
          return (
            <div
              key={s.id}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium ${
                active
                  ? 'border-[#EA580C] bg-orange-50/70 text-[#EA580C]'
                  : done
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-500'
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current text-xs">
                {done ? <Check className="h-3 w-3" /> : s.id}
              </span>
              <span className="truncate">{s.title}</span>
            </div>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{STEPS[step - 1].title}</CardTitle>
          <CardDescription>
            {step === 1 && 'Core details shown on your event card and public landing page.'}
            {step === 2 && 'Upload your event banner, logo, and optional gallery media.'}
            {step === 3 && 'Configure free ticket tiers, seat limits, and registration dates.'}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            {step === 1 ? (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="name">Event Name *</Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="BuildWithAI Summit 2027"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="slug">Public URL Slug</Label>
                    <Input
                      id="slug"
                      value={form.slug}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, slug: slugify(e.target.value), slugEdited: true }))
                      }
                      placeholder="buildwithai-summit-2027"
                      className="font-mono text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="category">Category *</Label>
                    <Input
                      id="category"
                      value={form.category}
                      onChange={(e) => updateField('category', e.target.value)}
                      placeholder="Technology, Workshop, Hackathon"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="description">Event Description *</Label>
                  <Textarea
                    id="description"
                    rows={4}
                    value={form.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    placeholder="What is this event about, who should attend, and what will they learn?"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="date">Event Date *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={form.date}
                      onChange={(e) => updateField('date', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="startTime">Start Time *</Label>
                    <Input
                      id="startTime"
                      type="time"
                      value={form.startTime}
                      onChange={(e) => updateField('startTime', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="endTime">End Time *</Label>
                    <Input
                      id="endTime"
                      type="time"
                      value={form.endTime}
                      onChange={(e) => updateField('endTime', e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="mode">Mode *</Label>
                    <select
                      id="mode"
                      value={form.mode}
                      onChange={(e) => updateField('mode', e.target.value)}
                      className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]/30"
                    >
                      <option value="OFFLINE">Offline (In-Person)</option>
                      <option value="ONLINE">Online (Virtual)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="venue">
                      {form.mode === 'ONLINE' ? 'Meeting / Stream Link *' : 'Venue Address *'}
                    </Label>
                    <Input
                      id="venue"
                      value={form.venue}
                      onChange={(e) => updateField('venue', e.target.value)}
                      placeholder={
                        form.mode === 'ONLINE'
                          ? 'https://meet.google.com/...'
                          : 'NIMHANS Convention Centre, Bengaluru'
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="contactEmail">Contact Email *</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      value={form.contactEmail}
                      onChange={(e) => updateField('contactEmail', e.target.value)}
                      placeholder="events@craftlabs.in"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="contactPhone">Contact Phone</Label>
                    <Input
                      id="contactPhone"
                      value={form.contactPhone}
                      onChange={(e) => updateField('contactPhone', e.target.value)}
                      placeholder="+91 98450 12345"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="organizerDetails">Organizer Details</Label>
                  <Input
                    id="organizerDetails"
                    value={form.organizerDetails}
                    onChange={(e) => updateField('organizerDetails', e.target.value)}
                    placeholder="Hosted by CraftLabs Tech Community"
                  />
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <Label>Event Banner</Label>
                  <ImageUploadField
                    value={form.bannerUrl}
                    onChange={(url) => updateField('bannerUrl', url)}
                    onUploadingChange={handleUploadingChange}
                    folder="eventcraft/banners"
                    label="Upload wide event banner"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Event Logo</Label>
                  <ImageUploadField
                    value={form.logoUrl}
                    onChange={(url) => updateField('logoUrl', url)}
                    onUploadingChange={handleUploadingChange}
                    folder="eventcraft/logos"
                    label="Upload square event logo"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Gallery Images (Max 5 — {form.galleryImages.length}/5)</Label>
                  {form.galleryImages.length > 0 ? (
                    <div className="flex flex-wrap gap-3">
                      {form.galleryImages.map((img, i) => (
                        <div key={i} className="relative">
                          <img
                            src={img}
                            alt={`Gallery ${i + 1}`}
                            className="h-20 w-24 rounded-lg border border-slate-200 object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(i)}
                            className="absolute -right-2 -top-2 rounded-full bg-red-600 p-1 text-white shadow-xs cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : null}
                  {form.galleryImages.length < 5 ? (
                    <ImageUploadField
                      value=""
                      onChange={addGalleryImage}
                      onUploadingChange={handleUploadingChange}
                      folder="eventcraft/gallery"
                      label={`Add gallery photo (${5 - form.galleryImages.length} remaining)`}
                    />
                  ) : (
                    <p className="text-xs text-slate-500">Maximum 5 gallery images reached.</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="promoVideoUrl">Promotional Video Link (Optional)</Label>
                  <Input
                    id="promoVideoUrl"
                    type="url"
                    value={form.promoVideoUrl}
                    onChange={(e) => updateField('promoVideoUrl', e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=..."
                  />
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="maxRegistrations">Max Total Seats *</Label>
                    <Input
                      id="maxRegistrations"
                      type="number"
                      min={1}
                      value={form.maxRegistrations}
                      onChange={(e) => updateField('maxRegistrations', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="regStartDate">Registration Opens *</Label>
                    <Input
                      id="regStartDate"
                      type="date"
                      value={form.regStartDate}
                      onChange={(e) => updateField('regStartDate', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="regEndDate">Registration Closes *</Label>
                    <Input
                      id="regEndDate"
                      type="date"
                      value={form.regEndDate}
                      onChange={(e) => updateField('regEndDate', e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Free Ticket Categories *</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addTicketTier}
                      className="gap-1"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Tier
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {form.ticketCategories.map((tier, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Tier #{idx + 1}
                          </span>
                          {form.ticketCategories.length > 1 ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeTicketTier(idx)}
                              className="h-7 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          ) : null}
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                          <div className="sm:col-span-2 space-y-1">
                            <Label>Ticket Name *</Label>
                            <Input
                              value={tier.name}
                              onChange={(e) => updateTicketTier(idx, 'name', e.target.value)}
                              placeholder="General Pass, Student Pass, VIP"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label>Seat Quantity *</Label>
                            <Input
                              type="number"
                              min={1}
                              value={tier.capacity}
                              onChange={(e) => updateTicketTier(idx, 'capacity', e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <Label>Description (Optional)</Label>
                          <Input
                            value={tier.description}
                            onChange={(e) => updateTicketTier(idx, 'description', e.target.value)}
                            placeholder="What is included in this pass?"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                disabled={step === 1 || submitting}
              >
                Previous
              </Button>

              {step < 3 ? (
                <Button type="button" onClick={handleNext} disabled={activeUploads > 0} className="gap-1.5">
                  {activeUploads > 0 ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      Next Step
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              ) : (
                <Button type="submit" disabled={submitting || activeUploads > 0} className="gap-1.5">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating Event...
                    </>
                  ) : (
                    'Create Event (Draft)'
                  )}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
