import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";

// ---- Tour step contract --------------------------------------------------
// Each step optionally:
//   - navigates to a route (`route`)
//   - waits for and spotlights an element matching `target` (a [data-tour="..."] selector)
//   - runs an `action` once the target is mounted (open pane, click approve, etc.)
//   - holds for `holdMs` before advancing
// ---------------------------------------------------------------------------

export interface TourStep {
  id: string;
  route?: string;
  target?: string;            // CSS selector, e.g. '[data-tour="kpi-leaked"]'
  copy: string;
  action?: () => void | Promise<void>;
  holdMs?: number;            // default 4500
  preDelayMs?: number;        // wait after route change before searching
}

const DEFAULT_HOLD = 4500;

// Hero account for the live walkthrough — Loom has the richest seeded content.
const HERO_SIGNAL_ID = "sig_loom_usage_drop";

export const tourSteps: TourStep[] = [
  {
    id: "kpi-leaked",
    route: "/dashboard",
    target: '[data-tour="kpi-leaked"]',
    copy: "Fidion watches every account. Right now, this is the ARR slipping through the cracks.",
    holdMs: 4200,
  },
  {
    id: "signals-feed",
    route: "/dashboard",
    target: '[data-tour="signals-feed"]',
    copy: "Each row is a real warning — a usage drop, a missed renewal touch, a quiet champion.",
    holdMs: 4200,
  },
  {
    id: "open-pane",
    target: '[data-tour="signals-feed"]',
    copy: "Let's see what Fidion thinks about Loom.",
    action: async () => {
      const fn = (window as any).__fidionOpenSignal;
      if (typeof fn === "function") fn(HERO_SIGNAL_ID);
    },
    holdMs: 1800,
  },
  {
    id: "evidence",
    target: '[data-tour="evidence"]',
    copy: "Here's the evidence — three weighted signals add up to ninety-one percent confidence.",
    preDelayMs: 600,
    holdMs: 4500,
  },
  {
    id: "self-heal",
    target: '[data-tour="self-heal"]',
    copy: "While we were watching, it cleaned an outdated CRM owner field. No human asked.",
    holdMs: 4200,
  },
  {
    id: "outreach",
    target: '[data-tour="outreach"]',
    copy: "And it drafted the outreach — addressed to Daniel by name, in his voice, not a template.",
    holdMs: 4800,
  },
  {
    id: "approve",
    target: '[data-tour="approve-btn"]',
    copy: "Approve & send.",
    action: async () => {
      const btn = document.querySelector<HTMLButtonElement>('[data-tour="approve-btn"]');
      btn?.click();
    },
    holdMs: 1600,
  },
  {
    id: "outbox",
    route: "/recovery",
    target: '[data-tour="outbox"]',
    copy: "Tracked through the lifecycle: sent, delivered, opened, replied. Every step lands in the outbox.",
    preDelayMs: 800,
    holdMs: 5000,
  },
  {
    id: "attribution",
    route: "/attribution",
    target: '[data-tour="attribution-delta"]',
    copy: "Treatment cohort recovers significantly more ARR than the held-out control. That delta is the value Fidion creates.",
    preDelayMs: 600,
    holdMs: 5200,
  },
  {
    id: "kpi-incremental",
    route: "/dashboard",
    target: '[data-tour="kpi-incremental"]',
    copy: "And it ticks up here. One signal in, one recovered renewal out — under sixty seconds.",
    preDelayMs: 600,
    holdMs: 4800,
  },
];

// ---- Context -------------------------------------------------------------

interface DemoTourCtx {
  running: boolean;
  paused: boolean;
  stepIndex: number;
  currentStep: TourStep | null;
  totalSteps: number;
  start: () => void;
  pause: () => void;
  resume: () => void;
  skip: () => void;
  stop: () => void;
}

const Ctx = createContext<DemoTourCtx | null>(null);

export function useDemoTour() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDemoTour must be used inside DemoTourProvider");
  return ctx;
}

// Wait up to 1.5s for an element to appear in the DOM.
function waitForElement(selector: string, timeoutMs = 1500): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLElement>(selector);
    if (existing) return resolve(existing);

    let resolved = false;
    const obs = new MutationObserver(() => {
      const el = document.querySelector<HTMLElement>(selector);
      if (el && !resolved) {
        resolved = true;
        obs.disconnect();
        resolve(el);
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
    window.setTimeout(() => {
      if (!resolved) {
        resolved = true;
        obs.disconnect();
        resolve(document.querySelector<HTMLElement>(selector));
      }
    }, timeoutMs);
  });
}

// ---- Provider ------------------------------------------------------------

export function DemoTourProvider({ children }: { children: ReactNode }) {
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [activeTarget, setActiveTarget] = useState<HTMLElement | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const cancelRef = useRef<{ cancelled: boolean }>({ cancelled: false });
  const advanceRef = useRef<(() => void) | null>(null);
  const pausedRef = useRef(false);

  useEffect(() => { pausedRef.current = paused; }, [paused]);

  const stop = useCallback(() => {
    cancelRef.current.cancelled = true;
    advanceRef.current = null;
    setRunning(false);
    setPaused(false);
    setStepIndex(0);
    setActiveTarget(null);
  }, []);

  // Drive a single step: navigate (if needed) → wait for target → run action → hold → advance.
  const runStep = useCallback(async (idx: number) => {
    const step = tourSteps[idx];
    if (!step) {
      stop();
      return;
    }
    cancelRef.current.cancelled = false;
    setStepIndex(idx);
    setActiveTarget(null);

    if (step.route && location.pathname !== step.route) {
      navigate(step.route);
      // small delay so route mounts
      await new Promise((r) => setTimeout(r, 350));
    }
    if (cancelRef.current.cancelled) return;

    if (step.preDelayMs) {
      await new Promise((r) => setTimeout(r, step.preDelayMs));
      if (cancelRef.current.cancelled) return;
    }

    let target: HTMLElement | null = null;
    if (step.target) {
      target = await waitForElement(step.target);
      if (cancelRef.current.cancelled) return;
      if (target) {
        setActiveTarget(target);
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    if (step.action) {
      try { await step.action(); } catch { /* ignore */ }
      if (cancelRef.current.cancelled) return;
    }

    // Hold loop — respects pause.
    const hold = step.holdMs ?? DEFAULT_HOLD;
    const start = Date.now();
    let elapsed = 0;
    while (elapsed < hold) {
      await new Promise((r) => setTimeout(r, 100));
      if (cancelRef.current.cancelled) return;
      if (!pausedRef.current) elapsed = Date.now() - start - (elapsed === 0 ? 0 : 0);
      else { /* freeze */ }
    }

    // Advance via the ref so skip() works during hold.
    advanceRef.current = null;
    const next = idx + 1;
    if (next >= tourSteps.length) stop();
    else runStep(next);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, navigate, stop]);

  // Re-create runStep snapshot whenever location changes so that
  // pause/resume timer math stays correct. We only run from start(), skip(), or chained advance.

  const start = useCallback(() => {
    cancelRef.current.cancelled = false;
    setRunning(true);
    setPaused(false);
    setStepIndex(0);
    runStep(0);
  }, [runStep]);

  const pause = useCallback(() => setPaused(true), []);
  const resume = useCallback(() => setPaused(false), []);

  const skip = useCallback(() => {
    cancelRef.current.cancelled = true;
    const next = stepIndex + 1;
    if (next >= tourSteps.length) stop();
    else {
      // microtask to let the cancelled run unwind
      setTimeout(() => {
        cancelRef.current = { cancelled: false };
        setRunning(true);
        runStep(next);
      }, 50);
    }
  }, [stepIndex, runStep, stop]);

  // Auto-start when ?demo=1 is present (only once).
  const autoStartedRef = useRef(false);
  useEffect(() => {
    if (autoStartedRef.current) return;
    const params = new URLSearchParams(location.search);
    if (params.get("demo") === "1") {
      autoStartedRef.current = true;
      // small delay so the first page renders
      setTimeout(() => start(), 600);
    }
  }, [location.search, start]);

  const value = useMemo<DemoTourCtx>(() => ({
    running,
    paused,
    stepIndex,
    currentStep: running ? tourSteps[stepIndex] ?? null : null,
    totalSteps: tourSteps.length,
    start,
    pause,
    resume,
    skip,
    stop,
  }), [running, paused, stepIndex, start, pause, resume, skip, stop]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <SpotlightOverlay target={activeTarget} visible={running} />
    </Ctx.Provider>
  );
}

// ---- Spotlight overlay ---------------------------------------------------

function SpotlightOverlay({ target, visible }: { target: HTMLElement | null; visible: boolean }) {
  const [rect, setRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (!visible || !target) {
      setRect(null);
      return;
    }
    const update = () => setRect(target.getBoundingClientRect());
    update();
    const ro = new ResizeObserver(update);
    ro.observe(target);
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    const interval = window.setInterval(update, 250);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
      window.clearInterval(interval);
    };
  }, [target, visible]);

  if (!visible || !rect) return null;

  const pad = 8;
  const x = Math.max(0, rect.left - pad);
  const y = Math.max(0, rect.top - pad);
  const w = rect.width + pad * 2;
  const h = rect.height + pad * 2;

  return (
    <div
      aria-hidden
      className="fixed inset-0 z-[60] pointer-events-none animate-fade-in"
    >
      <div
        className="absolute rounded-xl ring-2 ring-primary/80 transition-all duration-500 ease-out"
        style={{
          left: x,
          top: y,
          width: w,
          height: h,
          boxShadow:
            "0 0 0 9999px hsl(220 30% 6% / 0.55), 0 0 0 4px hsl(var(--primary) / 0.25), 0 0 40px hsl(var(--primary) / 0.45)",
        }}
      />
    </div>
  );
}
