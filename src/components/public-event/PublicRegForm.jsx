'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Ticket, AlertCircle, Upload, CheckCircle2 } from 'lucide-react';
import { buildRegistrationSchema } from '@/validations/registration.schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';

export function PublicRegForm({ event, categories, overallRemaining, accentColor = '#EA580C' }) {
  const router = useRouter();
  const { toast } = useToast();
  const fields = Array.isArray(event.formSchema) ? event.formSchema : [];

  const firstAvailable = categories.find((c) => c.remaining > 0);
  const [selectedTier, setSelectedTier] = useState(firstAvailable?.id || '');
  const [values, setValues] = useState(() => {
    const init = {};
    for (const f of fields) {
      init[f.id] = f.type === 'checkbox' ? [] : '';
    }
    return init;
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploadingField, setUploadingField] = useState('');

  const now = new Date();
  const notStarted = now < new Date(event.regStartDate);
  const expired = now > new Date(event.regEndDate);
  const soldOut = overallRemaining <= 0 || !firstAvailable;
  const closed = event.status !== 'PUBLISHED';
  const registrationDisabled = closed || notStarted || expired || soldOut;

  const zodSchema = useMemo(() => buildRegistrationSchema(fields), [fields]);

  function updateVal(id, val) {
    setValues((prev) => ({ ...prev, [id]: val }));
    setFieldErrors((prev) => ({ ...prev, [id]: undefined }));
  }

  function toggleCheckbox(id, option) {
    const current = Array.isArray(values[id]) ? values[id] : [];
    const next = current.includes(option)
      ? current.filter((o) => o !== option)
      : [...current, option];
    updateVal(id, next);
  }

  async function handleFileUpload(id, file) {
    if (!file) return;
    setUploadingField(id);
    setFieldErrors((p) => ({ ...p, [id]: undefined }));
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'eventcraft/submissions');
      fd.append('eventSlug', event.slug);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      updateVal(id, data.url);
    } catch (err) {
      setFieldErrors((p) => ({ ...p, [id]: err.message }));
    } finally {
      setUploadingField('');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (uploadingField) {
      toast({ title: 'Upload in progress', description: 'Please wait for your file upload to finish.', variant: 'info' });
      return;
    }
    setServerError('');
    setFieldErrors({});

    if (!selectedTier) {
      const msg = 'Please select a ticket category.';
      setServerError(msg);
      toast({ title: 'Ticket required', description: msg, variant: 'error' });
      return;
    }

    const parsed = zodSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      const firstMsg = parsed.error.issues[0]?.message || 'Please check highlighted fields.';
      setServerError(firstMsg);
      toast({ title: 'Check your details', description: firstMsg, variant: 'error' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/public/events/${event.slug}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketCategoryId: selectedTier,
          responses: parsed.data,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        const errMsg = json.error || 'Could not complete registration.';
        setServerError(errMsg);
        toast({ title: 'Registration error', description: errMsg, variant: 'error' });
        return;
      }
      toast({ title: 'Registration confirmed!', description: `ID: ${json.registrationCode}`, variant: 'success' });
      router.push(`/event/${event.slug}/confirmation/${json.registrationCode}`);
    } catch {
      const netMsg = 'Network error. Please try again.';
      setServerError(netMsg);
      toast({ title: 'Network error', description: netMsg, variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Register for Event</h2>
          <p className="text-xs text-slate-500">All passes are free • Instant confirmation</p>
        </div>
        <Badge variant={overallRemaining > 0 ? 'published' : 'closed'} className="font-mono tabular-nums">
          {overallRemaining} seats left
        </Badge>
      </div>

      {registrationDisabled ? (
        <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            {closed && 'Registrations are currently closed for this event.'}
            {!closed && notStarted && 'Registrations have not opened yet.'}
            {!closed && !notStarted && expired && 'Registration deadline has passed.'}
            {!closed && !notStarted && !expired && soldOut && 'All seats are sold out.'}
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        {serverError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {serverError}
          </div>
        ) : null}

        {/* Ticket Categories */}
        <div className="space-y-2">
          <Label>Select Ticket Tier *</Label>
          <div className="space-y-2">
            {categories.map((cat) => {
              const unavailable = cat.remaining <= 0 || registrationDisabled;
              const isSelected = selectedTier === cat.id;
              return (
                <label
                  key={cat.id}
                  className={`flex items-start justify-between gap-3 rounded-lg border p-3 transition-colors ${
                    unavailable
                      ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                      : isSelected
                      ? 'cursor-pointer border-[#EA580C] bg-orange-50/40'
                      : 'cursor-pointer border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <input
                      type="radio"
                      name="ticketCategory"
                      disabled={unavailable}
                      checked={isSelected}
                      onChange={() => setSelectedTier(cat.id)}
                      className="mt-0.5 h-4 w-4 accent-[#EA580C]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                        <Ticket className="h-3.5 w-3.5 text-slate-400" />
                        {cat.name}
                      </p>
                      {cat.description ? (
                        <p className="text-xs text-slate-500 mt-0.5">{cat.description}</p>
                      ) : null}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-slate-600 tabular-nums">
                    {cat.remaining > 0 ? `${cat.remaining} left` : 'Full'}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Dynamic Form Fields */}
        {!registrationDisabled ? (
          <div className="space-y-3.5 pt-1">
            {fields.map((field) => {
              const err = fieldErrors[field.id];
              return (
                <div key={field.id} className="space-y-1.5">
                  <Label htmlFor={`reg_${field.id}`}>
                    {field.label} {field.required ? '*' : ''}
                  </Label>

                  {field.type === 'long_text' ? (
                    <Textarea
                      id={`reg_${field.id}`}
                      rows={3}
                      placeholder={field.placeholder || ''}
                      value={values[field.id] || ''}
                      onChange={(e) => updateVal(field.id, e.target.value)}
                    />
                  ) : field.type === 'dropdown' ? (
                    <select
                      id={`reg_${field.id}`}
                      value={values[field.id] || ''}
                      onChange={(e) => updateVal(field.id, e.target.value)}
                      className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900"
                    >
                      <option value="">Select an option</option>
                      {(field.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'radio' ? (
                    <div className="space-y-1.5 pt-0.5">
                      {(field.options || []).map((opt) => (
                        <label key={opt} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                          <input
                            type="radio"
                            name={`reg_${field.id}`}
                            checked={values[field.id] === opt}
                            onChange={() => updateVal(field.id, opt)}
                            className="h-4 w-4 accent-[#EA580C]"
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  ) : field.type === 'checkbox' ? (
                    <div className="space-y-1.5 pt-0.5">
                      {(field.options || []).map((opt) => (
                        <label key={opt} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={(values[field.id] || []).includes(opt)}
                            onChange={() => toggleCheckbox(field.id, opt)}
                            className="h-4 w-4 accent-[#EA580C]"
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  ) : field.type === 'file' ? (
                    <div className="space-y-1.5">
                      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 hover:border-[#EA580C]">
                        {uploadingField === field.id ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#EA580C]" />
                            Uploading...
                          </>
                        ) : values[field.id] ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            File uploaded (click to replace)
                          </>
                        ) : (
                          <>
                            <Upload className="h-3.5 w-3.5 text-slate-400" />
                            Upload PDF or Image (max 5MB)
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,application/pdf"
                          className="hidden"
                          onChange={(e) => handleFileUpload(field.id, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  ) : (
                    <Input
                      id={`reg_${field.id}`}
                      type={
                        field.type === 'email'
                          ? 'email'
                          : field.type === 'number'
                          ? 'number'
                          : field.type === 'date'
                          ? 'date'
                          : field.type === 'phone'
                          ? 'tel'
                          : 'text'
                      }
                      placeholder={field.placeholder || ''}
                      value={values[field.id] || ''}
                      onChange={(e) => updateVal(field.id, e.target.value)}
                    />
                  )}

                  {err ? <p className="text-xs text-red-600">{err}</p> : null}
                </div>
              );
            })}

            <Button
              type="submit"
              className="w-full"
              disabled={submitting || Boolean(uploadingField)}
              style={{ backgroundColor: accentColor }}
            >
              {uploadingField ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading file...
                </>
              ) : submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Confirming Registration...
                </>
              ) : (
                'Complete Free Registration'
              )}
            </Button>
          </div>
        ) : null}
      </form>
    </div>
  );
}
