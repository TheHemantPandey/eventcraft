export function BrandLogo({ size = 32, showText = true, textClassName = 'text-lg' }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img
        src="/logo.svg"
        alt="EventCraft"
        width={size}
        height={size}
        className="shrink-0 rounded-lg"
      />
      {showText ? (
        <span className={`font-heading font-bold tracking-tight text-slate-900 ${textClassName}`}>
          EventCraft
        </span>
      ) : null}
    </span>
  );
}
