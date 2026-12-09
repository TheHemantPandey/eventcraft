import Link from 'next/link';
import { CalendarOff } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PublicEventNotFound() {
  return (
    <div className="min-h-screen bg-[#FAFAF9] flex flex-col items-center justify-center px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400">
        <CalendarOff className="h-7 w-7" />
      </div>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Event Unavailable</h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        This event may have been unpublished, taken down, or the link may be incorrect.
      </p>
      <Link href="/" className="mt-6">
        <Button variant="outline">Back to EventCraft</Button>
      </Link>
    </div>
  );
}
