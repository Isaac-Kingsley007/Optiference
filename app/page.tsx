import { WorkloadEditor } from "../components/workload-editor"

export default function Home() {
  return <main className="mx-auto w-[calc(100%-36px)] max-w-265">
    <header className="border-b border-line py-6 text-xl font-bold"><span className="mr-1.5 text-accent" aria-hidden="true">▰</span> Optiference</header>
    <section className="pt-[clamp(60px,10vw,116px)] pb-14">
      <h1 className="max-w-200 text-[clamp(44px,8vw,86px)] leading-none font-bold tracking-[-.06em]">Find where your LLM spend can drop.</h1>
      <p className="my-6 max-w-147.5 text-lg text-muted">Compare models and pricing options against your real workloads, then see how much you could save without lowering your quality requirements.</p>
      <a className="inline-block min-h-10.5 cursor-pointer rounded-md border border-line px-4 py-2 disabled:cursor-default disabled:opacity-50 bg-accent font-bold text-canvas" href="#workloads">Estimate my costs</a>
    </section>
    <ol className="mb-9 grid grid-cols-1 gap-5 border-y border-line py-5 sm:grid-cols-3">
      <li><strong className="block">Describe your usage</strong><span className="block text-muted">Add each model and task as a workload.</span></li>
      <li><strong className="block">Review your inputs</strong><span className="block text-muted">Check volumes, token counts and quality needs.</span></li>
      <li><strong className="block">Compare costs</strong><span className="block text-muted">See your current estimate and potential savings.</span></li>
    </ol>
    <WorkloadEditor />
    <footer className="py-8 text-muted">Estimates use published text-token prices. No account or API key required.</footer>
  </main>
}

