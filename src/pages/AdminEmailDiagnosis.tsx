import { useRef, useState } from "react";
import { MailWarning, Sparkles, Copy } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { MAX_ERROR_LENGTH, validateEmailError } from "../../supabase/functions/diagnose-email/contracts";

export default function AdminEmailDiagnosis() {
  const [errorText, setErrorText] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const inFlight = useRef(false);

  async function diagnose() {
    if (inFlight.current) return;
    const validation = validateEmailError(errorText);
    if (validation) { setError(validation); return; }
    inFlight.current = true;
    setBusy(true); setError(""); setDiagnosis(""); setStatus("Analyzing report…");
    try {
      const { data, error: invokeError } = await supabase.functions.invoke("diagnose-email", { body: { errorText } });
      if (invokeError) throw new Error("Unable to start diagnosis. Check your admin session and try again.");
      if (!(data instanceof Response)) throw new Error(data?.error || "Unable to start diagnosis.");
      const reader = data.body?.getReader();
      if (!reader) throw new Error("No diagnosis was returned.");
      const decoder = new TextDecoder();
      let buffer = "";
      let finished = false;
      try {
        while (true) {
          const chunk = await reader.read();
          buffer += decoder.decode(chunk.value, { stream: !chunk.done });
          const lines = buffer.split("\n"); buffer = lines.pop() || "";
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const event = JSON.parse(line.slice(6));
            if (typeof event.delta === "string") setDiagnosis(previous => previous + event.delta);
            if (typeof event.error === "string") { setError(event.error); setStatus("Diagnosis not completed"); }
            if (event.done) { finished = true; setStatus(event.success ? "Diagnosis complete" : "Diagnosis not completed"); }
          }
          if (chunk.done) break;
        }
      } finally { reader.releaseLock(); }
      if (!finished) throw new Error("Connection ended before diagnosis completed. Any partial result is shown below.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Diagnosis failed.");
      setStatus("Diagnosis not completed");
    } finally { inFlight.current = false; setBusy(false); }
  }

  return <DashboardLayout>
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex items-center gap-3"><MailWarning className="h-7 w-7 text-primary" /><h1 className="text-2xl font-bold">Email Diagnosis</h1></header>
      <form className="space-y-4" onSubmit={event => { event.preventDefault(); void diagnose(); }}>
        <Label htmlFor="email-error">Email delivery error</Label>
        <Textarea id="email-error" value={errorText} onChange={event => setErrorText(event.target.value)} maxLength={MAX_ERROR_LENGTH} placeholder="550 5.7.26 Unauthenticated email rejected…" className="min-h-52 border-2 text-base" />
        <div className="flex flex-wrap items-center justify-between gap-3"><span className="text-sm text-muted-foreground">{errorText.length.toLocaleString()} / 12,000</span><Button type="submit" disabled={busy} className="gap-2 disabled:opacity-70"><Sparkles className="h-4 w-4" />Diagnose error</Button></div>
        <p className="text-sm text-muted-foreground">Remove private details before submitting. AI advice may be incorrect; no emails are sent and no settings are changed.</p>
      </form>
      <p role="status" className="text-sm text-primary">{status}</p>
      {error && <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</div>}
      {diagnosis && <section className="space-y-4 border-t pt-6"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">Diagnosis & recommended fixes</h2><Button variant="outline" size="icon" title="Copy diagnosis" aria-label="Copy diagnosis" onClick={() => { void navigator.clipboard.writeText(diagnosis).then(() => setStatus("Diagnosis copied"), () => setError("Unable to copy diagnosis.")); }}><Copy className="h-4 w-4" /></Button></div><div className="whitespace-pre-wrap break-words text-sm leading-7" aria-live="polite">{diagnosis}</div></section>}
    </div>
  </DashboardLayout>;
}