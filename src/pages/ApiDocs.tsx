import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Code,
  Copy,
  Check,
  Zap,
  AlertCircle,
  Lock,
  ArrowRight,
  Key,
  Shield,
  Clock,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BRAND_NAME, BRAND_URL } from "@/lib/brand";
import { useAuth } from "@/contexts/AuthContext";
import logoIcon from "@/assets/logo-icon.png";

const endpoints = [
  {
    method: "POST",
    name: "Add Order",
    endpoint: "/api/v1/orders",
    description: "Create a new order",
    params: [
      { name: "key", type: "string", required: true, desc: "Your API key" },
      { name: "action", type: "string", required: true, desc: "Must be 'add'" },
      { name: "service", type: "integer", required: true, desc: "Service ID" },
      { name: "link", type: "string", required: true, desc: "Target URL/username" },
      { name: "quantity", type: "integer", required: true, desc: "Order quantity" },
    ],
    example: `{
  "key": "your_api_key",
  "action": "add",
  "service": 1,
  "link": "https://instagram.com/username",
  "quantity": 1000
}`,
    response: `{
  "order": 23501
}`,
  },
  {
    method: "GET",
    name: "Order Status",
    endpoint: "/api/v1/orders/status",
    description: "Get the status of an order",
    params: [
      { name: "key", type: "string", required: true, desc: "Your API key" },
      { name: "action", type: "string", required: true, desc: "Must be 'status'" },
      { name: "order", type: "integer", required: true, desc: "Order ID" },
    ],
    example: `{
  "key": "your_api_key",
  "action": "status",
  "order": 23501
}`,
    response: `{
  "status": "Processing",
  "start_count": 1000,
  "remains": 500
}`,
  },
  {
    method: "GET",
    name: "Services List",
    endpoint: "/api/v1/services",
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
    "name": "Instagram Followers",
    "rate": "1.50",
    "min": 100,
    "max": 100000
  }
]`,
  },
];

const API_BASE_URL = `${BRAND_URL}/api/v1`;

const codeExamples = {
  php: `<?php
$api_url = "${BRAND_URL}/api/v1";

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
curl_setopt($ch, CURLOPT_POSTFIELDS, $post);

$response = curl_exec($ch);
curl_close($ch);

print_r(json_decode($response, true));
?>`,
  python: `import requests

api_url = "${BRAND_URL}/api/v1"

payload = {
    "key": "YOUR_API_KEY",
    "action": "add",
    "service": 1,
    "link": "https://instagram.com/username",
    "quantity": 1000
}

response = requests.post(api_url, data=payload)
print(response.json())`,
  javascript: `const apiUrl = "${BRAND_URL}/api/v1";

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
};

const ApiDocs = () => {
  const { user } = useAuth();
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [activeCode, setActiveCode] = useState("php");

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Public view for non-logged in users
  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        {/* Navbar */}
        <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-xl border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5">
              <img src={logoIcon} alt={BRAND_NAME} className="w-10 h-10 rounded-xl shadow-lg" />
              <span className="font-bold text-xl text-foreground">{BRAND_NAME}</span>
            </Link>
            
            <div className="hidden md:flex items-center gap-8">
              <Link to="/" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                Home
              </Link>
              <Link to="/public-services" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                Services
              </Link>
              <Link to="/api-docs" className="text-sm font-medium text-primary transition-colors">
                API
              </Link>
              <Link to="/contact" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                Contact
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <Link to="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground hidden sm:block">
                Sign In
              </Link>
              <Button asChild className="rounded-full px-6">
                <Link to="/register">Get Started</Link>
              </Button>
            </div>
          </div>
        </nav>

        <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
          {/* Hero Section */}
          <div className="text-center space-y-4">
            <Badge className="mb-4">Developer API</Badge>
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground">
              Powerful API for
              <span className="block text-primary">Developers</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Integrate our SMM services directly into your application with our easy-to-use REST API.
              Automate orders, check statuses, and manage everything programmatically.
            </p>
          </div>

          {/* Features */}
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-card border border-border text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Fast Integration</h3>
              <p className="text-sm text-muted-foreground">Get started in minutes with our simple REST API</p>
            </div>
            <div className="p-6 rounded-2xl bg-card border border-border text-center">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                <Shield className="w-6 h-6 text-emerald-500" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Secure</h3>
              <p className="text-sm text-muted-foreground">API key authentication with encrypted connections</p>
            </div>
            <div className="p-6 rounded-2xl bg-card border border-border text-center">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center mx-auto mb-4">
                <Clock className="w-6 h-6 text-amber-500" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Real-time</h3>
              <p className="text-sm text-muted-foreground">Instant order processing and status updates</p>
            </div>
          </div>

          {/* Quick Start Preview */}
          <div className="rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 p-6 border border-primary/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/20">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Quick Start</h2>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Badge>1</Badge>
                <span className="text-foreground">Create a free account to get your API key</span>
              </div>
              <div className="flex items-center gap-3">
                <Badge>2</Badge>
                <span className="text-foreground">
                  Base URL:{" "}
                  <code className="px-2 py-1 rounded bg-muted font-mono text-primary">
                    {API_BASE_URL}
                  </code>
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Badge>3</Badge>
                <span className="text-foreground">Include your API key in all requests</span>
              </div>
            </div>
          </div>

          {/* Limited Endpoints Preview */}
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-foreground">Available Endpoints</h2>
            
            {endpoints.slice(0, 2).map((endpoint, index) => (
              <div
                key={index}
                className="rounded-xl bg-card border border-border overflow-hidden"
              >
                <div className="p-4 border-b border-border flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant={endpoint.method === "POST" ? "default" : "secondary"}>
                      {endpoint.method}
                    </Badge>
                    <span className="font-mono text-sm text-muted-foreground">
                      {endpoint.endpoint}
                    </span>
                  </div>
                  <span className="font-medium text-foreground">{endpoint.name}</span>
                </div>
                <div className="p-4">
                  <p className="text-muted-foreground">{endpoint.description}</p>
                </div>
              </div>
            ))}

            {/* Locked Content */}
            <div className="relative rounded-xl bg-card border border-border overflow-hidden">
              <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-10">
                <div className="text-center p-6">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Lock className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    Sign Up to Access Full Documentation
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4 max-w-sm">
                    Create a free account to view all endpoints, code examples, and get your API key.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button asChild className="gap-2">
                      <Link to="/register">
                        Create Free Account <ArrowRight className="w-4 h-4" />
                      </Link>
                    </Button>
                    <Button variant="outline" asChild>
                      <Link to="/login">Sign In</Link>
                    </Button>
                  </div>
                </div>
              </div>
              
              {/* Blurred preview */}
              <div className="p-4 border-b border-border opacity-30">
                <div className="flex items-center gap-3">
                  <Badge>GET</Badge>
                  <span className="font-mono text-sm">/api/v1/balance</span>
                </div>
              </div>
              <div className="p-4 opacity-30">
                <p>Get your current balance and more...</p>
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="relative p-12 rounded-3xl bg-gradient-to-r from-primary via-blue-600 to-cyan-500 text-center overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
            
            <div className="relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-6">
                <Key className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                Ready to Start Building?
              </h2>
              <p className="text-white/80 mb-6 max-w-md mx-auto">
                Sign up now to get your API key and access complete documentation with code examples.
              </p>
              <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 rounded-full px-8">
                <Link to="/register" className="gap-2">
                  Get Your API Key <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="py-8 px-4 border-t border-border">
          <div className="max-w-5xl mx-auto text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.
          </div>
        </footer>
      </div>
    );
  }

  // Authenticated view - Full documentation
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar for logged in */}
      <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={logoIcon} alt={BRAND_NAME} className="w-10 h-10 rounded-xl shadow-lg" />
            <span className="font-bold text-xl text-foreground">{BRAND_NAME}</span>
          </Link>
          
          <Button asChild className="rounded-full px-6">
            <Link to="/order">Go to Dashboard</Link>
          </Button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">API Documentation</h1>
          <p className="text-muted-foreground">
            Integrate our services into your application with our REST API.
          </p>
        </div>

        {/* Quick Start */}
        <div className="rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 p-6 border border-primary/20">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-primary/20">
              <Zap className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl font-semibold text-foreground">Quick Start</h2>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <Badge>1</Badge>
              <span className="text-foreground">
                Get your API key from{" "}
                <Link to="/settings" className="font-medium text-primary hover:underline">
                  Settings → API Access
                </Link>
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Badge>2</Badge>
              <span className="text-foreground">
                Base URL:{" "}
                <code className="px-2 py-1 rounded bg-muted font-mono text-primary">
                  {API_BASE_URL}
                </code>
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Badge>3</Badge>
              <span className="text-foreground">
                Include your API key in all requests as the{" "}
                <code className="px-1 py-0.5 rounded bg-muted font-mono">key</code> parameter
              </span>
            </div>
          </div>
        </div>

        {/* Code Examples */}
        <div className="rounded-xl bg-card border border-border overflow-hidden">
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
        </div>

        {/* Endpoints */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-foreground">API Endpoints</h2>

          {endpoints.map((endpoint, index) => (
            <div
              key={index}
              className="rounded-xl bg-card border border-border overflow-hidden"
            >
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge variant={endpoint.method === "POST" ? "default" : "secondary"}>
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
                  <h4 className="text-sm font-medium text-foreground mb-2">Parameters</h4>
                  <div className="rounded-lg border border-border overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="text-left py-2 px-3 font-medium">Name</th>
                          <th className="text-left py-2 px-3 font-medium">Type</th>
                          <th className="text-left py-2 px-3 font-medium">Required</th>
                          <th className="text-left py-2 px-3 font-medium">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        {endpoint.params.map((param, pIndex) => (
                          <tr key={pIndex} className="border-t border-border">
                            <td className="py-2 px-3 font-mono text-primary">{param.name}</td>
                            <td className="py-2 px-3 text-muted-foreground">{param.type}</td>
                            <td className="py-2 px-3">
                              {param.required ? (
                                <Badge variant="destructive" className="text-xs">Yes</Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs">No</Badge>
                              )}
                            </td>
                            <td className="py-2 px-3 text-muted-foreground">{param.desc}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Example */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-2">Request</h4>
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
                          <Check className="w-3 h-3 text-emerald-500" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-foreground mb-2">Response</h4>
                    <pre className="p-3 rounded-lg bg-muted text-xs overflow-x-auto">
                      <code>{endpoint.response}</code>
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Error Codes */}
        <div className="rounded-xl bg-card border border-border p-6">
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Error Responses
          </h2>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10">
              <Badge variant="destructive">400</Badge>
              <div>
                <p className="font-medium text-foreground">Bad Request</p>
                <p className="text-sm text-muted-foreground">Invalid parameters or missing required fields</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10">
              <Badge variant="destructive">401</Badge>
              <div>
                <p className="font-medium text-foreground">Unauthorized</p>
                <p className="text-sm text-muted-foreground">Invalid API key or authentication failed</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10">
              <Badge variant="destructive">402</Badge>
              <div>
                <p className="font-medium text-foreground">Insufficient Balance</p>
                <p className="text-sm text-muted-foreground">Not enough funds to place the order</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiDocs;
