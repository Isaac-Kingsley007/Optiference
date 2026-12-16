import { WorkloadEditor } from "./workload-editor"

export default function Home() {
  return <main>
    <header className="brand"><span className="mark" aria-hidden="true">▰</span> Optiference</header>
    <section className="hero">
      <h1>Find where your LLM spend can drop.</h1>
      <p>Compare models and pricing options against your real workloads, then see how much you could save without lowering your quality requirements.</p>
      <a className="primary" href="#workloads">Estimate my costs</a>
    </section>
    <ol className="steps">
      <li><strong>Describe your usage</strong><span>Add each model and task as a workload.</span></li>
      <li><strong>Review your inputs</strong><span>Check volumes, token counts and quality needs.</span></li>
      <li><strong>Compare costs</strong><span>See your current estimate and potential savings.</span></li>
    </ol>
    <WorkloadEditor />
    <footer>Estimates use published text-token prices. No account or API key required.</footer>
  </main>
}

