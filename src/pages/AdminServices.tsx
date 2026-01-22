import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { ServiceList } from "@/components/admin/ServiceList";
import {
  useAdminServices,
  useCreateService,
  useUpdateService,
  useDeleteService,
  useBulkDeleteServices,
  AdminService,
  CreateServiceInput,
} from "@/hooks/useAdminServices";
import { useProviders } from "@/hooks/useProviders";
import { Plus, Loader2, Package } from "lucide-react";

export default function AdminServices() {
  const [formOpen, setFormOpen] = useState(false);
  const [editingService, setEditingService] = useState<AdminService | null>(null);

  const { data: services, isLoading: servicesLoading } = useAdminServices();
  const { data: providers } = useProviders();
  const createService = useCreateService();
  const updateService = useUpdateService();
  const deleteService = useDeleteService();
  const bulkDeleteServices = useBulkDeleteServices();

  const handleSubmit = (data: CreateServiceInput) => {
    if (editingService) {
      updateService.mutate(
        { id: editingService.id, ...data },
        {
          onSuccess: () => {
            setFormOpen(false);
            setEditingService(null);
          },
        }
      );
    } else {
      createService.mutate(data, {
        onSuccess: () => {
          setFormOpen(false);
        },
      });
    }
  };

  const handleEdit = (service: AdminService) => {
    setEditingService(service);
    setFormOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteService.mutate(id);
  };

  const handleBulkDelete = (ids: string[]) => {
    bulkDeleteServices.mutate(ids);
  };

  const handleOpenChange = (open: boolean) => {
    setFormOpen(open);
    if (!open) {
      setEditingService(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Services</h1>
            <p className="text-sm text-muted-foreground">
              Manage your SMM services
            </p>
          </div>
          <Button onClick={() => setFormOpen(true)} className="w-full sm:w-auto touch-manipulation">
            <Plus className="mr-2 h-4 w-4" />
            Add Service
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Service Catalog
            </CardTitle>
            <CardDescription>
              {services?.length || 0} services configured
              {providers?.length ? ` • ${providers.length} providers available` : ""}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {servicesLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <ServiceList
                services={services || []}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onBulkDelete={handleBulkDelete}
                isDeleting={deleteService.isPending}
                isBulkDeleting={bulkDeleteServices.isPending}
              />
            )}
          </CardContent>
        </Card>

        <ServiceForm
          open={formOpen}
          onOpenChange={handleOpenChange}
          service={editingService}
          providers={providers || []}
          onSubmit={handleSubmit}
          isLoading={createService.isPending || updateService.isPending}
        />
      </div>
    </DashboardLayout>
  );
}
