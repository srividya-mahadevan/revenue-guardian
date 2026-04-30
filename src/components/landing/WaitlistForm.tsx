import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, Loader2 } from "lucide-react";

interface WaitlistFormProps {
  source?: string;
}

export function WaitlistForm({ source = "landing" }: WaitlistFormProps) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setSubmitting(true);
    const rowId = (crypto as any)?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
    const { error } = await supabase.from("waitlist").insert({ email: trimmed, source });
    setSubmitting(false);
    if (error) {
      if (error.code === "23505" || error.message?.toLowerCase().includes("duplicate")) {
        toast.success("You're already on the list. We'll be in touch.");
        setEmail("");
        return;
      }
      toast.error("Could not join the waitlist. Please try again.");
      return;
    }
    toast.success("You're on the list. Welcome to Fidion.");
    setEmail("");

    // Fire-and-forget confirmation + admin notification
    const signupTime = new Date().toISOString();
    void Promise.allSettled([
      supabase.functions.invoke("send-transactional-email", {
        body: {
          templateName: "waitlist-confirmation",
          recipientEmail: trimmed,
          idempotencyKey: `waitlist-confirm-${trimmed}-${rowId}`,
          templateData: { email: trimmed },
        },
      }),
      supabase.functions.invoke("send-transactional-email", {
        body: {
          templateName: "waitlist-admin-notification",
          idempotencyKey: `waitlist-admin-${trimmed}-${rowId}`,
          templateData: { email: trimmed, source, signupTime },
        },
      }),
    ]);
  };

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-md gap-2">
      <Input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@company.com"
        className="h-11 bg-background"
        disabled={submitting}
      />
      <Button type="submit" disabled={submitting} className="h-11 px-5">
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Join <ArrowRight className="h-4 w-4" /></>}
      </Button>
    </form>
  );
}
