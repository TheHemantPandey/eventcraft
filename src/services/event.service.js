import prisma from '@/lib/prisma';
import { slugify } from '@/lib/utils';

export function buildDefaultLandingConfig(input) {
  return {
    templateId: 'modern-summit',
    theme: {
      primaryColor: '#0F172A',
      accentColor: '#EA580C',
      fontFamily: 'Plus Jakarta Sans',
    },
    hero: {
      heading: input.name,
      subheading: input.description.slice(0, 160),
      highlights: [],
      bannerUrl: input.bannerUrl || '',
    },
    sections: [
      {
        id: 'sec-about',
        type: 'about',
        title: 'About the Event',
        enabled: true,
        data: { content: input.description },
      },
      {
        id: 'sec-schedule',
        type: 'schedule',
        title: 'Event Schedule',
        enabled: true,
        data: { items: [] },
      },
      {
        id: 'sec-speakers',
        type: 'speakers',
        title: 'Speakers / Guests',
        enabled: true,
        data: { items: [] },
      },
      {
        id: 'sec-sponsors',
        type: 'sponsors',
        title: 'Sponsors',
        enabled: false,
        data: { items: [] },
      },
      {
        id: 'sec-venue',
        type: 'venue',
        title: 'Venue Details',
        enabled: true,
        data: { address: input.venue, notes: '' },
      },
      {
        id: 'sec-faqs',
        type: 'faqs',
        title: 'FAQs',
        enabled: false,
        data: { items: [] },
      },
      {
        id: 'sec-contact',
        type: 'contact',
        title: 'Contact Information',
        enabled: true,
        data: {
          email: input.contactEmail,
          phone: input.contactPhone || '',
          notes: '',
        },
      },
    ],
  };
}

export function buildDefaultFormSchema() {
  return [
    {
      id: 'full_name',
      label: 'Full Name',
      type: 'short_text',
      required: true,
      locked: true,
      placeholder: 'Enter your full name',
      options: [],
      validation: { minLength: 2, maxLength: 100 },
    },
    {
      id: 'email',
      label: 'Email Address',
      type: 'email',
      required: true,
      locked: true,
      placeholder: 'you@example.com',
      options: [],
      validation: {},
    },
    {
      id: 'phone',
      label: 'Phone Number',
      type: 'phone',
      required: true,
      locked: true,
      placeholder: '+91 98765 43210',
      options: [],
      validation: {},
    },
  ];
}

async function generateUniqueSlug(baseText) {
  const base = slugify(baseText) || `event-${Date.now()}`;
  const existing = await prisma.event.findUnique({ where: { slug: base } });
  if (!existing) return base;
  return `${base}-${Math.random().toString(36).slice(2, 6)}`;
}

export async function createEventWithTickets(organizationId, input) {
  const slug = input.slug ? await generateUniqueSlug(input.slug) : await generateUniqueSlug(input.name);

  return prisma.event.create({
    data: {
      organizationId,
      slug,
      name: input.name,
      description: input.description,
      category: input.category,
      date: new Date(input.date),
      startTime: input.startTime,
      endTime: input.endTime,
      mode: input.mode,
      venue: input.venue,
      organizerDetails: input.organizerDetails || null,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone || null,
      bannerUrl: input.bannerUrl || null,
      logoUrl: input.logoUrl || null,
      galleryImages: input.galleryImages || [],
      promoVideoUrl: input.promoVideoUrl || null,
      status: 'DRAFT',
      maxRegistrations: input.maxRegistrations,
      regStartDate: new Date(input.regStartDate),
      regEndDate: new Date(input.regEndDate),
      landingConfig: buildDefaultLandingConfig(input),
      formSchema: buildDefaultFormSchema(),
      ticketCategories: {
        create: input.ticketCategories.map((t, index) => ({
          name: t.name,
          description: t.description || null,
          capacity: t.capacity,
          sortOrder: index,
        })),
      },
    },
    include: {
      ticketCategories: { orderBy: { sortOrder: 'asc' } },
    },
  });
}

export async function getOrgEventById(organizationId, eventId) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      ticketCategories: {
        orderBy: { sortOrder: 'asc' },
        include: {
          _count: { select: { registrations: true } },
        },
      },
      _count: { select: { registrations: true } },
    },
  });

  if (!event) return { status: 404, event: null };
  if (event.organizationId !== organizationId) return { status: 403, event: null };
  return { status: 200, event };
}
