import WorkloadForm from "@/app/components/workload-form";

const steps = [
  {
    number: "01",
    title: "Describe your workload",
    detail:
      "Add the models, token volumes, and task requirements behind your monthly usage.",
  },
  {
    number: "02",
    title: "Compare practical options",
    detail:
      "See where a different model, prompt caching, batching, or routing could fit.",
  },
  {
    number: "03",
    title: "Find your savings",
    detail:
      "Review a clear monthly and annual estimate, then share the report with your team.",
  },
];

const faqs = [
  {
    question: "Is my data stored?",
    answer:
      "Your draft is saved in this browser on this device. Creating a report stores the validated workload and computed result in Supabase.",
  },
  {
    question: "How accurate is this?",
    answer:
      "The estimator uses a deterministic, verified model catalog and recomputes results on the server. Test the recommended models on your own prompts before switching.",
  },
  {
    question: "Do I need to know my exact token counts?",
    answer:
      "An approximate monthly average is enough to get started. More accurate input and output token estimates will make future comparisons more useful.",
  },
  {
    question: "Can I enter more than one workload?",
    answer:
      "Yes. Add a separate line for each provider, model, or task pattern you want to compare.",
  },
  {
    question: "Will it recommend a model that hurts quality?",
    answer:
      "You can set a quality requirement for every workload. The planned comparison will use that requirement when suggesting alternatives.",
  },
];

export default function Home() {
  return (
    <>
      <header className="site-header">
        <a aria-label="TokenTrim home" className="brand" href="#">
          <span aria-hidden="true" className="brand-mark">
            t
          </span>
          <span>TokenTrim</span>
          <span className="brand-by">by Meterline</span>
        </a>
        <a className="header-link" href="#how-it-works">
          How it works
        </a>
      </header>

      <main>
        <section aria-labelledby="hero-heading" className="hero">
          <div className="hero-copy">
            <p className="eyebrow">A clearer view of your LLM spend</p>
            <h1 id="hero-heading">Spend less on LLMs. Keep what works.</h1>
            <p className="hero-description">
              Model your workload to see where caching, batching, and smarter
              routing could lower your monthly bill.
            </p>
            <a className="button button-primary" href="#estimator">
              Estimate your savings
              <span aria-hidden="true">→</span>
            </a>
            <p className="hero-note">Free to use. No account needed.</p>
          </div>
          <div aria-hidden="true" className="hero-art">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="hero-card">
              <span className="hero-card-label">Your LLM spend</span>
              <span className="hero-card-value">$</span>
              <span className="hero-card-line" />
              <span className="hero-card-line hero-card-line-short" />
              <span className="hero-card-badge">Room to optimize</span>
            </div>
            <span className="spark spark-one">✳</span>
            <span className="spark spark-two">✳</span>
          </div>
        </section>

        <section
          aria-labelledby="how-it-works-heading"
          className="steps-section section-shell"
          id="how-it-works"
        >
          <div className="section-heading">
            <p className="eyebrow">Simple by design</p>
            <h2 id="how-it-works-heading">From usage to opportunity</h2>
          </div>
          <ol className="steps-grid">
            {steps.map((step) => (
              <li className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="estimator-heading"
          className="estimator-section"
          id="estimator"
        >
          <div className="section-shell estimator-shell">
            <div className="section-heading">
              <p className="eyebrow">Start with your usage</p>
              <h2 id="estimator-heading">Build your workload profile</h2>
              <p className="section-description">
                Add one line per workload. Your draft stays in this browser.
              </p>
            </div>
            <WorkloadForm />
          </div>
        </section>

        <section
          aria-labelledby="faq-heading"
          className="faq-section section-shell"
        >
          <div className="section-heading">
            <p className="eyebrow">Good to know</p>
            <h2 id="faq-heading">Frequently asked questions</h2>
          </div>
          <div className="faq-list">
            {faqs.map((faq) => (
              <details className="faq-item" key={faq.question}>
                <summary>{faq.question}</summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a aria-label="TokenTrim home" className="brand" href="#">
          <span aria-hidden="true" className="brand-mark">
            t
          </span>
          <span>TokenTrim</span>
        </a>
        <p>Meterline is a fictional company created for an assignment.</p>
      </footer>
    </>
  );
}
