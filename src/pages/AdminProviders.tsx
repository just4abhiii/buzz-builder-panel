import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { motion } from "framer-motion";
import {
  Plus,
  Database,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  RefreshCw,
  DollarSign,
  AlertTriangle,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface Provider {
  id: string;
  name: string;
  domain: string;
  apiKey: string;
  balance: number;
  status: "active" | "inactive" | "error";
  priority: number;
  servicesCount: number;
  lastSync: string;
}

const mockProviders: Provider[] = [
  {
    id: "1",
    name: "Provider Alpha",
    domain: "https://api.provider-alpha.com",
    apiKey: "sk_live_xxxxx...xxxxx",
    balance: 1250.50,
    status: "active",
    priority: 1,
    servicesCount: 124,
    lastSync: "2 min ago",
  },
  {
    id: "2",
    name: "Provider Beta",
    domain: "https://api.provider-beta.io",
    apiKey: "key_xxxxx...xxxxx",
    balance: 580.00,
    status: "active",
    priority: 2,
    servicesCount: 89,
    lastSync: "15 min ago",
  },
  {
    id: "3",
    name: "Provider Gamma",
    domain: "https://gamma-smm.com/api",
    apiKey: "apikey_xxxxx...xxxxx",
    balance: 0,
    status: "error",
    priority: 3,
    servicesCount: 0,
    lastSync: "Failed",
  },
];

const statusConfig = {
  active: {
    label: "Active",
    icon: <CheckCircle className="w-4 h-4" />,
    class: "status-completed",
  },
  inactive: {
    label: "Inactive",
    icon: <XCircle className="w-4 h-4" />,
    class: "bg-muted text-muted-foreground border-muted",
  },
  error: {
    label: "Error",
    icon: <AlertTriangle className="w-4 h-4" />,
    class: "status-failed",
  },
};

const AdminProviders = () => {
  const [providers, setProviders] = useState(mockProviders);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newProvider, setNewProvider] = useState({
    name: "",
    domain: "",
    apiKey: "",
  });

  const handleTestApi = (providerId: string) => {
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 2000)),
      {
        loading: "Testing API connection...",
        success: "API connection successful! Balance: $1,250.50",
        error: "API connection failed",
      }
    );
  };

  const handleAddProvider = () => {
    if (!newProvider.name || !newProvider.domain || !newProvider.apiKey) {
      toast.error("Please fill in all fields");
      return;
    }
    toast.success("Provider added successfully!");
    setIsDialogOpen(false);
    setNewProvider({ name: "", domain: "", apiKey: "" });
  };

  return (
    <DashboardLayout isAdmin>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              API Providers
            </h1>
            <p className="text-muted-foreground">
              Manage your SMM panel provider APIs.
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="gradient" className="gap-2">
                <Plus className="w-4 h-4" />
                Add Provider
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Provider</DialogTitle>
                <DialogDescription>
                  Add a new API provider to your panel.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Provider Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Provider Alpha"
                    value={newProvider.name}
                    onChange={(e) =>
                      setNewProvider({ ...newProvider, name: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="domain">API Domain</Label>
                  <Input
                    id="domain"
                    placeholder="https://api.example.com"
                    value={newProvider.domain}
                    onChange={(e) =>
                      setNewProvider({ ...newProvider, domain: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apiKey">API Key</Label>
                  <Input
                    id="apiKey"
                    type="password"
                    placeholder="Enter your API key"
                    value={newProvider.apiKey}
                    onChange={(e) =>
                      setNewProvider({ ...newProvider, apiKey: e.target.value })
                    }
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button variant="gradient" onClick={handleAddProvider}>
                  Add Provider
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Provider Cards */}
        <div className="grid gap-6">
          {providers.map((provider, index) => {
            const status = statusConfig[provider.status];
            return (
              <motion.div
                key={provider.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="rounded-xl bg-card p-6 border border-border shadow-md hover:shadow-lg transition-shadow"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Provider Info */}
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 text-primary">
                      <Database className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-foreground">
                          {provider.name}
                        </h3>
                        <Badge variant="outline" className="text-xs">
                          Priority #{provider.priority}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={cn("gap-1", status.class)}
                        >
                          {status.icon}
                          {status.label}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {provider.domain}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono mt-1">
                        API Key: {provider.apiKey}
                      </p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex flex-wrap items-center gap-6">
                    <div className="text-center">
                      <p className="text-2xl font-display font-bold text-foreground">
                        ${provider.balance.toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground">Balance</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-display font-bold text-foreground">
                        {provider.servicesCount}
                      </p>
                      <p className="text-xs text-muted-foreground">Services</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-foreground">
                        {provider.lastSync}
                      </p>
                      <p className="text-xs text-muted-foreground">Last Sync</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => handleTestApi(provider.id)}
                    >
                      <Zap className="w-4 h-4" />
                      Test
                    </Button>
                    <Button variant="outline" size="sm" className="gap-2">
                      <RefreshCw className="w-4 h-4" />
                      Sync
                    </Button>
                    <Button variant="ghost" size="icon">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-xl bg-primary/5 p-6 border border-primary/20"
        >
          <h3 className="font-semibold text-foreground mb-2">
            API Provider Priority System
          </h3>
          <p className="text-sm text-muted-foreground">
            Orders are routed to providers based on priority, price, and availability.
            If a provider fails, the system automatically falls back to the next
            available provider.
          </p>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default AdminProviders;
