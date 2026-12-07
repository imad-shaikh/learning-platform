const sections = [
  ['Blog', 'Preserved engineering articles are the first reusable content layer.'],
  ['Playground', 'A future home for shareable simulations and experiments.'],
  ['Practice', 'A future home for review questions, challenges, and learning paths.'],
]

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-16 px-6 py-16 sm:px-10">
      <header className="max-w-3xl space-y-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
          Temporary repository name: learning-platform
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
          Learn engineering by understanding, experimenting, and practicing.
        </h1>
        <p className="text-lg leading-8 text-slate-600">
          This is the minimal Next.js foundation for the future educational platform. Brand identity and template selection remain intentionally open.
        </p>
      </header>

      <section className="grid gap-5 md:grid-cols-3" aria-label="Planned platform areas">
        {sections.map(([title, description]) => (
          <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-950">{title}</h2>
            <p className="mt-3 leading-7 text-slate-600">{description}</p>
          </article>
        ))}
      </section>

      <footer className="border-t border-slate-200 pt-6 text-sm text-slate-500">
        Initial static-export foundation. No runtime backend or paid service is required.
      </footer>
    </main>
  )
}
