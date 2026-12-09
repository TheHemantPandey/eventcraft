import prisma from '@/lib/prisma';

export class RegistrationError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function calculateSeatAvailability(event) {
  const totalRegistered = event.registrations
    ? event.registrations.length
    : event._count?.registrations || 0;

  const overallRemaining = Math.max(0, event.maxRegistrations - totalRegistered);

  const categories = (event.ticketCategories || []).map((cat) => {
    const used = cat._count?.registrations ?? 0;
    const remaining = Math.max(0, cat.capacity - used);
    return {
      ...cat,
      registered: used,
      remaining: Math.min(remaining, overallRemaining),
    };
  });

  return {
    totalRegistered,
    overallRemaining,
    categories,
  };
}

export async function registerParticipant({ slug, ticketCategoryId, responses }) {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({
      where: { slug },
      include: {
        organization: { select: { isActive: true } },
        ticketCategories: true,
      },
    });

    if (!event || !event.organization.isActive || event.status !== 'PUBLISHED') {
      throw new RegistrationError('This event is not accepting registrations.', 404);
    }

    const now = new Date();
    if (now < new Date(event.regStartDate)) {
      throw new RegistrationError('Registrations have not opened yet.', 400);
    }
    if (now > new Date(event.regEndDate)) {
      throw new RegistrationError('Registration deadline has passed.', 400);
    }

    const category = event.ticketCategories.find((c) => c.id === ticketCategoryId);
    if (!category) {
      throw new RegistrationError('Selected ticket category is invalid.', 400);
    }

    const participantName = String(responses.full_name || '').trim();
    const participantEmail = String(responses.email || '').trim().toLowerCase();
    const participantPhone = String(responses.phone || '').trim();

    if (!participantName || !participantEmail) {
      throw new RegistrationError('Full name and email are required.', 400);
    }

    const duplicate = await tx.registration.findUnique({
      where: {
        eventId_participantEmail: {
          eventId: event.id,
          participantEmail,
        },
      },
    });
    if (duplicate) {
      throw new RegistrationError(
        'You have already registered for this event with this email.',
        409
      );
    }

    const totalEventCount = await tx.registration.count({
      where: { eventId: event.id },
    });
    if (totalEventCount >= event.maxRegistrations) {
      throw new RegistrationError('All seats for this event are sold out.', 400);
    }

    const categoryCount = await tx.registration.count({
      where: { ticketCategoryId: category.id },
    });
    if (categoryCount >= category.capacity) {
      throw new RegistrationError(`"${category.name}" tickets are sold out.`, 400);
    }

    const codeSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const registrationCode = `EC-${new Date().getFullYear()}-${codeSuffix}`;

    const registration = await tx.registration.create({
      data: {
        registrationCode,
        eventId: event.id,
        ticketCategoryId: category.id,
        participantName,
        participantEmail,
        participantPhone,
        responses,
      },
    });

    return { registration, event, category };
  });
}
