import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, ShieldCheck, Wallet, IndianRupee, Zap, CheckCircle2, AlertTriangle, Clock, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

const QUICK_AMOUNTS = [100, 500, 1000, 2000, 5000];
const MIN_AMOUNT = 50;
const MAX_AMOUNT = 100000;

type VerifyState =
  | { kind: "idle" }
  | { kind: "verifying"; orderId: string; attempt: number }
  | { kind: "success"; orderId: string; balance?: number | null }
  | { kind: "pending"; orderId: string }
  | { kind: "failed"; orderId: string; reason: string };

export default function ZapUpiDepositCard() {
  const [amount, setAmount] = useState<string>("");
  const [isCreating, setIsCreating] = useState(false);
  const [verify, setVerify] = useState<VerifyState>({ kind: "idle" });
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const warmedUp = useRef(false);
  const cancelled = useRef(false);

  // Warm-up ping to reduce cold start
  useEffect(() => {
    if (warmedUp.current) return;
    warmedUp.current = true;
    fetch(
      `${(supabase as unknown as { supabaseUrl: string }).supabaseUrl}/functions/v1/zapupi-create-order`,
      { method: "OPTIONS" }
    ).catch(() => {});
  }, []);

  const pollSync = useCallback(
    async (orderId: string) => {
      cancelled.current = false;
      // Up to ~36s of polling (12 attempts × 3s) to cover webhook race
      const MAX_ATTEMPTS = 12;
      const DELAY_MS = 3000;

      for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        if (cancelled.current) return;
        setVerify({ kind: "verifying", orderId, attempt });

        const { data, error } = await supabase.functions.invoke("zapupi-sync-deposit", {
          body: { order_id: orderId },
        });

        if (cancelled.current) return;

        if (!error && data?.status === "success") {
          setVerify({ kind: "success", orderId, balance: data?.new_balance ?? data?.balance ?? null });
          queryClient.invalidateQueries({ queryKey: ["wallet"] });
          queryClient.invalidateQueries({ queryKey: ["transactions"] });
          toast.success("Wallet credited successfully!");
          return;
        }
        if (!error && (data?.status === "failed" || data?.status === "expired")) {
          setVerify({ kind: "failed", orderId, reason: "Payment was not completed at the gateway." });
          return;
        }
        // pending / timeout / unknown — keep polling
        if (attempt < MAX_ATTEMPTS) {
          await new Promise((r) => setTimeout(r, DELAY_MS));
        }
      }
      if (!cancelled.current) setVerify({ kind: "pending", orderId });
    },
    [queryClient],
  );

  // Handle return from gateway: ?status=...&zapupi_order_id=...
  useEffect(() => {
    const url = new URL(window.location.href);
    const status = url.searchParams.get("status");
    const orderId = url.searchParams.get("zapupi_order_id");
    if (!status || !orderId || !user) return;

    url.searchParams.delete("status");
    url.searchParams.delete("zapupi_order_id");
    window.history.replaceState({}, "", url.toString());

    if (status === "failed") {
      setVerify({ kind: "failed", orderId, reason: "Gateway reported payment failed." });
      return;
    }
    if (status === "timeout") {
      // Money may still come through — verify anyway
      void pollSync(orderId);
      return;
    }
    void pollSync(orderId);

    return () => {
      cancelled.current = true;
    };
  }, [user, pollSync]);

  const handlePay = async () => {
    const value = Number(amount);
    if (!Number.isFinite(value) || value < MIN_AMOUNT || value > MAX_AMOUNT) {
      toast.error(`Enter an amount between ₹${MIN_AMOUNT} and ₹${MAX_AMOUNT.toLocaleString("en-IN")}`);
      return;
    }
    if (!user) {
      toast.error("Please login to continue");
      return;
    }

    setIsCreating(true);
    try {
      const { data, error } = await supabase.functions.invoke("zapupi-create-order", {
        body: { amount: value, return_url: `${window.location.origin}/wallet` },
      });
      if (error) throw error;
      if (!data?.payment_url) throw new Error(data?.error || "Could not create payment");
      window.location.href = data.payment_url;
    } catch (e) {
      console.error(e);
      toast.error((e as Error).message || "Failed to start payment");
      setIsCreating(false);
    }
  };

  const retryVerify = () => {
    if (verify.kind === "pending" || verify.kind === "failed") {
      void pollSync(verify.orderId);
    }
  };

  const dismissVerify = () => {
    cancelled.current = true;
    setVerify({ kind: "idle" });
  };

  const isSyncing = verify.kind === "verifying";


  return (
    <Card className="rounded-2xl border-2 border-border shadow-xl bg-card overflow-hidden">
      <CardContent className="p-0">
        <div className="relative bg-gradient-to-br from-primary/10 via-purple-500/5 to-pink-500/5 p-6">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_hsl(var(--primary)/0.15),_transparent_50%)]" />
          <div className="relative flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center shadow-lg shadow-primary/30">
              <Wallet className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">Add Funds</h2>
              <div className="flex items-center gap-2 mt-1">
                <Badge className="bg-primary/10 text-primary border-primary/20 font-medium text-xs">
                  <Zap className="w-3 h-3 mr-1" /> UPI • Instant credit
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-foreground">Enter amount</Label>
            <div className="relative">
              <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="number"
                inputMode="numeric"
                min={MIN_AMOUNT}
                max={MAX_AMOUNT}
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="h-14 text-lg font-semibold pl-11 border-2 border-border focus:border-primary rounded-xl bg-background"
                disabled={isCreating || isSyncing}
              />
            </div>
            <p className="text-xs text-muted-foreground pl-1">
              Min ₹{MIN_AMOUNT} • Max ₹{MAX_AMOUNT.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((q) => (
              <Button
                key={q}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAmount(String(q))}
                disabled={isCreating || isSyncing}
                className="rounded-xl border-2 hover:border-primary hover:bg-primary/10"
              >
                ₹{q.toLocaleString("en-IN")}
              </Button>
            ))}
          </div>

          <Button
            onClick={handlePay}
            disabled={isCreating || isSyncing || !amount || Number(amount) < MIN_AMOUNT}
            className="w-full h-14 text-base font-bold bg-gradient-to-r from-primary via-purple-500 to-pink-500 hover:opacity-90 rounded-xl shadow-lg shadow-primary/25 border-0"
          >
            {isCreating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Creating secure payment…
              </>
            ) : isSyncing ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Verifying last payment…
              </>
            ) : (
              <>
                <Zap className="w-5 h-5 mr-2" />
                Pay with UPI
              </>
            )}
          </Button>

          <div className="flex items-start gap-3 p-4 bg-success/5 rounded-xl border border-success/20">
            <ShieldCheck className="w-5 h-5 text-success flex-shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">
              Secure UPI checkout via ZapUPI. Wallet is credited automatically within seconds of payment confirmation.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
