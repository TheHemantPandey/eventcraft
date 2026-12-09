import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2, Calendar, MapPin, Ticket, ArrowLeft } from 'lucide-react';
import prisma from '@/lib/prisma';
import { formatDate } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QrTicketCard } from '@/components/public-event/QrTicketCard';

export const dynamic = 'force-dynamic';

export default async function RegistrationConfirmationPage({ params }) {
  const { slug, code } = await params;

  const registration = await prisma.registration.findUnique({
    where: { registrationCode: code },
    include: {
      event: {
        select: {
          name: true,
          slug: true,
          date: true,
          startTime: true,
          endTime: true,
          mode: true,
          venue: true,
          contactEmail: true,
        },
      },
      ticketCategory: { select: { name: true } },
    },
  });

  if (!registration || registration.event.slug !== slug) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#FAFAF9] px-4 py-12">
      <div className="mx-auto max-w-xl space-y-6">
        <Link
          href={`/event/${slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Event Page
        </Link>

        <Card>
          <CardHeader className="text-center pb-4">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <CardTitle className="text-2xl">You&apos;re Registered!</CardTitle>
            <p className="text-sm text-slate-600">
              A confirmation email has been sent to{' '}
              <span className="font-medium text-slate-900">
                {registration.participantEmail}
              </span>
              .
            </p>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Registration ID
              </p>
              <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-slate-900">
                {registration.registrationCode}
              </p>
            </div>

            <QrTicketCard
              registrationCode={registration.registrationCode}
              eventName={registration.event.name}
              participantName={registration.participantName}
              ticketName={registration.ticketCategory.name}
            />

            <div className="space-y-2.5 text-sm">
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-2">
                <span className="text-slate-500">Event</span>
                <span className="text-right font-semibold text-slate-900">
                  {registration.event.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <Ticket className="h-4 w-4" /> Ticket Tier
                </span>
                <span className="font-medium text-slate-900">
                  {registration.ticketCategory.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-2">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <Calendar className="h-4 w-4" /> Date &amp; Time
                </span>
                <span className="font-mono text-xs text-slate-800">
                  {formatDate(registration.event.date)} • {registration.event.startTime}–
                  {registration.event.endTime}
                </span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <span className="flex items-center gap-1.5 text-slate-500">
                  <MapPin className="h-4 w-4" /> Location
                </span>
                <span className="text-right text-slate-800">
                  {registration.event.mode === 'ONLINE'
                    ? `Online (${registration.event.venue})`
                    : registration.event.venue}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <Link href={`/event/${slug}`}>
                <Button variant="outline" className="w-full">
                  Return to Event Details
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
