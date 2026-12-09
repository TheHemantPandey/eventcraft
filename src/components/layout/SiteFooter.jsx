import Link from 'next/link';

export function SiteFooter({ compact = false }) {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div
        className={`mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 ${
          compact ? 'py-4' : 'py-8'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#EA580C] text-xs font-bold text-white">
            EC
          </span>
          <div>
            <p className="font-heading text-sm font-bold text-slate-900">EventCraft</p>
            {!compact ? (
              <p className="text-xs text-slate-500">
                No-code event pages, ticketing &amp; attendee management.
              </p>
            ) : null}
          </div>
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
