import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import {
  Code,
  Copy,
  Check,
  AlertCircle,
  Rocket,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const API_BASE_URL = "https://ktqocmffxzgkpdgckbfc.supabase.co/functions/v1/public-api";

const endpoints = [
  {
    method: "POST",
    name: "Add Order",
    endpoint: "/public-api",
    description: "Create a new order",
    params: [
      { name: "key", type: "string", required: true, desc: "Your API key" },
      { name: "action", type: "string", required: true, desc: "Must be 'add'" },
      { name: "service", type: "integer", required: true, desc: "Service ID (from services list)" },
      { name: "link", type: "string", required: true, desc: "Target URL/username" },
      { name: "quantity", type: "integer", required: true, desc: "Order quantity" },
      { name: "runs", type: "integer", required: false, desc: "Drip-feed runs (optional)" },
      { name: "interval", type: "integer", required: false, desc: "Drip-feed interval in minutes (optional)" },
    ],
    example: `{
  "key": "your_api_key",
  "action": "add",
  "service": 1,
  "link": "https://instagram.com/username",
  "quantity": 1000
}`,
    response: `{
  "order": "uuid-order-id"
}`,
  },
  {
    method: "GET",
    name: "Order Status",
    endpoint: "/public-api",
    description: "Get the status of an order",
    params: [
      { name: "key", type: "string", required: true, desc: "Your API key" },
      { name: "action", type: "string", required: true, desc: "Must be 'status'" },
      { name: "order", type: "string", required: true, desc: "Order ID" },
    ],
    example: `{
  "key": "your_api_key",
  "action": "status",
  "order": "uuid-order-id"
}`,
    response: `{
  "status": "processing",
  "start_count": 1000,
  "remains": 500,
  "currency": "USD",
  "charge": "1.50"
}`,
  },
  {
    method: "GET",
    name: "Services List",
    endpoint: "/public-api",
    description: "Get all available services",
    params: [
      { name: "key", type: "string", required: true, desc: "Your API key" },
      { name: "action", type: "string", required: true, desc: "Must be 'services'" },
    ],
    example: `{
  "key": "your_api_key",
  "action": "services"
}`,
    response: `[
  {
    "service": 1,
    "service_id": "uuid",
    "name": "Instagram Followers",
    "category": "Instagram",
    "rate": "1.50",
    "min": 100,
    "max": 100000,
    "dripfeed": true
  }
]`,
  },
  {
    method: "GET",
    name: "Balance",
    endpoint: "/public-api",
    description: "Get your current balance",
    params: [
      { name: "key", type: "string", required: true, desc: "Your API key" },
      { name: "action", type: "string", required: true, desc: "Must be 'balance'" },
    ],
    example: `{
  "key": "your_api_key",
  "action": "balance"
}`,
    response: `{
  "balance": "150.50",
  "currency": "USD"
}`,
  },
  {
    method: "POST",
    name: "Refill Order",
    endpoint: "/public-api",
    description: "Request a refill for a completed order",
    params: [
      { name: "key", type: "string", required: true, desc: "Your API key" },
      { name: "action", type: "string", required: true, desc: "Must be 'refill'" },
      { name: "order", type: "string", required: true, desc: "Order ID" },
    ],
    example: `{
  "key": "your_api_key",
  "action": "refill",
  "order": "uuid-order-id"
}`,
    response: `{
  "refill": true
}`,
  },
  {
    method: "POST",
    name: "Cancel Order",
    endpoint: "/public-api",
    description: "Cancel a pending order and get refund",
    params: [
      { name: "key", type: "string", required: true, desc: "Your API key" },
      { name: "action", type: "string", required: true, desc: "Must be 'cancel'" },
      { name: "order", type: "string", required: true, desc: "Order ID" },
    ],
    example: `{
  "key": "your_api_key",
  "action": "cancel",
  "order": "uuid-order-id"
}`,
    response: `{
  "cancel": true,
  "refunded": 1.25
}`,
  },
];

const codeExamples = {
  php: `<?php
$api_url = "${API_BASE_URL}";

$post = [
    'key' => 'YOUR_API_KEY',
    'action' => 'add',
    'service' => 1,
    'link' => 'https://instagram.com/username',
    'quantity' => 1000
];

$ch = curl_init($api_url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($post));

$response = curl_exec($ch);
curl_close($ch);

print_r(json_decode($response, true));
?>`,
  python: `import requests

api_url = "${API_BASE_URL}"

payload = {
    "key": "YOUR_API_KEY",
    "action": "add",
    "service": 1,
    "link": "https://instagram.com/username",
    "quantity": 1000
}

response = requests.post(api_url, json=payload)
print(response.json())`,
  javascript: `const apiUrl = "${API_BASE_URL}";

const payload = {
  key: "YOUR_API_KEY",
  action: "add",
  service: 1,
  link: "https://instagram.com/username",
  quantity: 1000
};

fetch(apiUrl, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload)
})
  .then(res => res.json())
  .then(data => console.log(data));`,
  curl: `curl -X POST "${API_BASE_URL}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "key": "YOUR_API_KEY",
    "action": "add",
    "service": 1,
    "link": "https://instagram.com/username",
    "quantity": 1000
  }'`,
};

const ApiDocs = () => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [activeCode, setActiveCode] = useState("php");

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-5xl">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            API Documentation
          </h1>
          <p className="text-muted-foreground">
            Integrate our services into your application with our REST API.
          </p>
        </div>

        {/* Quick Start */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 p-6 border border-primary/20"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-primary/20">
              <Rocket className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl font-semibold text-foreground">Quick Start</h2>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <Badge>1</Badge>
              <span className="text-foreground">
                Get your API key from{" "}
                <span className="font-medium">Settings → API Access</span>
              </span>
            </div>
            <div className="flex items-start gap-3">
              <Badge>2</Badge>
              <div className="flex-1">
                <span className="text-foreground">Base URL:</span>
                <code className="block mt-1 px-3 py-2 rounded-lg bg-muted font-mono text-primary text-xs break-all">
                  {API_BASE_URL}
                </code>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge>3</Badge>
              <span className="text-foreground">
                Include your API key in all requests as the{" "}
                <code className="px-1 py-0.5 rounded bg-muted font-mono">key</code>{" "}
                parameter
              </span>
            </div>
          </div>
        </motion.div>

        {/* Code Examples */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl bg-card border border-border overflow-hidden"
        >
          <div className="p-4 border-b border-border">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
              <Code className="w-5 h-5" />
              Code Examples
            </h2>
          </div>
          <Tabs value={activeCode} onValueChange={setActiveCode} className="p-4">
            <TabsList className="mb-4">
              <TabsTrigger value="php">PHP</TabsTrigger>
              <TabsTrigger value="python">Python</TabsTrigger>
              <TabsTrigger value="javascript">JavaScript</TabsTrigger>
              <TabsTrigger value="curl">cURL</TabsTrigger>
            </TabsList>
            {Object.entries(codeExamples).map(([lang, code]) => (
              <TabsContent key={lang} value={lang}>
                <div className="relative">
                  <pre className="p-4 rounded-lg bg-muted overflow-x-auto text-sm">
                    <code>{code}</code>
                  </pre>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(code, -1)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </motion.div>

        {/* Endpoints */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          <h2 className="text-xl font-semibold text-foreground">API Endpoints</h2>

          {endpoints.map((endpoint, index) => (
            <div
              key={index}
              className="rounded-xl bg-card border border-border overflow-hidden"
            >
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge
                    variant={endpoint.method === "POST" ? "default" : "secondary"}
                  >
                    {endpoint.method}
                  </Badge>
                  <span className="font-mono text-sm text-muted-foreground">
                    {endpoint.endpoint}
                  </span>
                </div>
                <span className="font-medium text-foreground">{endpoint.name}</span>
              </div>

              <div className="p-4 space-y-4">
                <p className="text-muted-foreground">{endpoint.description}</p>

                {/* Parameters */}
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-2">
                    Parameters
                  </h4>
                  <div className="rounded-lg border border-border overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="text-left py-2 px-3 font-medium">Name</th>
                          <th className="text-left py-2 px-3 font-medium">Type</th>
                          <th className="text-left py-2 px-3 font-medium">
                            Required
                          </th>
                          <th className="text-left py-2 px-3 font-medium">
                            Description
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {endpoint.params.map((param, pIndex) => (
                          <tr key={pIndex} className="border-t border-border">
                            <td className="py-2 px-3 font-mono text-primary">
                              {param.name}
                            </td>
                            <td className="py-2 px-3 text-muted-foreground">
                              {param.type}
                            </td>
                            <td className="py-2 px-3">
                              {param.required ? (
                                <Badge variant="destructive" className="text-xs">
                                  Yes
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs">
                                  No
                                </Badge>
                              )}
                            </td>
                            <td className="py-2 px-3 text-muted-foreground">
                              {param.desc}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Example */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-2">
                      Request
                    </h4>
                    <div className="relative">
                      <pre className="p-3 rounded-lg bg-muted text-xs overflow-x-auto">
                        <code>{endpoint.example}</code>
                      </pre>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-1 right-1 h-6 w-6 p-0"
                        onClick={() => copyToClipboard(endpoint.example, index)}
                      >
                        {copiedIndex === index ? (
                          <Check className="w-3 h-3 text-success" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-2">
                      Response
                    </h4>
                    <pre className="p-3 rounded-lg bg-muted text-xs overflow-x-auto">
                      <code>{endpoint.response}</code>
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Error Codes */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-xl bg-card border border-border p-6"
        >
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Error Responses
          </h2>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10">
              <Badge variant="destructive">400</Badge>
              <div>
                <p className="font-medium text-foreground">Bad Request</p>
                <p className="text-sm text-muted-foreground">
                  Invalid parameters or missing required fields
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10">
              <Badge variant="destructive">401</Badge>
              <div>
                <p className="font-medium text-foreground">Unauthorized</p>
                <p className="text-sm text-muted-foreground">
                  Invalid API key or authentication failed
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10">
              <Badge variant="destructive">402</Badge>
              <div>
                <p className="font-medium text-foreground">Insufficient Balance</p>
                <p className="text-sm text-muted-foreground">
                  Not enough funds to place the order
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10">
              <Badge variant="destructive">404</Badge>
              <div>
                <p className="font-medium text-foreground">Not Found</p>
                <p className="text-sm text-muted-foreground">
                  Order or service not found
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10">
              <Badge variant="destructive">500</Badge>
              <div>
                <p className="font-medium text-foreground">Server Error</p>
                <p className="text-sm text-muted-foreground">
                  Internal server error - please try again later
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default ApiDocs;
