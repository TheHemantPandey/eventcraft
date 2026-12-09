'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { useToast } from '@/components/ui/toast';

export function PublicEventTopBar({ slug, organization }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || window.location.origin).replace(/\/$/, '');
    const url = `${baseUrl}/event/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast({
        title: 'Event link copied',
        description: url,
        variant: 'success',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: 'Could not copy link',
        description: 'Copy the URL directly from your browser address bar.',
        variant: 'error',
      });
    }
  }

  return (
    <div className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Back link + Mini Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Explore Events
          </Link>
          <span className="hidden sm:inline-block h-4 w-px bg-slate-200" />
          <Link href="/" className="hidden sm:inline-flex shrink-0">
            <BrandLogo size={22} textClassName="text-sm" />
          </Link>
        </div>

        {/* Right: Host Badge + Share Link */}
        <div className="flex items-center gap-2.5 min-w-0">
          {organization ? (
            <div className="hidden md:inline-flex items-center gap-2 rounded-full border border-slate-200 bg-[#FAFAF9] py-1 pl-1.5 pr-3">
              {organization.logoUrl ? (
                <img
                  src={organization.logoUrl}
                  alt={organization.name}
                  className="h-5 w-5 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[10px] font-semibold text-white">
                  {organization.name?.[0]?.toUpperCase() || 'O'}
                </span>
              )}
              <span className="max-w-[200px] truncate text-xs text-slate-600">
                Hosted by <strong className="font-medium text-slate-900">{organization.name}</strong>
              </span>
            </div>
          ) : null}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="h-8 gap-1.5 text-xs shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                Share Link
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
