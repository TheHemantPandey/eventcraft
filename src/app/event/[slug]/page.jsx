import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { calculateSeatAvailability } from '@/services/registration.service';
import { LandingPageView } from '@/components/public-event/LandingPageView';
import { PublicRegForm } from '@/components/public-event/PublicRegForm';
import { SiteFooter } from '@/components/layout/SiteFooter';

export const dynamic = 'force-dynamic';

export default async function PublicEventPage({ params }) {
  const { slug } = await params;

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      organization: { select: { name: true, logoUrl: true, isActive: true } },
      ticketCategories: {
        orderBy: { sortOrder: 'asc' },
        include: { _count: { select: { registrations: true } } },
      },
      _count: { select: { registrations: true } },
    },
  });

  if (
    !event ||
    !event.organization.isActive ||
    event.status === 'DRAFT' ||
    event.status === 'TAKEDOWN'
  ) {
    notFound();
  }

  const { overallRemaining, categories } = calculateSeatAvailability(event);
  const accentColor = event.landingConfig?.theme?.accentColor || '#EA580C';

  return (
    <>
      <LandingPageView
        event={event}
        landingConfig={event.landingConfig}
        registrationSlot={
          <PublicRegForm
            event={event}
            categories={categories}
            overallRemaining={overallRemaining}
            accentColor={accentColor}
          />
        }
      />
      <SiteFooter compact />
    </>
  );
}
