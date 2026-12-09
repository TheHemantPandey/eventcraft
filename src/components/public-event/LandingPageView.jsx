import { TemplateModern } from './TemplateModern';

export function LandingPageView({ event, landingConfig, registrationSlot }) {
  const config = landingConfig || event?.landingConfig || {};
  return (
    <TemplateModern
      event={event}
      config={config}
      registrationSlot={registrationSlot}
    />
  );
}
