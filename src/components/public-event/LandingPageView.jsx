import { TemplateModern } from './TemplateModern';
import { TemplateEditorial } from './TemplateEditorial';

export function LandingPageView({ event, landingConfig, registrationSlot }) {
  const config = landingConfig || event?.landingConfig || {};
  if (config.templateId === 'minimal-editorial') {
    return (
      <TemplateEditorial
        event={event}
        config={config}
        registrationSlot={registrationSlot}
      />
    );
  }

  return (
    <TemplateModern
      event={event}
      config={config}
      registrationSlot={registrationSlot}
    />
  );
}
