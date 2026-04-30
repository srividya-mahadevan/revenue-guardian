import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Status = "loading" | "valid" | "already" | "invalid" | "confirming" | "done" | "error";

export default function Unsubscribe() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    if (!token) {
      setStatus("invalid");
      return;
    }
    (async () => {
      try {
        const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/handle-email-unsubscribe?token=${encodeURIComponent(token)}`;
        const res = await fetch(url, {
          headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string },
        });
        const data = await res.json();
        if (!res.ok) {
          setStatus("invalid");
          return;
        }
        if (data.valid === false && data.reason === "already_unsubscribed") {
          setStatus("already");
        } else if (data.valid) {
          setStatus("valid");
        } else {
          setStatus("invalid");
        }
      } catch {
        setStatus("error");
      }
    })();
  }, [token]);

  const confirm = async () => {
    setStatus("confirming");
    const { data, error } = await supabase.functions.invoke("handle-email-unsubscribe", {
      body: { token },
    });
    if (error || !data?.success) {
      if (data?.reason === "already_unsubscribed") setStatus("already");
      else setStatus("error");
      return;
    }
    setStatus("done");
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="max-w-md w-full p-8 space-y-5">
        <div className="text-xs font-bold tracking-[0.2em] text-muted-foreground">FIDION</div>

        {status === "loading" && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Checking your link…
          </div>
        )}

        {status === "valid" && (
          <>
            <h1 className="text-xl font-semibold">Unsubscribe from Fidion emails?</h1>
            <p className="text-sm text-muted-foreground">
              We'll stop sending emails to this address. You can rejoin anytime.
            </p>
            <Button onClick={confirm} className="w-full">Confirm unsubscribe</Button>
          </>
        )}

        {status === "confirming" && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Unsubscribing…
          </div>
        )}

        {status === "done" && (
          <>
            <div className="flex items-center gap-2 text-foreground">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              <h1 className="text-lg font-semibold">You're unsubscribed</h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Sorry to see you go. You won't receive any more emails from us.
            </p>
            <Link to="/" className="text-sm underline text-muted-foreground">Back to fidion.ca</Link>
          </>
        )}

        {status === "already" && (
          <>
            <h1 className="text-lg font-semibold">Already unsubscribed</h1>
            <p className="text-sm text-muted-foreground">
              This email is already removed from our list. No further action needed.
            </p>
            <Link to="/" className="text-sm underline text-muted-foreground">Back to fidion.ca</Link>
          </>
        )}

        {(status === "invalid" || status === "error") && (
          <>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <h1 className="text-lg font-semibold">Link not valid</h1>
            </div>
            <p className="text-sm text-muted-foreground">
              This unsubscribe link is invalid or expired. If you're still receiving emails you don't want, reply to one and we'll remove you manually.
            </p>
            <Link to="/" className="text-sm underline text-muted-foreground">Back to fidion.ca</Link>
          </>
        )}
      </Card>
    </div>
  );
}
