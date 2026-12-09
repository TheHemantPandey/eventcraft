import { Resend } from 'resend';
import { formatDate } from '@/lib/utils';

export async function sendRegistrationConfirmationEmail({
  to,
  participantName,
  eventName,
  eventDate,
  startTime,
  venue,
  ticketName,
  registrationCode,
}) {
  if (!process.env.RESEND_API_KEY) {
    console.info('[Email] RESEND_API_KEY not set; skipping email for', registrationCode);
    return { sent: false };
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: process.env.EMAIL_FROM || 'EventCraft <onboarding@resend.dev>',
      to,
      subject: `Registration Confirmed: ${eventName} (${registrationCode})`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #0F172A;">
          <h2 style="color: #EA580C;">Registration Confirmed</h2>
          <p>Hi ${participantName},</p>
          <p>Your registration for <strong>${eventName}</strong> is confirmed.</p>
          <div style="background: #FAFAF9; border: 1px solid #E2E8F0; border-radius: 8px; padding: 16px; margin: 16px 0;">
            <p style="margin: 4px 0;"><strong>Registration ID:</strong> <code>${registrationCode}</code></p>
            <p style="margin: 4px 0;"><strong>Ticket Tier:</strong> ${ticketName}</p>
            <p style="margin: 4px 0;"><strong>Date:</strong> ${formatDate(eventDate)} (${startTime})</p>
            <p style="margin: 4px 0;"><strong>Venue / Link:</strong> ${venue}</p>
          </div>
          <p style="font-size: 13px; color: #475569;">Keep your Registration ID handy for check-in.</p>
        </div>
      `,
    });
    return { sent: true };
  } catch (err) {
    // Non-blocking fallback: sandbox limits or unverified domains must never fail registration
    console.warn('[Email] Non-blocking delivery warning:', err.message);
    return { sent: false };
  }
}
