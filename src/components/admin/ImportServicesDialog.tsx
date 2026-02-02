import { useState, useEffect, useMemo, useCallback } from "react";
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
import { Loader2, Download, Search, Droplets, CheckCircle2, AlertTriangle, ChevronLeft, ChevronRight } from "lucide-react";

// Pagination settings
const ITEMS_PER_PAGE = 50;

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
  const [currentPage, setCurrentPage] = useState(1);
  const [customNames, setCustomNames] = useState<Record<string, string>>({});
  const [customServiceNumbers, setCustomServiceNumbers] = useState<Record<string, string>>({});
  const [customSpeeds, setCustomSpeeds] = useState<Record<string, "slow" | "medium" | "fast" | "instant">>({});
  const [customQualities, setCustomQualities] = useState<Record<string, "standard" | "premium" | "ultra">>({});
  const [customDescriptions, setCustomDescriptions] = useState<Record<string, string>>({});
  const [customDripFeed, setCustomDripFeed] = useState<Record<string, boolean>>({});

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
      setCurrentPage(1);
      setCustomNames({});
      setCustomServiceNumbers({});
      setCustomSpeeds({});
      setCustomQualities({});
      setCustomDescriptions({});
      setCustomDripFeed({});
    }
  }, [open]);

  const handleNameChange = useCallback((serviceId: string, newName: string) => {
    setCustomNames(prev => ({
      ...prev,
      [serviceId]: newName
    }));
  }, []);

  const handleServiceNumberChange = useCallback((serviceId: string, newNumber: string) => {
    setCustomServiceNumbers(prev => ({
      ...prev,
      [serviceId]: newNumber
    }));
  }, []);

  const getServiceName = useCallback((service: ProviderServiceItem) => {
    return customNames[service.provider_service_id] ?? service.name;
  }, [customNames]);

  const getServiceNumber = useCallback((service: ProviderServiceItem) => {
    return customServiceNumbers[service.provider_service_id] ?? service.provider_service_id;
  }, [customServiceNumbers]);

  const handleSpeedChange = useCallback((serviceId: string, speed: "slow" | "medium" | "fast" | "instant") => {
    setCustomSpeeds(prev => ({ ...prev, [serviceId]: speed }));
  }, []);

  const handleQualityChange = useCallback((serviceId: string, quality: "standard" | "premium" | "ultra") => {
    setCustomQualities(prev => ({ ...prev, [serviceId]: quality }));
  }, []);

  const handleDescriptionChange = useCallback((serviceId: string, description: string) => {
    setCustomDescriptions(prev => ({ ...prev, [serviceId]: description }));
  }, []);

  const handleDripFeedChange = useCallback((serviceId: string, enabled: boolean) => {
    setCustomDripFeed(prev => ({ ...prev, [serviceId]: enabled }));
  }, []);

  const getSpeed = useCallback((service: ProviderServiceItem) => {
    return customSpeeds[service.provider_service_id] ?? "medium";
  }, [customSpeeds]);

  const getQuality = useCallback((service: ProviderServiceItem) => {
    return customQualities[service.provider_service_id] ?? "standard";
  }, [customQualities]);

  const getDescription = useCallback((service: ProviderServiceItem) => {
    return customDescriptions[service.provider_service_id] ?? "";
  }, [customDescriptions]);

  const getDripFeed = useCallback((service: ProviderServiceItem) => {
    return customDripFeed[service.provider_service_id] ?? service.drip_feed_enabled;
  }, [customDripFeed]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, categoryFilter]);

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

  // Get unique categories - memoized for performance
  const categories = useMemo(() => 
    [...new Set(services.map((s) => s.category))].sort(),
    [services]
  );

  // Filter services - debounced for performance
  const filteredServices = useMemo(() => {
    const lowerSearch = searchQuery.toLowerCase();
    return services.filter((s) => {
      const serviceId = String(s.provider_service_id ?? "");
      const matchesSearch =
        s.name.toLowerCase().includes(lowerSearch) ||
        serviceId.includes(searchQuery);
      const matchesCategory = categoryFilter === "all" || s.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [services, searchQuery, categoryFilter]);

  // Importable (not already imported) - filtered view
  const importableServices = useMemo(() => 
    filteredServices.filter((s) => !alreadyImportedIds.has(s.provider_service_id)),
    [filteredServices, alreadyImportedIds]
  );

  // ALL importable services (ignoring filters) for bulk import
  const allImportableServices = useMemo(() => 
    services.filter((s) => !alreadyImportedIds.has(s.provider_service_id)),
    [services, alreadyImportedIds]
  );

  // Pagination
  const totalPages = Math.ceil(filteredServices.length / ITEMS_PER_PAGE);
  const paginatedServices = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredServices.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredServices, currentPage]);

  const handleSelectAll = useCallback(() => {
    if (selectedServices.size === importableServices.length && importableServices.length > 0) {
      setSelectedServices(new Set());
    } else {
      setSelectedServices(new Set(importableServices.map((s) => s.provider_service_id)));
    }
  }, [importableServices, selectedServices.size]);

  const handleImportAll = async () => {
    const servicesToImport = allImportableServices.map((s) => ({
      provider_id: selectedProvider,
      provider_service_id: getServiceNumber(s),
      name: getServiceName(s),
      category: s.category,
      price: s.rate,
      min_quantity: s.min_quantity,
      max_quantity: s.max_quantity,
      drip_feed_enabled: getDripFeed(s),
      markup_percent: parseFloat(markupPercent) || 20,
      speed: getSpeed(s),
      quality: getQuality(s),
      description: getDescription(s) || undefined,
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
        provider_service_id: getServiceNumber(s),
        name: getServiceName(s),
        category: s.category,
        price: s.rate,
        min_quantity: s.min_quantity,
        max_quantity: s.max_quantity,
        drip_feed_enabled: getDripFeed(s),
        markup_percent: parseFloat(markupPercent) || 20,
        speed: getSpeed(s),
        quality: getQuality(s),
        description: getDescription(s) || undefined,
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
      <DialogContent className="max-w-4xl max-h-[90vh] w-[95vw] sm:w-full flex flex-col p-4 sm:p-6">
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
                    <span className="flex items-center gap-1 text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" />
                      {alreadyImportedCount} already imported
                    </span>
                  )}
                  <span>
                    {selectedServices.size} of {importableServices.length} selected
                  </span>
                </div>
              </div>

              {/* Pagination Info */}
              <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
                <span>
                  Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, filteredServices.length)} of {filteredServices.length} services
                </span>
                {totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span>Page {currentPage} of {totalPages}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              {/* Services List - Paginated */}
              <ScrollArea className="flex-1 border rounded-lg max-h-[350px]">
                <div className="divide-y">
                  {paginatedServices.map((service) => {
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
                          <CheckCircle2 className="h-4 w-4 mt-1 text-emerald-600 flex-shrink-0" />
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
                            <div className="min-w-0 flex-1">
                              {isImported ? (
                                <p className="font-medium text-sm truncate">{service.name}</p>
                              ) : (
                                <Input
                                  value={getServiceName(service)}
                                  onChange={(e) => {
                                    e.stopPropagation();
                                    handleNameChange(service.provider_service_id, e.target.value);
                                  }}
                                  onClick={(e) => e.stopPropagation()}
                                  className="h-7 text-sm font-medium"
                                  placeholder="Service name..."
                                />
                              )}
                              <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <Badge variant="secondary" className="text-xs">
                                  {service.category}
                                </Badge>
                                {isImported ? (
                                  <span className="text-xs text-muted-foreground">
                                    ID: {service.provider_service_id}
                                  </span>
                                ) : (
                                  <>
                                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                      <span className="text-xs text-muted-foreground font-medium">ID:</span>
                                      <Input
                                        value={getServiceNumber(service)}
                                        onChange={(e) => {
                                          e.stopPropagation();
                                          handleServiceNumberChange(service.provider_service_id, e.target.value);
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                        className="h-7 w-24 text-sm font-mono px-2 bg-background border-primary/30 focus:border-primary"
                                        placeholder="ID..."
                                      />
                                    </div>
                                    <div 
                                      className="flex items-center gap-1.5 cursor-pointer" 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleDripFeedChange(service.provider_service_id, !getDripFeed(service));
                                      }}
                                    >
                                      <Checkbox
                                        checked={getDripFeed(service)}
                                        onCheckedChange={(checked) => handleDripFeedChange(service.provider_service_id, !!checked)}
                                        onClick={(e) => e.stopPropagation()}
                                        className="h-4 w-4"
                                      />
                                      <span className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                                        <Droplets className="h-3 w-3" />
                                        Drip
                                      </span>
                                    </div>
                                  </>
                                )}
                                {isImported && service.drip_feed_enabled && (
                                  <Badge variant="outline" className="text-xs gap-1">
                                    <Droplets className="h-3 w-3" />
                                    Drip
                                  </Badge>
                                )}
                                {isImported && (
                                  <Badge
                                    variant="outline"
                                    className="text-xs bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                                  >
                                    Imported
                                  </Badge>
                                )}
                              </div>
                              
                              {/* Description Fields - Speed, Quality, Description */}
                              {!isImported && (
                                <div className="flex flex-wrap items-center gap-2 mt-2 pt-2 border-t border-border/50" onClick={(e) => e.stopPropagation()}>
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs text-muted-foreground font-medium">Speed:</span>
                                    <Select 
                                      value={getSpeed(service)} 
                                      onValueChange={(val) => handleSpeedChange(service.provider_service_id, val as "slow" | "medium" | "fast" | "instant")}
                                    >
                                      <SelectTrigger className="h-7 w-24 text-xs">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="instant">Instant</SelectItem>
                                        <SelectItem value="fast">Fast</SelectItem>
                                        <SelectItem value="medium">Medium</SelectItem>
                                        <SelectItem value="slow">Slow</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs text-muted-foreground font-medium">Quality:</span>
                                    <Select 
                                      value={getQuality(service)} 
                                      onValueChange={(val) => handleQualityChange(service.provider_service_id, val as "standard" | "premium" | "ultra")}
                                    >
                                      <SelectTrigger className="h-7 w-24 text-xs">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="standard">Standard</SelectItem>
                                        <SelectItem value="premium">Premium</SelectItem>
                                        <SelectItem value="ultra">Ultra</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
                                    <span className="text-xs text-muted-foreground font-medium shrink-0">Desc:</span>
                                    <Input
                                      value={getDescription(service)}
                                      onChange={(e) => handleDescriptionChange(service.provider_service_id, e.target.value)}
                                      onClick={(e) => e.stopPropagation()}
                                      className="h-7 text-xs flex-1"
                                      placeholder="Service description..."
                                    />
                                  </div>
                                </div>
                              )}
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

                  {paginatedServices.length === 0 && (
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
