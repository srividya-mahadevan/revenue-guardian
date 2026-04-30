import { AppLayout } from "@/components/command-center/AppLayout";

export default function Philosophy() {
  return (
    <AppLayout
      title="Product Philosophy"
      subtitle="The thinking behind Fidion, in plain English"
    >
      <article className="mx-auto max-w-3xl py-6 text-foreground">
        <header className="mb-12">
          <p className="text-sm font-medium text-primary uppercase tracking-wider">Portfolio</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-primary">
            Product Philosophy
          </h1>
          <p className="mt-3 text-base text-muted-foreground leading-relaxed">
            Read this if you are evaluating Fidion as a product, an investment, or a place to work.
            It explains what we believe, why we built it this way, and what we will not do.
          </p>
        </header>

        <section className="space-y-5 mb-12">
          <h2 className="text-2xl font-semibold text-primary">We are signal rich and action poor</h2>
          <p className="text-base leading-relaxed text-foreground/90">
            Most B2B companies already have the data they need. CRMs, intent platforms, product analytics,
            support systems. The bottleneck is no longer insight. The bottleneck is execution.
            One CSM cannot physically respond to every silent churn signal in real time. Revenue leaks
            quietly, and the team only finds out when the customer is already gone. Fidion exists to
            close the gap between knowing and doing.
          </p>
        </section>

        <section className="space-y-5 mb-12">
          <h2 className="text-2xl font-semibold text-primary">We work where the data lives</h2>
          <p className="text-base leading-relaxed text-foreground/90">
            Most AI startups assume modern stacks and clean APIs. The most valuable enterprise data
            sits in legacy systems that will never have either. Fidion is built to operate in messy
            environments. We do not ask customers to migrate, deduplicate, or re engineer their stack
            before they get value. We bring the workforce to the existing system.
          </p>
        </section>

        <section className="space-y-5 mb-12">
          <h2 className="text-2xl font-semibold text-primary">Deterministic action over generative noise</h2>
          <p className="text-base leading-relaxed text-foreground/90">
            We do not build chatbots. We build operators. Fidion does more than draft a response.
            It researches the account, scans the timeline of neglect, selects a playbook, and
            executes inside hard guardrails. Every action is logged, reviewable, and bounded by
            policy. A human can always approve, override, or revoke.
          </p>
        </section>

        <section className="space-y-5 mb-12">
          <h2 className="text-2xl font-semibold text-primary">The self healing CRM</h2>
          <p className="text-base leading-relaxed text-foreground/90">
            CRM data is usually wrong. Stale owners, dead emails, missing successors. Before Fidion
            acts, it heals the record. It cross-references ZoomInfo, internal email bounce logs, and
            product usage history so the outreach reaches the right person with the right context. We
            leave the CRM cleaner than we found it. Every customer deployment improves the underlying
            data.
          </p>
        </section>

        <section className="space-y-5 mb-12">
          <h2 className="text-2xl font-semibold text-primary">Attribution is not optional</h2>
          <p className="text-base leading-relaxed text-foreground/90">
            A recovery agent that cannot prove its lift is just expense. Every Fidion deployment runs
            a randomized holdout. We compare treatment cohorts to control. We report incremental ARR,
            not vanity metrics. If the lift is not real, we refund the work. That is the bet.
          </p>
        </section>

        <section className="space-y-5 mb-12">
          <h2 className="text-2xl font-semibold text-primary">Outcome as a service</h2>
          <p className="text-base leading-relaxed text-foreground/90">
            Software is shifting from tools to outcomes. Compute is cheap. Human attention is the
            scarce resource. The companies that win this decade will be the ones that automate their
            most critical revenue workflows and price on results, not seats. Fidion is the execution
            layer for that shift.
          </p>
        </section>

        <div className="mt-16 rounded-xl border border-border bg-surface p-6">
          <p className="text-sm text-muted-foreground">
            This page is part of the Fidion portfolio. The product visible in the Operate and Measure
            sections is a working demo of every principle above.
          </p>
        </div>
      </article>
    </AppLayout>
  );
}
