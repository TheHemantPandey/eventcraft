'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { orgUpdateSchema } from '@/validations/auth.schema';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ImageUploadField } from '@/components/ui/image-upload';
import { useToast } from '@/components/ui/toast';

export default function AccountSettingsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    logoUrl: '',
    description: '',
  });

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((json) => {
        if (active && json.organization) {
          setForm({
            name: json.organization.name || '',
            email: json.organization.email || '',
            phone: json.organization.phone || '',
            logoUrl: json.organization.logoUrl || '',
            description: json.organization.description || '',
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (uploading) {
      toast({ title: 'Please wait', description: 'Logo upload is still finishing.', variant: 'info' });
      return;
    }

    const parsed = orgUpdateSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrs = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key && !nextErrs[key]) nextErrs[key] = issue.message;
      }
      setFieldErrors(nextErrs);
      toast({
        title: 'Validation error',
        description: parsed.error.issues[0]?.message || 'Check highlighted fields.',
        variant: 'error',
      });
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not update profile');
      toast({ title: 'Profile updated', description: 'Organization details saved.', variant: 'success' });
      router.refresh();
    } catch (err) {
      toast({ title: 'Update failed', description: err.message, variant: 'error' });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="mx-auto max-w-2xl h-96 animate-pulse rounded-xl border border-slate-200 bg-white" />;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Organization Profile
        </h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
          <CardDescription>
            Update your organization name, contact phone, description, or logo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Organization Logo</Label>
              <ImageUploadField
                value={form.logoUrl}
                onChange={(url) => setForm((p) => ({ ...p, logoUrl: url }))}
                onUploadingChange={setUploading}
                folder="eventcraft/logos"
                label="Upload new organization logo"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="org_name">Organization Name *</Label>
              <Input
                id="org_name"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
              {fieldErrors.name ? <p className="text-xs text-red-600">{fieldErrors.name}</p> : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="org_email">Email (Login ID)</Label>
                <Input id="org_email" value={form.email} disabled className="bg-slate-50 text-slate-500" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="org_phone">Phone Number *</Label>
                <Input
                  id="org_phone"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+91 98450 12345"
                />
                {fieldErrors.phone ? <p className="text-xs text-red-600">{fieldErrors.phone}</p> : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="org_desc">Description</Label>
              <Textarea
                id="org_desc"
                rows={4}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
              {fieldErrors.description ? (
                <p className="text-xs text-red-600">{fieldErrors.description}</p>
              ) : null}
            </div>

            <Button type="submit" disabled={saving || uploading}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                'Save Profile Changes'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
