import Link from 'next/link';
import { BrandLogo } from '@/components/layout/BrandLogo';

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-800 bg-[#0F172A] text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-3">
            <Link href="/" className="inline-block">
              <BrandLogo textClassName="text-lg text-white" />
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              No-code event landing page studio, dynamic registration forms, and instant QR passes for communities and organizations.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-800/80 bg-emerald-950/60 px-3 py-1 text-xs font-medium text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              All systems operational
            </div>
          </div>

          {/* Platform Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/#events" className="hover:text-white transition-colors">
                  Explore Events
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-white transition-colors">
                  Features
                </Link>
              </li>
            </ul>
          </div>

          {/* Organizers */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Organizers
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  Create Organization
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Organization Login
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition-colors">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Administration & Info */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Administration &amp; Info
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/admin/login" className="hover:text-white transition-colors">
                  Admin Console
                </Link>
              </li>
              <li className="text-xs leading-relaxed text-slate-400 pt-1">
                <span className="font-medium text-slate-200">Assignment Scope:</span> Free ticketing, zero-code builder, instant QR passes.
              </li>
              <li className="text-xs leading-relaxed text-slate-400">
                <span className="font-medium text-slate-200">Architecture:</span> PostgreSQL • Prisma • Resend • Cloudinary
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 EventCraft. All rights reserved.</p>
          <p className="text-slate-400">
            Built by{' '}
            <a
              href="https://hemantpandey.in/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-white hover:text-[#EA580C] transition-colors"
            >
              Hemant Pandey
            </a>{' '}
            <span className="text-slate-600">•</span>{' '}
            <span className="text-slate-500">Next.js, PostgreSQL &amp; Prisma</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
