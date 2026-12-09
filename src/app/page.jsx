export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-16 text-center">
      <span className="mb-3 inline-block rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-xs text-slate-600">
        EventCraft v0.1
      </span>
      <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
        Event Management &amp; Registration Platform
      </h1>
      <p className="mt-4 max-w-xl text-base text-slate-600">
        Foundation initialized. Organization portal, landing page builder, and
        public registration flows will be wired in the next phases.
      </p>
    </main>
  );
}
