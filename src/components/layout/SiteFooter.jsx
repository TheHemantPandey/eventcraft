import Link from 'next/link';
import { BrandLogo } from '@/components/layout/BrandLogo';

export function SiteFooter({ compact = false }) {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div
        className={`mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 ${
          compact ? 'py-4' : 'py-8'
        }`}
      >
        <div className="flex flex-col items-center sm:items-start">
          <BrandLogo size={28} textClassName="text-sm" />
          {!compact ? (
            <p className="mt-1 text-xs text-slate-500">
              No-code event pages, ticketing &amp; attendee management.
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-slate-600">
          <Link href="/event/buildwithai-summit-2027" className="hover:text-[#EA580C]">
            Sample Event
          </Link>
          <Link href="/register" className="hover:text-slate-900">
            Create Org
          </Link>
          <Link href="/login" className="hover:text-slate-900">
            Org Login
          </Link>
          <Link href="/admin/login" className="hover:text-slate-900">
            Admin Console
          </Link>
        </div>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} EventCraft
        </p>
      </div>
    </footer>
  );
}
