import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  Rocket,
  X,
  Download,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  useAdminComboServices,
  useCreateComboService,
  useUpdateComboService,
  useToggleComboService,
  useDeleteComboService,
  ComboService,
  CreateComboServiceInput,
} from "@/hooks/useComboServices";
import { useProviders } from "@/hooks/useProviders";
import { useServices } from "@/hooks/useServices";
import { useFetchProviderServices, useImportServices, ProviderServiceItem } from "@/hooks/useImportServices";
import { ComboServicePicker, PendingImport } from "@/components/admin/ComboServicePicker";
import { PLATFORMS, AllPlatform, ENGAGEMENT_TYPES, EngagementType, getEngagementConfig } from "@/lib/engagementTypes";

interface ComboItemInput {
  id: string;
  service_id: string;
  engagement_type: string;
  ratio_percent: number;
  is_base: boolean;
  default_drip_qty_per_run: number;
  default_drip_interval: number;
  default_drip_interval_unit: string;
  sort_order: number;
  pending_import?: PendingImport;
}

const AdminComboServices = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCombo, setEditingCombo] = useState<ComboService | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState<AllPlatform>("tiktok");
  const [providerId, setProviderId] = useState("");
  const [description, setDescription] = useState("");
  const [items, setItems] = useState<ComboItemInput[]>([]);

  const { data: combos, isLoading } = useAdminComboServices();
  const { data: providers } = useProviders();
  const { data: services } = useServices();
  const createCombo = useCreateComboService();
  const updateCombo = useUpdateComboService();
  const fetchProviderServices = useFetchProviderServices();
  const importServices = useImportServices();
  
  // Provider services state
  const [providerServices, setProviderServices] = useState<ProviderServiceItem[]>([]);
  const [isLoadingProviderServices, setIsLoadingProviderServices] = useState(false);

  const toggleCombo = useToggleComboService();
  const deleteCombo = useDeleteComboService();

  // Filter services by selected provider
  const filteredServices = services?.filter((s) => s.provider_id === providerId) || [];

  // Fetch provider services when provider changes
  useEffect(() => {
    if (providerId && dialogOpen) {
      setIsLoadingProviderServices(true);
      fetchProviderServices.mutateAsync(providerId)
        .then((result) => {
          setProviderServices(result.services);
        })
        .catch(() => {
          setProviderServices([]);
        })
        .finally(() => {
          setIsLoadingProviderServices(false);
        });
    } else {
      setProviderServices([]);
    }
  }, [providerId, dialogOpen]);

  // Get engagement types for selected platform
  const platformEngagementTypes = PLATFORMS[platform]?.engagementTypes || [];

  // Reset form
  const resetForm = () => {
    setName("");
    setPlatform("tiktok");
    setProviderId("");
    setDescription("");
    setItems([]);
    setEditingCombo(null);
  };

  // Open create dialog
  const openCreateDialog = () => {
    resetForm();
    setDialogOpen(true);
  };

  // Open edit dialog
  const openEditDialog = (combo: ComboService) => {
    setEditingCombo(combo);
    setName(combo.name);
    setPlatform(combo.platform as AllPlatform);
    setProviderId(combo.provider_id || "");
    setDescription(combo.description || "");
    setItems(
      combo.combo_service_items?.map((item, idx) => ({
        id: item.id,
        service_id: item.service_id,
        engagement_type: item.engagement_type,
        ratio_percent: item.ratio_percent,
        is_base: item.is_base,
        default_drip_qty_per_run: item.default_drip_qty_per_run,
        default_drip_interval: item.default_drip_interval,
        default_drip_interval_unit: item.default_drip_interval_unit,
        sort_order: idx,
      })) || []
    );
    setDialogOpen(true);
  };

  // Add new item
  const addItem = (engagementType?: EngagementType) => {
    const typeToAdd = engagementType || platformEngagementTypes[0] || "views";
    const newItem: ComboItemInput = {
      id: `new-${Date.now()}`,
      service_id: "",
      engagement_type: typeToAdd,
      ratio_percent: items.length === 0 ? 100 : 2,
      is_base: items.length === 0,
      default_drip_qty_per_run: 100,
      default_drip_interval: 30,
      default_drip_interval_unit: "minutes",
      sort_order: items.length,
    };
    setItems([...items, newItem]);
  };

  // Get engagement types not yet added
  const availableEngagementTypes = platformEngagementTypes.filter(
    (type) => !items.some((item) => item.engagement_type === type)
  );

  // Update item
  const updateItem = (id: string, updates: Partial<ComboItemInput>) => {
    setItems(items.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  // Remove item
  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  // Update pending import for an item
  const updateItemPendingImport = (id: string, pending: PendingImport | undefined) => {
    setItems(items.map((item) => 
      item.id === id ? { ...item, pending_import: pending } : item
    ));
  };

  // Save combo
  const handleSave = async () => {
    if (!name || !providerId || items.length === 0) return;

    // Step 1: Import any pending services first
    const pendingImports = items
      .filter((i) => i.pending_import)
      .map((i) => ({
        provider_id: providerId,
        provider_service_id: i.pending_import!.provider_service_id,
        name: i.pending_import!.name,
        category: i.pending_import!.category,
        price: i.pending_import!.price,
        min_quantity: i.pending_import!.min_quantity,
        max_quantity: i.pending_import!.max_quantity,
        drip_feed_enabled: i.pending_import!.drip_feed_enabled,
        markup_percent: i.pending_import!.markup_percent,
        speed: i.pending_import!.speed,
        quality: i.pending_import!.quality,
      }));

    let importedServiceIds: Record<string, string> = {};

    if (pendingImports.length > 0) {
      try {
        const imported = await importServices.mutateAsync(pendingImports);
        imported.forEach((s) => {
          if (s.provider_service_id) {
            importedServiceIds[s.provider_service_id] = s.id;
          }
        });
      } catch (error) {
        return;
      }
    }

    // Step 2: Build final items with resolved service IDs
    const finalItems = items.map((item, idx) => {
      let serviceId = item.service_id;
      if (item.pending_import) {
        serviceId = importedServiceIds[item.pending_import.provider_service_id] || "";
      }
      return {
        service_id: serviceId,
        engagement_type: item.engagement_type,
        ratio_percent: item.ratio_percent,
        is_base: item.is_base,
        default_drip_qty_per_run: item.default_drip_qty_per_run,
        default_drip_interval: item.default_drip_interval,
        default_drip_interval_unit: item.default_drip_interval_unit,
        sort_order: idx,
      };
    });

    const input: CreateComboServiceInput = {
      name,
      platform,
      provider_id: providerId,
      description,
      items: finalItems,
    };

    if (editingCombo) {
      await updateCombo.mutateAsync({ id: editingCombo.id, ...input });
    } else {
      await createCombo.mutateAsync(input);
    }

    setDialogOpen(false);
    resetForm();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Package className="h-6 w-6 text-primary" />
              Combo Services
            </h1>
            <p className="text-muted-foreground">
              Create and manage engagement combo bundles
            </p>
          </div>
          <Button onClick={openCreateDialog}>
            <Plus className="h-4 w-4 mr-2" />
            Create Bundle
          </Button>
        </div>

        {/* Combos List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : combos && combos.length > 0 ? (
          <div className="grid gap-4">
            {combos.map((combo) => (
              <Card key={combo.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Rocket className="h-5 w-5 text-primary" />
                      <div>
                        <CardTitle className="text-lg">{combo.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {PLATFORMS[combo.platform as AllPlatform]?.icon} {PLATFORMS[combo.platform as AllPlatform]?.name} •{" "}
                          {combo.providers?.name || "No provider"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={combo.is_active}
                        onCheckedChange={(checked) =>
                          toggleCombo.mutate({ id: combo.id, is_active: checked })
                        }
                      />
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(combo)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          if (confirm("Delete this combo bundle?")) {
                            deleteCombo.mutate(combo.id);
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {combo.combo_service_items?.map((item) => {
                      const config = getEngagementConfig(item.engagement_type);
                      return (
                        <div
                          key={item.id}
                          className={`text-xs px-2 py-1 rounded ${config.bgColor} ${config.textColor}`}
                        >
                          {config.icon} {config.label}
                          {item.is_base ? " (Base)" : ` (${item.ratio_percent}%)`}
                          <span className="opacity-70 ml-1">
                            • {item.services?.provider_service_id || "?"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="py-12">
            <CardContent className="text-center text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No combo bundles created yet</p>
              <Button className="mt-4" onClick={openCreateDialog}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Bundle
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Create/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingCombo ? "Edit Combo Bundle" : "Create Combo Bundle"}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {/* Basic Info */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Bundle Name</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="TikTok Viral Bundle"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Platform</Label>
                  <Select value={platform} onValueChange={(v) => {
                    setPlatform(v as AllPlatform);
                    setItems([]);
                  }}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(PLATFORMS) as AllPlatform[]).map((p) => (
                        <SelectItem key={p} value={p}>
                          {PLATFORMS[p].icon} {PLATFORMS[p].name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Provider (All services from same provider)</Label>
                  <Select value={providerId} onValueChange={setProviderId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select provider..." />
                    </SelectTrigger>
                    <SelectContent>
                      {providers?.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Description (Optional)</Label>
                  <Input
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Complete engagement package"
                  />
                </div>
              </div>

              <Separator />

              {/* Bundle Components */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <Label className="text-base flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      Bundle Components
                    </Label>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Add 2+ services. Click any engagement type below to add.
                    </p>
                  </div>
                  {items.length > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      {items.length} service{items.length !== 1 ? "s" : ""}
                    </Badge>
                  )}
                </div>

                {/* Quick Add Engagement Type Chips */}
                <div className="flex flex-wrap gap-2 mb-4 p-3 bg-muted/30 rounded-lg border border-dashed">
                  {!providerId ? (
                    <p className="text-sm text-muted-foreground w-full text-center py-2">
                      Select a provider first to add services
                    </p>
                  ) : availableEngagementTypes.length === 0 ? (
                    <p className="text-sm text-muted-foreground w-full text-center py-2">
                      All engagement types added ✓
                    </p>
                  ) : (
                    <>
                      <span className="text-xs text-muted-foreground flex items-center mr-2">
                        <Plus className="h-3 w-3 mr-1" />
                        Add:
                      </span>
                      {availableEngagementTypes.map((type) => {
                        const config = getEngagementConfig(type);
                        return (
                          <Button
                            key={type}
                            variant="outline"
                            size="sm"
                            className={`h-7 text-xs gap-1 ${config.bgColor} hover:opacity-80 border-0`}
                            onClick={() => addItem(type)}
                          >
                            {config.icon} {config.label}
                          </Button>
                        );
                      })}
                    </>
                  )}
                </div>

                <div className="space-y-3">
                  {items.map((item, idx) => {
                    const config = getEngagementConfig(item.engagement_type);
                    return (
                      <Card key={item.id} className={`p-4 border-l-4 ${config.borderColor}`}>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Badge className={`${config.bgColor} ${config.textColor} border-0`}>
                              {config.icon} {config.label}
                              {item.is_base && " (Base)"}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => removeItem(item.id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>

                          {/* Ratio & Base Row - Compact */}
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              <Label className="text-xs text-muted-foreground">Ratio:</Label>
                              <Input
                                type="number"
                                value={item.ratio_percent}
                                onChange={(e) =>
                                  updateItem(item.id, {
                                    ratio_percent: parseFloat(e.target.value) || 0,
                                  })
                                }
                                className="h-7 w-20 text-xs"
                                disabled={item.is_base}
                              />
                              <span className="text-xs text-muted-foreground">%</span>
                            </div>

                            <div className="flex items-center gap-2 ml-auto">
                                <Switch
                                  checked={item.is_base}
                                  onCheckedChange={(checked) => {
                                    setItems(
                                      items.map((i) => ({
                                        ...i,
                                        is_base: i.id === item.id ? checked : false,
                                        ratio_percent:
                                          i.id === item.id && checked ? 100 : i.ratio_percent,
                                      }))
                                    );
                                  }}
                                className="scale-90"
                                />
                              <Label className="text-xs text-muted-foreground">Base</Label>
                            </div>
                          </div>

                          {/* Service Picker - Direct Import or Imported */}
                          <div className="space-y-1">
                            <Label className="text-xs flex items-center gap-1">
                              Service
                              {item.pending_import && (
                                <Badge variant="outline" className="text-[10px] px-1 h-4 ml-1 bg-primary/10">
                                  <Download className="h-2.5 w-2.5 mr-0.5" />
                                  New Import
                                </Badge>
                              )}
                            </Label>
                            <ComboServicePicker
                              providerId={providerId}
                              selectedServiceId={item.service_id}
                              pendingImport={item.pending_import}
                              onServiceSelect={(id) => updateItem(item.id, { service_id: id })}
                              onPendingImportChange={(pending) => updateItemPendingImport(item.id, pending)}
                              importedServices={filteredServices}
                              providerServices={providerServices}
                              isLoadingProvider={isLoadingProviderServices}
                            />
                          </div>

                          {/* Drip Defaults */}
                          <div className="flex items-center gap-3 pt-2 border-t border-dashed">
                            <Zap className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                            <div className="flex items-center gap-1.5">
                              <Label className="text-[10px] text-muted-foreground">Qty/Run:</Label>
                              <Input
                                type="number"
                                value={item.default_drip_qty_per_run}
                                onChange={(e) =>
                                  updateItem(item.id, {
                                    default_drip_qty_per_run: parseInt(e.target.value) || 100,
                                  })
                                }
                                className="h-6 w-16 text-[10px]"
                              />
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Label className="text-[10px] text-muted-foreground">Every:</Label>
                              <Input
                                type="number"
                                value={item.default_drip_interval}
                                onChange={(e) =>
                                  updateItem(item.id, {
                                    default_drip_interval: parseInt(e.target.value) || 30,
                                  })
                                }
                                className="h-6 w-14 text-[10px]"
                              />
                            </div>
                              <Select
                                value={item.default_drip_interval_unit}
                                onValueChange={(v) =>
                                  updateItem(item.id, { default_drip_interval_unit: v })
                                }
                              >
                                <SelectTrigger className="h-6 w-20 text-[10px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="minutes">min</SelectItem>
                                  <SelectItem value="hours">hr</SelectItem>
                                  <SelectItem value="days">day</SelectItem>
                                </SelectContent>
                              </Select>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>

                {/* Minimum services warning */}
                {providerId && items.length > 0 && items.length < 2 && (
                  <p className="text-xs text-amber-600 dark:text-amber-400 mt-3 flex items-center gap-1">
                    ⚠️ Add at least 2 services to create a bundle
                  </p>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={
                  !name ||
                  !providerId ||
                  items.length < 2 ||
                  items.some((i) => !i.service_id && !i.pending_import) ||
                  createCombo.isPending ||
                  updateCombo.isPending ||
                  importServices.isPending
                }
              >
                {(createCombo.isPending || updateCombo.isPending || importServices.isPending) && (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                )}
                {editingCombo ? "Update Bundle" : "Create Bundle"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default AdminComboServices;
