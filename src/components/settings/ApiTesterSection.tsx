import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { TerminalSquare, Play, Loader2 } from "lucide-react";

const ENDPOINT = "https://koreansmm.com/api/v2";
const FALLBACK_ENDPOINT = "https://hpgexizalfevgeqnlgcb.functions.supabase.co/public-api";

type Action = "services" | "balance" | "add" | "status";

const ApiTesterSection = () => {
  const [apiKey, setApiKey] = useState("");
  const [action, setAction] = useState<Action>("services");
  const [serviceId, setServiceId] = useState("");
  const [link, setLink] = useState("");
  const [quantity, setQuantity] = useState("");
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string>("");
  const [status, setStatus] = useState<number | null>(null);

  const run = async () => {
    if (!apiKey.trim()) {
      setResponse('{"error":"API key is required"}');
      return;
    }
    setLoading(true);
    setResponse("");
    setStatus(null);

    const body: Record<string, string> = { key: apiKey.trim(), action };
    if (action === "add") {
      body.service = serviceId;
      body.link = link;
      body.quantity = quantity;
    } else if (action === "status") {
      body.order = orderId;
    }

    try {
      const form = new URLSearchParams(body).toString();
      let res: Response;
      try {
        res = await fetch(ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: form,
        });
        // If redirect rewrite isn't live yet, fall back to direct function URL
        if (res.status === 404 || res.status === 405) throw new Error("fallback");
      } catch {
        res = await fetch(FALLBACK_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: form,
        });
      }
      setStatus(res.status);
      const text = await res.text();
      try {
        setResponse(JSON.stringify(JSON.parse(text), null, 2));
      } catch {
        setResponse(text);
      }
    } catch (e: any) {
      setResponse(`{"error":"${e?.message || "Request failed"}"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader className="px-4 sm:px-6">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <TerminalSquare className="w-4 h-4 sm:w-5 sm:h-5" />
          API Tester
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm">
          Test your API key against the live endpoint and inspect JSON
          responses.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-4 sm:px-6 space-y-4">
        <div className="space-y-2">
          <Label className="text-sm">API Key</Label>
          <Input
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Paste your API key"
            className="h-11 sm:h-10 font-mono text-sm"
          />
        </div>

        <Tabs value={action} onValueChange={(v) => setAction(v as Action)}>
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="services">services</TabsTrigger>
            <TabsTrigger value="balance">balance</TabsTrigger>
            <TabsTrigger value="add">add</TabsTrigger>
            <TabsTrigger value="status">status</TabsTrigger>
          </TabsList>

          <TabsContent value="services" className="text-xs text-muted-foreground pt-3">
            Returns the full service list with rate, min, max, and dripfeed.
          </TabsContent>
          <TabsContent value="balance" className="text-xs text-muted-foreground pt-3">
            Returns your wallet balance in INR.
          </TabsContent>
          <TabsContent value="add" className="pt-3 space-y-3">
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label className="text-sm">Service ID</Label>
                <Input
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  placeholder="e.g. 1"
                  className="h-11 sm:h-10"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-sm">Link</Label>
                <Input
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://..."
                  className="h-11 sm:h-10"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Quantity</Label>
                <Input
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="100"
                  className="h-11 sm:h-10"
                />
              </div>
            </div>
          </TabsContent>
          <TabsContent value="status" className="pt-3">
            <div className="space-y-2">
              <Label className="text-sm">Order ID</Label>
              <Input
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="e.g. 4"
                className="h-11 sm:h-10"
              />
            </div>
          </TabsContent>
        </Tabs>

        <Button onClick={run} disabled={loading} className="h-10">
          {loading ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Play className="w-4 h-4 mr-2" />
          )}
          Send Request
        </Button>

        {(response || status !== null) && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm">Response</Label>
              {status !== null && (
                <span
                  className={`text-xs font-mono px-2 py-0.5 rounded ${
                    status >= 200 && status < 300
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  HTTP {status}
                </span>
              )}
            </div>
            <pre className="bg-muted/50 border-2 rounded-xl p-3 text-xs font-mono overflow-auto max-h-96 whitespace-pre-wrap break-all">
              {response || "—"}
            </pre>
          </div>
        )}

        <p className="text-xs text-muted-foreground break-all">
          Endpoint: <span className="font-mono">{ENDPOINT}</span>
        </p>
      </CardContent>
    </Card>
  );
};

export default ApiTesterSection;
