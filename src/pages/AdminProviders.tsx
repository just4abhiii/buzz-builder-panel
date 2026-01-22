import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProviderForm } from "@/components/admin/ProviderForm";
import { ProviderList } from "@/components/admin/ProviderList";
import { ImportServicesDialog } from "@/components/admin/ImportServicesDialog";
import {
  useProviders,
  useCreateProvider,
  useUpdateProvider,
  useDeleteProvider,
  Provider,
} from "@/hooks/useProviders";
import { Plus, Loader2, Server, Download } from "lucide-react";

export default function AdminProviders() {
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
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

  const hasActiveProviders = (providers || []).some(p => p.is_active);

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Providers</h1>
            <p className="text-sm text-muted-foreground">
              Manage your SMM provider API connections
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            {hasActiveProviders && (
              <Button variant="outline" onClick={() => setImportOpen(true)} className="w-full sm:w-auto touch-manipulation">
                <Download className="mr-2 h-4 w-4" />
                Import Services
              </Button>
            )}
            <Button onClick={() => setFormOpen(true)} className="w-full sm:w-auto touch-manipulation">
              <Plus className="mr-2 h-4 w-4" />
              Add Provider
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-5 w-5" />
              Provider Configurations
            </CardTitle>
            <CardDescription>
              Configure external SMM panel APIs to process orders. Add a provider, then import their services to your panel.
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

        <ImportServicesDialog
          open={importOpen}
          onOpenChange={setImportOpen}
          providers={providers || []}
        />
      </div>
    </DashboardLayout>
  );
}
