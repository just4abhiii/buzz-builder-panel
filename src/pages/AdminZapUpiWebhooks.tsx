import { useMemo, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Search, Loader2, Zap, RefreshCw, Eye, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { format } from "date-fns";

interface ZapDeposit {
  id: string;
  user_id: string;
  order_id: string;
  amount_inr: number;
  status: string;
  utr: string | null;
  gateway_order_id: string | null;
  gateway_response: Record<string, unknown> | null;
  credited_at: string | null;
  created_at: string;
  updated_at: string;
}

function maskValue(v: unknown): string {
  if (v === null || v === undefined) return "—";
  const s = String(v);
  if (s.length <= 6) return s.replace(/./g, "•");
  return s.slice(0, 3) + "•".repeat(Math.max(3, s.length - 6)) + s.slice(-3);
}

const SENSITIVE_KEYS = new Set([
  "zap_key", "key", "api_key", "secret", "token", "password",
  "mobile", "phone", "email", "vpa", "upi_id", "customer_email",
  "customer_mobile", "customer_phone", "user_email", "user_mobile",
]);

function maskPayload(input: unknown): unknown {
  if (input === null || input === undefined) return input;
  if (Array.isArray(input)) return input.map(maskPayload);
  if (typeof input === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (SENSITIVE_KEYS.has(k.toLowerCase())) out[k] = maskValue(v);
      else out[k] = maskPayload(v);
    }
    return out;
  }
  return input;
}

function statusBadge(status: string) {
  const s = status.toLowerCase();
  if (s === "success" || s === "completed" || s === "paid") {
    return <Badge className="bg-success/15 text-success border-success/30"><CheckCircle2 className="w-3 h-3 mr-1" />{status}</Badge>;
  }
  if (s === "failed" || s === "expired") {
    return <Badge className="bg-destructive/15 text-destructive border-destructive/30"><AlertCircle className="w-3 h-3 mr-1" />{status}</Badge>;
  }
  if (s === "timeout") {
    return <Badge className="bg-amber-500/15 text-amber-700 border-amber-500/30"><Clock className="w-3 h-3 mr-1" />{status}</Badge>;
  }
  return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />{status}</Badge>;
}

export default function AdminZapUpiWebhooks() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selected, setSelected] = useState<ZapDeposit | null>(null);

  const { data, isLoading, refetch, isFetching } = useQuery({
    queryKey: ["admin-zapupi-deposits"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("zapupi_deposits")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data as ZapDeposit[];
    },
    refetchInterval: 15000,
  });

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return data.filter((d) => {
      if (statusFilter !== "all" && d.status.toLowerCase() !== statusFilter) return false;
      if (!q) return true;
      return (
        d.order_id.toLowerCase().includes(q) ||
        (d.utr ?? "").toLowerCase().includes(q) ||
        (d.gateway_order_id ?? "").toLowerCase().includes(q) ||
        d.user_id.toLowerCase().includes(q)
      );
    });
  }, [data, search, statusFilter]);

  const counts = useMemo(() => {
    const c = { total: 0, success: 0, failed: 0, pending: 0 };
    (data ?? []).forEach((d) => {
      c.total++;
      const s = d.status.toLowerCase();
      if (s === "success") c.success++;
      else if (s === "failed" || s === "expired" || s === "timeout") c.failed++;
      else c.pending++;
    });
    return c;
  }, [data]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Zap className="w-7 h-7 text-primary" /> ZapUPI Webhooks
            </h1>
            <p className="text-muted-foreground mt-1">Inspect every gateway event for debugging.</p>
          </div>
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching} className="rounded-xl">
            <RefreshCw className={`w-4 h-4 mr-2 ${isFetching ? "animate-spin" : ""}`} /> Refresh
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Total events", value: counts.total, tone: "" },
            { label: "Credited", value: counts.success, tone: "text-success" },
            { label: "Pending", value: counts.pending, tone: "text-amber-600" },
            { label: "Failed / timeout", value: counts.failed, tone: "text-destructive" },
          ].map((s) => (
            <Card key={s.label} className="border-2 rounded-2xl">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground">{s.label}</p>
                <p className={`text-2xl font-bold mt-1 ${s.tone}`}>{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-2 rounded-2xl">
          <CardHeader>
            <CardTitle>Deposit attempts</CardTitle>
            <CardDescription>Showing latest 500 records. Click a row for the masked payload.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3 mb-4">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search order_id, UTR, gateway id, user id…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-11 border-2 rounded-xl"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px] h-11 border-2 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="timeout">Timeout</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-16 text-center text-muted-foreground">No events match your filters.</div>
            ) : (
              <div className="rounded-xl border-2 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Created</TableHead>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>UTR</TableHead>
                      <TableHead>Gateway ID</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((d) => (
                      <TableRow key={d.id}>
                        <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                          {format(new Date(d.created_at), "dd MMM, HH:mm:ss")}
                        </TableCell>
                        <TableCell className="font-mono text-xs">{d.order_id}</TableCell>
                        <TableCell className="font-semibold">₹{Number(d.amount_inr).toFixed(2)}</TableCell>
                        <TableCell>{statusBadge(d.status)}</TableCell>
                        <TableCell className="font-mono text-xs">{d.utr ? maskValue(d.utr) : "—"}</TableCell>
                        <TableCell className="font-mono text-xs">{d.gateway_order_id ?? "—"}</TableCell>
                        <TableCell className="text-right">
                          <Button size="sm" variant="outline" onClick={() => setSelected(d)} className="rounded-lg h-8">
                            <Eye className="w-3.5 h-3.5 mr-1" /> Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-primary" /> Webhook event details
            </DialogTitle>
            <DialogDescription>Sensitive fields are masked for safety.</DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-muted-foreground">Order ID</p>
                  <p className="font-mono">{selected.order_id}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <div>{statusBadge(selected.status)}</div>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Amount</p>
                  <p className="font-semibold">₹{Number(selected.amount_inr).toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">User ID</p>
                  <p className="font-mono text-xs">{maskValue(selected.user_id)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">UTR</p>
                  <p className="font-mono">{selected.utr ? maskValue(selected.utr) : "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Gateway order ID</p>
                  <p className="font-mono">{selected.gateway_order_id ?? "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p>{format(new Date(selected.created_at), "PPpp")}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Credited at</p>
                  <p>{selected.credited_at ? format(new Date(selected.credited_at), "PPpp") : "—"}</p>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1">Gateway response (masked)</p>
                <pre className="bg-muted/40 border-2 rounded-xl p-3 text-xs overflow-x-auto max-h-80">
                  {JSON.stringify(maskPayload(selected.gateway_response ?? {}), null, 2)}
                </pre>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
