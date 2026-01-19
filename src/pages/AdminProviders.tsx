import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProviderForm } from "@/components/admin/ProviderForm";
import { ProviderList } from "@/components/admin/ProviderList";
import {
  useProviders,
  useCreateProvider,
  useUpdateProvider,
  useDeleteProvider,
  Provider,
} from "@/hooks/useProviders";
import { Plus, Loader2, Server } from "lucide-react";

export default function AdminProviders() {
  const [formOpen, setFormOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Provider | null>(null);

  const { data: providers, isLoading } = useProviders();
  const createProvider = useCreateProvider();
  const updateProvider = useUpdateProvider();
  const deleteProvider = useDeleteProvider();

  const handleSubmit = (data: {
    id: string;
    name: string;
    api_url: string;
    api_key: string;
    is_active: boolean;
  }) => {
    if (editingProvider) {
      updateProvider.mutate(data, {
        onSuccess: () => {
          setFormOpen(false);
          setEditingProvider(null);
        },
      });
    } else {
      createProvider.mutate(data, {
        onSuccess: () => {
          setFormOpen(false);
        },
      });
    }
  };

  const handleEdit = (provider: Provider) => {
    setEditingProvider(provider);
    setFormOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteProvider.mutate(id);
  };

  const handleOpenChange = (open: boolean) => {
    setFormOpen(open);
    if (!open) {
      setEditingProvider(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Providers</h1>
            <p className="text-muted-foreground">
              Manage your SMM provider API connections
            </p>
          </div>
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Provider
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-5 w-5" />
              Provider Configurations
            </CardTitle>
            <CardDescription>
              Configure external SMM panel APIs to process orders. Each provider
              needs a unique ID that will be linked to services.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <ProviderList
                providers={providers || []}
                onEdit={handleEdit}
                onDelete={handleDelete}
                isDeleting={deleteProvider.isPending}
              />
            )}
          </CardContent>
        </Card>

        <ProviderForm
          open={formOpen}
          onOpenChange={handleOpenChange}
          provider={editingProvider}
          onSubmit={handleSubmit}
          isLoading={createProvider.isPending || updateProvider.isPending}
        />
      </div>
    </DashboardLayout>
  );
}
