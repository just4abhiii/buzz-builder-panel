import { useState, useMemo } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Package, 
  Rocket, 
  Save, 
  Loader2,
  Link as LinkIcon,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Eye,
  Heart,
  MessageCircle,
  Bookmark,
  Share2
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
import { cn } from "@/lib/utils";

// Engagement icons map
const ENGAGEMENT_ICONS: Record<string, React.ReactNode> = {
  views: <Eye className="h-3.5 w-3.5" />,
  likes: <Heart className="h-3.5 w-3.5" />,
  comments: <MessageCircle className="h-3.5 w-3.5" />,
  saves: <Bookmark className="h-3.5 w-3.5" />,
  shares: <Share2 className="h-3.5 w-3.5" />,
};

interface OrderResult {
  combo_order_number: number;
  orders_count: number;
  items: Array<{
    engagement_type: string;
    quantity: number;
    price: number;
  }>;
}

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
  const [orderResult, setOrderResult] = useState<OrderResult | null>(null);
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

  // Place combo order - Instant feedback
  const handlePlaceOrder = async () => {
    if (!selectedCombo || !canPlaceOrder) return;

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

    // Prepare optimistic result
    const optimisticItems = serviceItems.map(item => ({
      engagement_type: item.engagement_type,
      quantity: item.quantity,
      price: item.price,
    }));

    try {
      const result = await createOrder.mutateAsync({
        combo_service_id: selectedCombo.id,
        link,
        base_quantity: baseQuantity,
        total_price: totalPrice,
        service_items: serviceItems,
      });

      setOrderResult({
        combo_order_number: result.combo_order_number,
        orders_count: result.orders_count,
        items: optimisticItems,
      });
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
  };

  return (
    <DashboardLayout>
      <div className="space-y-4 pb-32 md:pb-8">
        {/* Header - Compact on Mobile */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center shadow-lg">
            <Package className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Combo Packs</h1>
            <p className="text-xs md:text-sm text-muted-foreground">
              One link → Complete engagement bundle
            </p>
          </div>
        </div>

        {/* Platform Selection - Horizontal Scroll on Mobile */}
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap scrollbar-hide">
          {(Object.keys(PLATFORMS) as Platform[]).map((platform) => {
            const config = PLATFORMS[platform];
            const isSelected = selectedPlatform === platform;
            return (
              <Button
                key={platform}
                variant={isSelected ? "default" : "outline"}
                size="default"
                onClick={() => {
                  setSelectedPlatform(platform);
                  setSelectedCombo(null);
                  setServiceSettings({});
                  setOrderResult(null);
                  setOrderError(null);
                }}
                className={cn(
                  "gap-2 flex-shrink-0",
                  isSelected && `bg-gradient-to-r ${config.color} border-0`
                )}
              >
                <span className="text-base">{config.icon}</span>
                <span className="text-sm">{config.name}</span>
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
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {combos.map((combo) => {
              const isSelected = selectedCombo?.id === combo.id;
              return (
                <Card
                  key={combo.id}
                  className={cn(
                    "cursor-pointer transition-all duration-200 border-2 active:scale-[0.98]",
                    isSelected 
                      ? "border-primary bg-primary/5 shadow-lg" 
                      : "border-border hover:border-primary/40"
                  )}
                  onClick={() => {
                    setSelectedCombo(combo);
                    setServiceSettings({});
                    setOrderResult(null);
                    setOrderError(null);
                  }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0",
                        isSelected ? "bg-primary text-white" : "bg-muted"
                      )}>
                        <Sparkles className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-sm truncate">{combo.name}</h3>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                          {combo.description || "Complete engagement bundle"}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {combo.combo_service_items?.slice(0, 4).map((item) => {
                            const config = getEngagementConfig(item.engagement_type);
                            return (
                              <span
                                key={item.id}
                                className={cn(
                                  "text-[10px] px-1.5 py-0.5 rounded-md font-medium",
                                  config.bgColor, config.textColor
                                )}
                              >
                                {config.icon}
                              </span>
                            );
                          })}
                          {(combo.combo_service_items?.length || 0) > 4 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-muted text-muted-foreground">
                              +{(combo.combo_service_items?.length || 0) - 4}
                            </span>
                          )}
                        </div>
                      </div>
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
              <p className="text-sm">No combo packs for {PLATFORMS[selectedPlatform].name}</p>
            </CardContent>
          </Card>
        )}

        {/* Selected Combo Configuration */}
        {selectedCombo && (
          <div className="space-y-4">
            {/* Order Success Card */}
            {orderResult && (
              <Card className="border-2 border-green-500/50 bg-gradient-to-br from-green-500/10 to-emerald-500/5 overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-green-600 dark:text-green-400">
                        Order #{orderResult.combo_order_number} Placed! ✨
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {orderResult.orders_count} orders sent to provider
                      </p>
                      
                      {/* Order Details */}
                      <div className="mt-3 space-y-1.5">
                        {orderResult.items.map((item, idx) => {
                          const config = getEngagementConfig(item.engagement_type);
                          return (
                            <div 
                              key={idx}
                              className="flex items-center justify-between bg-background/80 rounded-lg px-2.5 py-1.5"
                            >
                              <div className="flex items-center gap-2">
                                <span className={cn("text-sm", config.textColor)}>
                                  {ENGAGEMENT_ICONS[item.engagement_type] || config.icon}
                                </span>
                                <span className="text-xs font-medium capitalize">
                                  {item.engagement_type}
                                </span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-xs text-muted-foreground">
                                  {item.quantity.toLocaleString()}
                                </span>
                                <span className="text-xs font-semibold text-primary">
                                  ${item.price.toFixed(4)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Order Error Card */}
            {orderError && (
              <Card className="border-2 border-destructive/50 bg-destructive/5">
                <CardContent className="py-3 px-4 flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                  <p className="text-sm text-destructive">{orderError}</p>
                </CardContent>
              </Card>
            )}

            {/* Link Input Card */}
            <Card className="border-2">
              <CardContent className="p-4 space-y-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-sm font-semibold">
                    <LinkIcon className="h-4 w-4 text-primary" />
                    Video/Post Link
                  </Label>
                  <Input
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder={`Paste ${PLATFORMS[selectedPlatform].name} link here...`}
                    className="h-12 text-base font-mono"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold">Base Views Quantity</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {[1000, 5000, 10000, 50000].map((qty) => (
                      <Button
                        key={qty}
                        variant={baseQuantity === qty ? "default" : "outline"}
                        size="sm"
                        className="text-xs"
                        onClick={() => setBaseQuantity(qty)}
                      >
                        {qty >= 1000 ? `${qty/1000}K` : qty}
                      </Button>
                    ))}
                  </div>
                  <Input
                    type="number"
                    value={baseQuantity}
                    onChange={(e) => setBaseQuantity(parseInt(e.target.value) || 100)}
                    min={100}
                    className="h-10 text-base"
                  />
                </div>
              </CardContent>
            </Card>

            {/* User Saved Templates */}
            {userTemplates && userTemplates.length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground">My Templates</Label>
                <div className="flex flex-wrap gap-2">
                  {userTemplates.map((template) => (
                    <Button
                      key={template.id}
                      variant="outline"
                      size="sm"
                      className="text-xs h-8"
                      onClick={() => applyUserTemplate(template)}
                    >
                      {template.name}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Service Cards */}
            {/* Service Cards */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold flex items-center gap-2">
                  📊 Order Breakdown
                  <Badge variant="secondary" className="text-xs">
                    {selectedCombo.combo_service_items?.length || 0} Services
                  </Badge>
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs h-7"
                  onClick={() => setSaveDialogOpen(true)}
                >
                  <Save className="h-3 w-3 mr-1" />
                  Save
                </Button>
              </div>

              {/* Responsive Grid: 1 col mobile, 2 cols tablet, 3 cols desktop */}
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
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
          </div>
        )}

        {/* Sticky Bottom Action Bar - Mobile Optimized */}
        {selectedCombo && (
          <div className="fixed bottom-16 md:bottom-0 left-0 right-0 p-3 bg-background/95 backdrop-blur-lg border-t-2 border-border z-40 md:relative md:bg-transparent md:border-0 md:p-0 md:mt-4">
            <div className="max-w-screen-xl mx-auto">
              <Card className="border-2 bg-gradient-to-r from-primary/5 via-purple-500/5 to-pink-500/5">
                <CardContent className="p-3 md:p-4">
                  {/* Summary Row */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-4 text-xs">
                      <div>
                        <span className="text-muted-foreground">Orders:</span>
                        <span className="font-bold ml-1">{ordersCount}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Qty:</span>
                        <span className="font-bold ml-1">{totalQuantity.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg md:text-xl font-bold text-primary">
                        ${totalPrice.toFixed(4)}
                      </p>
                      {wallet && wallet.balance < totalPrice && (
                        <p className="text-[10px] text-destructive">Insufficient balance</p>
                      )}
                    </div>
                  </div>

                  {/* Order Button */}
                  <Button
                    size="lg"
                    onClick={handlePlaceOrder}
                    disabled={!canPlaceOrder || createOrder.isPending}
                    className={cn(
                      "w-full h-12 text-base font-bold shadow-xl",
                      "bg-gradient-to-r from-primary via-purple-500 to-pink-500",
                      "hover:shadow-2xl hover:brightness-110 transition-all",
                      "disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                  >
                    {createOrder.isPending ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Placing Orders...
                      </>
                    ) : (
                      <>
                        <Rocket className="h-5 w-5" />
                        Place {ordersCount} Orders • ${totalPrice.toFixed(4)}
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Save Template Dialog */}
        <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
          <DialogContent className="sm:max-w-md">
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
                  className="h-11"
                />
              </div>
            </div>
            <DialogFooter className="gap-2">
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
