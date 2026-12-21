import React, { useState } from "react";

interface HomePageProps {
  /** Optional navigation handler; defaults to navigating to /calculator */
  onNavigate?: (path: string) => void;
}

const PROVIDERS = [
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Llama (Groq / Together)",
];

const FAQS = [
  {
    q: "Is my data stored?",
    a: "No login is required to calculate your costs. Your workload stays in your browser unless you choose to save or share a report—and public share links strip your email and company name automatically.",
  },
  {
    q: "How accurate is this?",
    a: "All cost math is deterministic code backed by published per-token, caching, and batch pricing. AI is only used to help parse plain-English descriptions into editable fields before any math runs.",
  },
  {
    q: "Do you double-count savings?",
    a: "No. Levers are applied in a strict order—model downgrade first, then prompt caching, batch pricing, routing, and committed capacity—so savings aren't stacked on top of replaced models.",
  },
  {
    q: "What if the AI parser fails?",
    a: "Every parsed field is validated against a strict schema. If the parser times out or returns invalid data, you can fall back straight to the manual calculator.",
  },
  {
    q: "Why is this free?",
    a: "Meterline offers discounted committed-use capacity and a routing gateway. Teams with large, inefficient workloads are our best fit—if you're already optimized, we'll say so honestly.",
  },
];

const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const goToCalculator = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate("/calculator");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <a
            href="/"
            className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 font-bold text-slate-950">
              M
            </span>
            <span>Meterline</span>
            <span className="hidden rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-400 sm:inline-block">
              Cost Optimizer
            </span>
          </a>

          <nav className="flex items-center gap-6 text-sm text-slate-300">
            <a href="#how-it-works" className="hidden hover:text-white sm:inline">
              How it works
            </a>
            <a href="#faq" className="hidden hover:text-white sm:inline">
              FAQ
            </a>
            <a
              href="/calculator"
              onClick={goToCalculator}
              className="rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 sm:text-sm"
            >
              Optimize your Workload
            </a>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-slate-800/70">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[48rem] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl"
          />

          <div className="relative mx-auto max-w-4xl px-4 pb-20 pt-20 text-center sm:px-6 sm:pt-28">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Free · No login required · Deterministic pricing math
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
              Stop overpaying for{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                frontier LLM calls
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base text-slate-400 sm:text-lg">
              Find out which cheaper models, caching rules, batch windows, and
              routing splits fit your workload—without sacrificing quality.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href="/calculator"
                onClick={goToCalculator}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 sm:text-base"
              >
                Optimize your Workload
                <svg
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </a>
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-6 py-3.5 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 sm:text-base"
              >
                See how the math works
              </a>
            </div>
          </div>
        </section>

        {/* Supported Providers Strip */}
        <section className="border-b border-slate-800/70 bg-slate-900/40 py-6">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 sm:flex-row sm:justify-between sm:px-6">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Pricing tracked across 6+ providers
            </span>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium text-slate-300">
              {PROVIDERS.map((provider) => (
                <span key={provider}>{provider}</span>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mb-12 max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Real savings math, not black-box guesses
            </h2>
            <p className="mt-3 text-slate-400">
              Most teams pick one flagship model at launch and forget to revisit
              it. We break down every lever in the exact order they apply.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Describe or input workload",
                desc: "Use plain-English intake or enter exact monthly requests, token counts, task type, repeated prefix %, and latency tolerance.",
              },
              {
                step: "02",
                title: "Review inferred fields",
                desc: "Inspect and edit any AI-inferred values before running the deterministic pricing engine.",
              },
              {
                step: "03",
                title: "Get your shareable report",
                desc: "Compare top model options, lever contributions, and annual savings with a public link you can share.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6"
              >
                <span className="text-xs font-semibold tracking-widest text-emerald-400">
                  STEP {item.step}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* 5 Levers Preview */}
          <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/30 p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Levers applied without double-counting
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {[
                ["1. Model downgrade", "Cheapest tier meeting quality"],
                ["2. Prompt caching", "Discounted repeated prefixes"],
                ["3. Batch pricing", "For 24h-tolerant workloads"],
                ["4. Smart routing", "Easy queries to small models"],
                ["5. Committed cap.", "Flat 20% Meterline discount"],
              ].map(([title, sub]) => (
                <div
                  key={title}
                  className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-4"
                >
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-1 text-xs text-slate-400">{sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="border-t border-slate-800/70 bg-slate-900/20 py-20"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className="text-center text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Frequently asked questions
            </h2>
            <div className="mt-10 divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-slate-900/50">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-medium text-white transition hover:bg-slate-800/40 sm:text-base"
                    >
                      <span>{item.q}</span>
                      <span className="shrink-0 text-slate-400">
                        {isOpen ? "−" : "+"}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm leading-relaxed text-slate-400">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>© 2026 Meterline · Fictional company for Round 1 assignment.</p>
          <p>No secrets in client bundle · Deterministic pricing engine</p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
