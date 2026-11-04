import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { WaitlistForm } from "@/components/landing/WaitlistForm";
import { Activity, Radar, HeartPulse, Zap, ArrowRight } from "lucide-react";

const pillars = [
  {
    icon: Radar,
    title: "Detect",
    body: "Ingests signals from legacy and modern sales stacks. Salesforce, Oracle, SAP, product logs — Fidion watches them all in real time.",
  },
  {
    icon: HeartPulse,
    title: "Heal",
    body: "AI-driven data correction via ZoomInfo API and internal email bounce logs. Stale contacts get refreshed before any outreach is queued.",
  },
  {
    icon: Zap,
    title: "Recover",
    body: "AI drafted outreach with deterministic safety guardrails. A person approves every action before it runs. Every action is logged, reviewable, and bounded by policy.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Activity className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold tracking-tight">Fidion</span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-4">
            <Link to="/philosophy" className="hidden sm:inline text-sm text-muted-foreground hover:text-foreground transition">
              Philosophy
            </Link>
            <Link to="/dashboard" className="text-sm text-muted-foreground hover:text-foreground transition">
              Dashboard
            </Link>
            <Button asChild size="sm" className="ml-2">
              <a href="#waitlist">Join waitlist</a>
            </Button>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 -top-24 h-[480px] bg-gradient-to-b from-primary/15 via-primary/5 to-transparent blur-3xl"
          />
          <div className="container relative pt-20 pb-24 sm:pt-28 sm:pb-32">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                Revenue Recovery Command Center
              </span>
              <h1 className="mt-6 text-5xl sm:text-6xl font-semibold tracking-tight text-foreground">
                Stop revenue from leaking.{" "}
                <span className="text-primary">Quietly.</span>
              </h1>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
                Fidion closes the action gap between signal and save. We detect silent churn,
                 heal stale CRM data, and draft recovery playbooks that run with human approval and
                 deterministic guardrails.
              </p>
              <div id="waitlist" className="mt-10 flex flex-col items-center gap-4">
                <WaitlistForm />
                <Button asChild variant="ghost" className="text-muted-foreground hover:text-foreground">
                  <Link to="/dashboard">
                    Explore the Command Center <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-border bg-surface">
          <div className="container py-20">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight">Three layers. One outcome.</h2>
              <p className="mt-3 text-muted-foreground">
                Every leak follows the same path. Fidion automates each step.
              </p>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {pillars.map(({ icon: Icon, title, body }) => (
                <article
                  key={title}
                  className="rounded-xl border border-border bg-background p-6 shadow-sm"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-primary">{title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-border">
          <div className="container py-20 text-center">
            <h2 className="text-3xl font-semibold tracking-tight max-w-2xl mx-auto">
              Software is signal rich. Fidion is action rich.
            </h2>
            <p className="mt-4 text-muted-foreground max-w-xl mx-auto">
              Read the philosophy behind the product, or jump straight into the live command center.
            </p>
            <div className="mt-8 flex items-center justify-center gap-3">
              <Button asChild>
                <Link to="/philosophy">Read the philosophy</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/dashboard">Open dashboard</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-3 py-8 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Fidion. Outcome as a service.</p>
          <div className="flex items-center gap-5">
            <Link to="/philosophy" className="hover:text-foreground transition">Philosophy</Link>
            <Link to="/dashboard" className="hover:text-foreground transition">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
