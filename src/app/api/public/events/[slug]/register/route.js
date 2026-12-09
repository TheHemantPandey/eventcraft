import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { buildRegistrationSchema } from '@/validations/registration.schema';
import { registerParticipant, RegistrationError } from '@/services/registration.service';
import { sendRegistrationConfirmationEmail } from '@/lib/email';

export async function POST(request, { params }) {
  const { slug } = await params;

  try {
    const body = await request.json();
    const { ticketCategoryId, responses } = body;

    if (!ticketCategoryId || !responses || typeof responses !== 'object') {
      return NextResponse.json(
        { error: 'Ticket category and form responses are required.' },
        { status: 400 }
      );
    }

    const event = await prisma.event.findUnique({
      where: { slug },
      select: { formSchema: true },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found.' }, { status: 404 });
    }

    const dynamicSchema = buildRegistrationSchema(event.formSchema);
    const parsed = dynamicSchema.safeParse(responses);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    const { registration, event: ev, category } = await registerParticipant({
      slug,
      ticketCategoryId,
      responses: parsed.data,
    });

    await sendRegistrationConfirmationEmail({
      to: registration.participantEmail,
      participantName: registration.participantName,
      eventName: ev.name,
      eventDate: ev.date,
      startTime: ev.startTime,
      venue: ev.venue,
      ticketName: category.name,
      registrationCode: registration.registrationCode,
    });

    return NextResponse.json(
      {
        registrationCode: registration.registrationCode,
        registration,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof RegistrationError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    if (err?.code === 'P2002') {
      const target = err?.meta?.target;
      const isEmailDuplicate = Array.isArray(target)
        ? target.includes('participantEmail')
        : String(target || '').includes('participantEmail');

      if (isEmailDuplicate) {
        return NextResponse.json(
          { error: 'You have already registered for this event with this email.' },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: 'Registration failed due to a temporary conflict. Please try again.' },
        { status: 409 }
      );
    }
    console.error('Public register error:', err);
    return NextResponse.json({ error: 'Registration failed.' }, { status: 500 });
  }
}
