import { AppLayout } from "@/components/command-center/AppLayout";

export default function Philosophy() {
  return (
    <AppLayout
      title="The Fidion Philosophy"
      subtitle="Closing the action gap between signal and save"
    >
      <article className="mx-auto max-w-3xl py-6 text-foreground">
        <header className="mb-12">
          <p className="text-sm font-medium text-primary uppercase tracking-wider">Portfolio</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-primary">
            The Fidion Philosophy: Closing the Action Gap
          </h1>
        </header>

        <section className="space-y-5 mb-12">
          <h2 className="text-2xl font-semibold text-primary">We are signal rich but action poor</h2>
          <p className="text-base leading-relaxed text-foreground/90">
            In the last decade B2B companies perfected data collection. We have CRMs and intent data
            and product analytics. Most enterprises sit on a goldmine of intent signals like demo
            requests and pricing page visits. The bottleneck is no longer insight. It is execution.
            Despite having all the data millions in revenue leak every year because human teams are
            the bottleneck. A manager with hundreds of accounts cannot physically respond to every
            silent churn signal in real time. This is{" "}
            <span className="font-mono text-primary">the Action Gap</span>.
          </p>
        </section>

        <section className="space-y-5 mb-12">
          <h2 className="text-2xl font-semibold text-primary">The legacy wedge</h2>
          <p className="text-base leading-relaxed text-foreground/90">
            Most AI startups build for the modern stack. They want perfect APIs and clean databases.
            But the most valuable enterprise data is trapped in legacy silos like Oracle and SAP.
            Fidion works where the data lives. Instead of waiting for perfect APIs we use agentic
            reasoning to navigate enterprise tools like a human would. We do not ask clients to
            migrate data. We bring the workforce to the existing stack.
          </p>
        </section>

        <section className="space-y-5 mb-12">
          <h2 className="text-2xl font-semibold text-primary">Deterministic action over generative noise</h2>
          <p className="text-base leading-relaxed text-foreground/90">
            We do not build chatbots. We build operators. Fidion does more than draft a response. It
            researches the account and checks the timeline of neglect then executes a recovery
            playbook within safety guardrails.
          </p>
        </section>

        <section className="space-y-5 mb-12">
          <h2 className="text-2xl font-semibold text-primary">The self healing CRM</h2>
          <p className="text-base leading-relaxed text-foreground/90">
            Data in a CRM is usually inaccurate. Before Fidion acts it performs a{" "}
            <span className="font-mono text-primary">data healing</span> step. It cross references
            LinkedIn and internal logs to ensure outreach reaches the right person with the right
            context. We leave the CRM cleaner than we found it.
          </p>
        </section>

        <section className="space-y-5 mb-12">
          <h2 className="text-2xl font-semibold text-primary">Outcome as a Service</h2>
          <p className="text-base leading-relaxed text-foreground/90">
            We are shifting the paradigm from software to outcomes. In a world where compute is
            cheap and human attention is expensive the winners will be companies that automate their
            most critical revenue workflows. Fidion is that{" "}
            <span className="font-mono text-primary">execution layer</span>.
          </p>
        </section>

        <div className="mt-16 rounded-xl border border-border bg-surface p-6">
          <p className="text-sm text-muted-foreground">
            This page is part of Fidion's portfolio narrative. The product you see in the
            Operate and Measure sections is a working demo of these principles.
          </p>
        </div>
      </article>
    </AppLayout>
  );
}
