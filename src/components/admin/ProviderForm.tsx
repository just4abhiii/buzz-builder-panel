import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Provider, useTestProviderConnection } from "@/hooks/useProviders";
import { Loader2, TestTube2 } from "lucide-react";
import { toast } from "sonner";

interface ProviderFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  provider?: Provider | null;
  onSubmit: (data: {
    id: string;
    name: string;
    api_url: string;
    api_key: string;
    is_active: boolean;
  }) => void;
  isLoading?: boolean;
}

export function ProviderForm({
  open,
  onOpenChange,
  provider,
  onSubmit,
  isLoading,
}: ProviderFormProps) {
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    api_url: "",
    api_key: "",
    is_active: true,
  });

  const testConnection = useTestProviderConnection();

  useEffect(() => {
    if (provider) {
      setFormData({
        id: provider.id,
        name: provider.name,
        api_url: provider.api_url,
        api_key: provider.api_key,
        is_active: provider.is_active,
      });
    } else {
      setFormData({
        id: "",
        name: "",
        api_url: "",
        api_key: "",
        is_active: true,
      });
    }
  }, [provider, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleTestConnection = () => {
    if (!provider) {
      toast.info("Create the provider first, then test it from the list (Refresh Balance).");
      return;
    }

    testConnection.mutate({
      provider_id: formData.id,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {provider ? "Edit Provider" : "Add Provider"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="id">Provider ID</Label>
            <Input
              id="id"
              value={formData.id}
              onChange={(e) =>
                setFormData({ ...formData, id: e.target.value })
              }
              placeholder="e.g., smmworld, peakerr"
              disabled={!!provider}
              required
            />
            <p className="text-xs text-muted-foreground">
              Unique identifier used to link services to this provider
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Provider Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="e.g., SMM World"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="api_url">API URL</Label>
            <Input
              id="api_url"
              type="url"
              value={formData.api_url}
              onChange={(e) =>
                setFormData({ ...formData, api_url: e.target.value })
              }
              placeholder="https://provider.com/api/v2"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="api_key">API Key</Label>
            <Input
              id="api_key"
              type="password"
              value={formData.api_key}
              onChange={(e) =>
                setFormData({ ...formData, api_key: e.target.value })
              }
              placeholder="Enter API key"
              required
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, is_active: checked })
                }
              />
              <Label htmlFor="is_active">Active</Label>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleTestConnection}
              disabled={!provider || testConnection.isPending}
            >
              {testConnection.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <TestTube2 className="mr-2 h-4 w-4" />
              )}
              Test Connection
            </Button>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {provider ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
