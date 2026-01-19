import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Provider } from "@/hooks/useProviders";
import {
  useFetchProviderServices,
  useImportServices,
  ProviderServiceItem,
} from "@/hooks/useImportServices";
import { useAdminServices } from "@/hooks/useAdminServices";
import { Loader2, Download, Search, Droplets, CheckCircle2, AlertTriangle } from "lucide-react";

interface ImportServicesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  providers: Provider[];
}

export function ImportServicesDialog({
  open,
  onOpenChange,
  providers,
}: ImportServicesDialogProps) {
  const [selectedProvider, setSelectedProvider] = useState<string>("");
  const [services, setServices] = useState<ProviderServiceItem[]>([]);
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [markupPercent, setMarkupPercent] = useState("20");
  const [confirmImportAllOpen, setConfirmImportAllOpen] = useState(false);

  const fetchServices = useFetchProviderServices();
  const importServices = useImportServices();
  const { data: existingServices } = useAdminServices();

  const activeProviders = providers.filter((p) => p.is_active);

  // Auto-fetch services when provider is selected
  useEffect(() => {
    if (selectedProvider && open) {
      fetchServices.mutateAsync(selectedProvider).then((result) => {
        if (result.services) {
          setServices(result.services);
          setSelectedServices(new Set());
        }
      }).catch(() => {
        // toast handled in hook
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProvider, open]);

  // Build set of already-imported provider_service_ids for selected provider
  const alreadyImportedIds = useMemo(() => {
    if (!selectedProvider || !existingServices) return new Set<string>();
    return new Set(
      existingServices
        .filter((s) => s.provider_id === selectedProvider && s.provider_service_id)
        .map((s) => s.provider_service_id as string)
    );
  }, [selectedProvider, existingServices]);

  useEffect(() => {
    if (!open) {
      setServices([]);
      setSelectedServices(new Set());
      setSearchQuery("");
      setCategoryFilter("all");
      setSelectedProvider("");
    }
  }, [open]);

  const handleToggleService = (serviceId: string) => {
    // Prevent selecting already-imported services
    if (alreadyImportedIds.has(serviceId)) return;

    const newSelected = new Set(selectedServices);
    if (newSelected.has(serviceId)) {
      newSelected.delete(serviceId);
    } else {
      newSelected.add(serviceId);
    }
    setSelectedServices(newSelected);
  };

  // Get unique categories
  const categories = [...new Set(services.map((s) => s.category))].sort();

  // Filter services
  const filteredServices = services.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.provider_service_id.includes(searchQuery);
    const matchesCategory = categoryFilter === "all" || s.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Importable (not already imported) - filtered view
  const importableServices = filteredServices.filter(
    (s) => !alreadyImportedIds.has(s.provider_service_id)
  );

  // ALL importable services (ignoring filters) for bulk import
  const allImportableServices = services.filter(
    (s) => !alreadyImportedIds.has(s.provider_service_id)
  );

  const handleSelectAll = () => {
    if (selectedServices.size === importableServices.length && importableServices.length > 0) {
      setSelectedServices(new Set());
    } else {
      setSelectedServices(new Set(importableServices.map((s) => s.provider_service_id)));
    }
  };

  const handleImportAll = async () => {
    const servicesToImport = allImportableServices.map((s) => ({
      provider_id: selectedProvider,
      provider_service_id: s.provider_service_id,
      name: s.name,
      category: s.category,
      price: s.rate,
      min_quantity: s.min_quantity,
      max_quantity: s.max_quantity,
      drip_feed_enabled: s.drip_feed_enabled,
      markup_percent: parseFloat(markupPercent) || 20,
    }));

    try {
      const inserted = await importServices.mutateAsync(servicesToImport);
      if (inserted.length > 0) {
        onOpenChange(false);
      }
    } catch {
      // toast handled in hook
    }
  };

  const handleImport = async () => {
    const servicesToImport = services
      .filter((s) => selectedServices.has(s.provider_service_id))
      .map((s) => ({
        provider_id: selectedProvider,
        provider_service_id: s.provider_service_id,
        name: s.name,
        category: s.category,
        price: s.rate,
        min_quantity: s.min_quantity,
        max_quantity: s.max_quantity,
        drip_feed_enabled: s.drip_feed_enabled,
        markup_percent: parseFloat(markupPercent) || 20,
      }));

    try {
      const inserted = await importServices.mutateAsync(servicesToImport);
      if (inserted.length > 0) {
        onOpenChange(false);
      }
    } catch {
      // toast handled in hook
    }
  };

  const alreadyImportedCount = filteredServices.filter((s) =>
    alreadyImportedIds.has(s.provider_service_id)
  ).length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Import Services from Provider
          </DialogTitle>
          <DialogDescription>
            Select a provider and import their services to your panel with custom markup.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
          {/* Provider Selection & Fetch */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Label className="text-xs text-muted-foreground mb-1.5 block">
                Select Provider
              </Label>
              <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a provider..." />
                </SelectTrigger>
                <SelectContent>
                  {activeProviders.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {fetchServices.isPending && (
              <div className="flex-shrink-0 flex items-end">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading services...
                </div>
              </div>
            )}
          </div>

          {services.length > 0 && (
            <>
              {/* Filters & Markup */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search services..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <div className="w-full sm:w-48">
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-full sm:w-32">
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={markupPercent}
                      onChange={(e) => setMarkupPercent(e.target.value)}
                      className="text-center"
                      min={0}
                      max={500}
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </div>
                </div>
              </div>

              {/* Selection Actions */}
              <div className="flex items-center justify-between text-sm flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleSelectAll}
                    disabled={importableServices.length === 0}
                  >
                    {selectedServices.size === importableServices.length &&
                    importableServices.length > 0
                      ? "Deselect All"
                      : "Select All"}
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => setConfirmImportAllOpen(true)}
                    disabled={allImportableServices.length === 0 || importServices.isPending}
                  >
                    {importServices.isPending ? (
                      <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                    ) : (
                      <Download className="mr-2 h-3 w-3" />
                    )}
                    Import All ({allImportableServices.length})
                  </Button>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  {alreadyImportedCount > 0 && (
                    <span className="flex items-center gap-1 text-green-600">
                      <CheckCircle2 className="h-4 w-4" />
                      {alreadyImportedCount} already imported
                    </span>
                  )}
                  <span>
                    {selectedServices.size} of {importableServices.length} selected
                  </span>
                </div>
              </div>

              {/* Services List */}
              <ScrollArea className="flex-1 border rounded-lg">
                <div className="divide-y">
                  {filteredServices.map((service) => {
                    const isImported = alreadyImportedIds.has(service.provider_service_id);
                    const isSelected = selectedServices.has(service.provider_service_id);

                    return (
                      <div
                        key={service.provider_service_id}
                        className={`p-3 flex items-start gap-3 transition-colors ${
                          isImported
                            ? "opacity-60 cursor-not-allowed bg-muted/30"
                            : "hover:bg-muted/50 cursor-pointer"
                        } ${isSelected && !isImported ? "bg-primary/5" : ""}`}
                        onClick={() => handleToggleService(service.provider_service_id)}
                      >
                        {isImported ? (
                          <CheckCircle2 className="h-4 w-4 mt-1 text-green-600 flex-shrink-0" />
                        ) : (
                          <Checkbox
                            checked={isSelected}
                            onCheckedChange={() =>
                              handleToggleService(service.provider_service_id)
                            }
                            className="mt-1"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-medium text-sm truncate">{service.name}</p>
                              <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <Badge variant="secondary" className="text-xs">
                                  {service.category}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  ID: {service.provider_service_id}
                                </span>
                                {service.drip_feed_enabled && (
                                  <Badge variant="outline" className="text-xs gap-1">
                                    <Droplets className="h-3 w-3" />
                                    Drip
                                  </Badge>
                                )}
                                {isImported && (
                                  <Badge
                                    variant="outline"
                                    className="text-xs bg-green-50 text-green-700 border-green-200"
                                  >
                                    Imported
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <p className="text-sm font-semibold text-primary">
                                $
                                {(
                                  service.rate *
                                  (1 + parseFloat(markupPercent || "0") / 100)
                                ).toFixed(4)}
                              </p>
                              <p className="text-xs text-muted-foreground line-through">
                                ${service.rate.toFixed(4)}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {service.min_quantity.toLocaleString()} -{" "}
                                {service.max_quantity.toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {filteredServices.length === 0 && (
                    <div className="p-8 text-center text-muted-foreground">
                      No services found matching your filters.
                    </div>
                  )}
                </div>
              </ScrollArea>
            </>
          )}

          {services.length === 0 && !fetchServices.isPending && (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Download className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Select a provider and click "Fetch Services" to load available services.</p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={selectedServices.size === 0 || importServices.isPending}
          >
            {importServices.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Import {selectedServices.size} Services
          </Button>
        </DialogFooter>
      </DialogContent>

      {/* Confirmation Dialog for Import All */}
      <AlertDialog open={confirmImportAllOpen} onOpenChange={setConfirmImportAllOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Confirm Bulk Import
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>
                You are about to import <strong>{allImportableServices.length} services</strong> from this provider with a <strong>{markupPercent}% markup</strong>.
              </p>
              <p className="text-amber-600">
                This action cannot be easily undone. Are you sure you want to continue?
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setConfirmImportAllOpen(false);
                handleImportAll();
              }}
              className="bg-primary hover:bg-primary/90"
            >
              <Download className="mr-2 h-4 w-4" />
              Yes, Import All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
