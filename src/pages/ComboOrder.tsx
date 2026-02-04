import { useState, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Package, 
  Rocket, 
  Save, 
  Loader2,
  Link as LinkIcon,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import { useComboServices, ComboService } from "@/hooks/useComboServices";
import { useCreateComboOrder, ServiceOrderInput } from "@/hooks/useComboOrders";
import { useUserComboTemplates, useCreateUserComboTemplate, CustomDripSettings } from "@/hooks/useUserComboTemplates";
import { useWallet } from "@/hooks/useWallet";
import { ComboServiceCard } from "@/components/orders/ComboServiceCard";
import { PLATFORMS, Platform, getEngagementConfig } from "@/lib/engagementTypes";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const ComboOrder = () => {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>("tiktok");
  const [selectedCombo, setSelectedCombo] = useState<ComboService | null>(null);
  const [link, setLink] = useState("");
  const [baseQuantity, setBaseQuantity] = useState(1000);
  const [serviceSettings, setServiceSettings] = useState<Record<string, {
    quantity: number;
    drip_qty_per_run: number;
    drip_interval: number;
    drip_interval_unit: string;
    price: number;
  }>>({});
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [orderSuccess, setOrderSuccess] = useState<{ count: number; number: number } | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);

  const { data: combos, isLoading: combosLoading } = useComboServices(selectedPlatform);
  const { data: wallet } = useWallet();
  const { data: userTemplates } = useUserComboTemplates(selectedCombo?.id);
  const createOrder = useCreateComboOrder();
  const saveTemplate = useCreateUserComboTemplate();

  // Calculate totals
  const { totalQuantity, totalPrice, ordersCount } = useMemo(() => {
    const items = Object.values(serviceSettings);
    return {
      totalQuantity: items.reduce((sum, s) => sum + s.quantity, 0),
      totalPrice: items.reduce((sum, s) => sum + s.price, 0),
      ordersCount: items.length,
    };
  }, [serviceSettings]);

  const canPlaceOrder = link.trim() && selectedCombo && totalPrice > 0 && (wallet?.balance || 0) >= totalPrice;

  // Handle service card drip settings change
  const handleDripSettingsChange = (itemId: string, settings: typeof serviceSettings[string]) => {
    setServiceSettings((prev) => ({
      ...prev,
      [itemId]: settings,
    }));
  };

  // Place combo order
  const handlePlaceOrder = async () => {
    if (!selectedCombo || !canPlaceOrder) return;

    setOrderSuccess(null);
    setOrderError(null);

    const serviceItems: ServiceOrderInput[] = selectedCombo.combo_service_items?.map((item) => {
      const settings = serviceSettings[item.id];
      return {
        service_id: item.service_id,
        engagement_type: item.engagement_type,
        quantity: settings?.quantity || 0,
        price: settings?.price || 0,
        drip_qty_per_run: settings?.drip_qty_per_run || item.default_drip_qty_per_run,
        drip_interval: settings?.drip_interval || item.default_drip_interval,
        drip_interval_unit: settings?.drip_interval_unit || item.default_drip_interval_unit,
      };
    }).filter(item => item.quantity > 0) || [];

    try {
      const result = await createOrder.mutateAsync({
        combo_service_id: selectedCombo.id,
        link,
        base_quantity: baseQuantity,
        total_price: totalPrice,
        service_items: serviceItems,
      });

      setOrderSuccess({ count: result.orders_count, number: result.combo_order_number });
      setLink("");
    } catch (error) {
      setOrderError(error instanceof Error ? error.message : "Failed to place order");
    }
  };

  // Save as template
  const handleSaveTemplate = async () => {
    if (!selectedCombo || !templateName.trim()) return;

    const customSettings: CustomDripSettings = {};
    selectedCombo.combo_service_items?.forEach((item) => {
      const settings = serviceSettings[item.id];
      if (settings) {
        customSettings[item.id] = {
          drip_qty_per_run: settings.drip_qty_per_run,
          drip_interval: settings.drip_interval,
          drip_interval_unit: settings.drip_interval_unit,
        };
      }
    });

    await saveTemplate.mutateAsync({
      combo_service_id: selectedCombo.id,
      name: templateName,
      custom_settings: customSettings,
    });

    setSaveDialogOpen(false);
    setTemplateName("");
  };

  // Apply user template
  const applyUserTemplate = (template: typeof userTemplates extends (infer T)[] ? T : never) => {
    if (!template || !selectedCombo) return;
    
    const settings = template.custom_settings;
    // We need to trigger re-render with new defaults - this is handled by the card component
    // For now, just show a toast
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Package className="h-6 w-6 text-primary" />
            Combo Packs
          </h1>
          <p className="text-muted-foreground">
            One link = Complete engagement package with individual drip settings
          </p>
        </div>

        {/* Platform Selection */}
        <div className="flex flex-wrap gap-2">
          {(Object.keys(PLATFORMS) as Platform[]).map((platform) => {
            const config = PLATFORMS[platform];
            const isSelected = selectedPlatform === platform;
            return (
              <Button
                key={platform}
                variant={isSelected ? "default" : "outline"}
                size="lg"
                onClick={() => {
                  setSelectedPlatform(platform);
                  setSelectedCombo(null);
                  setServiceSettings({});
                }}
                className={`gap-2 ${isSelected ? `bg-gradient-to-r ${config.color}` : ""}`}
              >
                <span className="text-lg">{config.icon}</span>
                {config.name}
              </Button>
            );
          })}
        </div>

        {/* Combo Selection */}
        {combosLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : combos && combos.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {combos.map((combo) => {
              const isSelected = selectedCombo?.id === combo.id;
              return (
                <Card
                  key={combo.id}
                  className={`cursor-pointer transition-all ${
                    isSelected ? "ring-2 ring-primary" : "hover:border-primary/50"
                  }`}
                  onClick={() => {
                    setSelectedCombo(combo);
                    setServiceSettings({});
                  }}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Rocket className="h-5 w-5" />
                      {combo.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">
                      {combo.description || "Complete engagement bundle"}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {combo.combo_service_items?.map((item) => {
                        const config = getEngagementConfig(item.engagement_type);
                        return (
                          <span
                            key={item.id}
                            className={`text-xs px-2 py-0.5 rounded ${config.bgColor} ${config.textColor}`}
                          >
                            {config.icon} {config.label}
                          </span>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="py-12">
            <CardContent className="text-center text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No combo packs available for {PLATFORMS[selectedPlatform].name}</p>
            </CardContent>
          </Card>
        )}

        {/* Selected Combo Configuration */}
        {selectedCombo && (
          <>
            <Separator />

            {/* Success/Error Messages */}
            {orderSuccess && (
              <Card className="border-green-500/50 bg-green-500/5">
                <CardContent className="py-4 flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  <div>
                    <p className="font-medium text-green-600 dark:text-green-400">
                      Combo Order #{orderSuccess.number} placed successfully!
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {orderSuccess.count} orders sent to provider
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {orderError && (
              <Card className="border-destructive/50 bg-destructive/5">
                <CardContent className="py-4 flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-destructive" />
                  <p className="text-destructive">{orderError}</p>
                </CardContent>
              </Card>
            )}

            {/* Link Input */}
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <LinkIcon className="h-4 w-4" />
                    Video/Post Link
                  </Label>
                  <Input
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder={`Enter ${PLATFORMS[selectedPlatform].name} link...`}
                    className="font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Base Quantity (Views)</Label>
                  <Input
                    type="number"
                    value={baseQuantity}
                    onChange={(e) => setBaseQuantity(parseInt(e.target.value) || 100)}
                    min={100}
                    className="max-w-xs"
                  />
                </div>
              </CardContent>
            </Card>

            {/* User Saved Templates */}
            {userTemplates && userTemplates.length > 0 && (
              <div>
                <Label className="text-sm mb-2 block">My Saved Templates</Label>
                <div className="flex flex-wrap gap-2">
                  {userTemplates.map((template) => (
                    <Button
                      key={template.id}
                      variant="outline"
                      size="sm"
                      onClick={() => applyUserTemplate(template)}
                    >
                      {template.name}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Service Cards */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">
                  📊 Order Breakdown - {selectedCombo.combo_service_items?.length || 0} Services
                </h2>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {selectedCombo.combo_service_items
                  ?.sort((a, b) => a.sort_order - b.sort_order)
                  .map((item) => (
                    <ComboServiceCard
                      key={item.id}
                      itemId={item.id}
                      engagementType={item.engagement_type}
                      ratioPercent={item.ratio_percent}
                      isBase={item.is_base}
                      service={item.services || null}
                      baseQuantity={baseQuantity}
                      defaultDripQtyPerRun={item.default_drip_qty_per_run}
                      defaultDripInterval={item.default_drip_interval}
                      defaultDripIntervalUnit={item.default_drip_interval_unit}
                      onDripSettingsChange={handleDripSettingsChange}
                    />
                  ))}
              </div>
            </div>

            {/* Summary & Actions */}
            <Card className="bg-gradient-to-r from-primary/5 to-primary/10">
              <CardContent className="pt-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Summary</p>
                    <div className="flex flex-wrap gap-4">
                      <div>
                        <span className="text-2xl font-bold">{ordersCount}</span>
                        <span className="text-muted-foreground ml-1">orders</span>
                      </div>
                      <div>
                        <span className="text-2xl font-bold">{totalQuantity.toLocaleString()}</span>
                        <span className="text-muted-foreground ml-1">total qty</span>
                      </div>
                      <div>
                        <span className="text-2xl font-bold text-primary">${totalPrice.toFixed(4)}</span>
                        <span className="text-muted-foreground ml-1">total</span>
                      </div>
                    </div>
                    {wallet && (
                      <p className="text-xs text-muted-foreground">
                        Balance: ${wallet.balance.toFixed(2)}
                        {wallet.balance < totalPrice && (
                          <span className="text-destructive ml-2">Insufficient balance</span>
                        )}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setSaveDialogOpen(true)}
                      disabled={!selectedCombo}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      Save Template
                    </Button>

                    <Button
                      size="lg"
                      onClick={handlePlaceOrder}
                      disabled={!canPlaceOrder || createOrder.isPending}
                      className="min-w-[200px]"
                    >
                      {createOrder.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      ) : (
                        <Rocket className="h-4 w-4 mr-2" />
                      )}
                      Place {ordersCount} Orders • ${totalPrice.toFixed(4)}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Save Template Dialog */}
        <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save as Template</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Template Name</Label>
                <Input
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="My Viral Settings"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleSaveTemplate}
                disabled={!templateName.trim() || saveTemplate.isPending}
              >
                {saveTemplate.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Save Template
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default ComboOrder;
