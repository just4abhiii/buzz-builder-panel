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
  Share2,
  Zap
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

// Engagement badge colors for combo card
const ENGAGEMENT_BADGES: Record<string, string> = {
  views: "bg-blue-500",
  likes: "bg-rose-500",
  comments: "bg-amber-500",
  saves: "bg-emerald-500",
  shares: "bg-purple-500",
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
      <div className="space-y-6 pb-32 md:pb-8">
        {/* Hero Header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10 p-6 border border-primary/20">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-pink-500/20 to-primary/20 rounded-full blur-2xl" />
          
          <div className="relative flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-primary/25">
              <Package className="h-7 w-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
                Combo Packs
              </h1>
              <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
                <Zap className="h-3.5 w-3.5 text-primary" />
                One link → Complete engagement bundle
              </p>
            </div>
          </div>
        </div>

        {/* Platform Selection */}
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap scrollbar-hide">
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
                  setOrderResult(null);
                  setOrderError(null);
                }}
                className={cn(
                  "gap-2 flex-shrink-0 h-11 px-5 rounded-xl font-semibold transition-all",
                  isSelected 
                    ? `bg-gradient-to-r ${config.color} border-0 shadow-lg` 
                    : "hover:border-primary/50"
                )}
              >
                <span className="text-lg">{config.icon}</span>
                <span>{config.name}</span>
              </Button>
            );
          })}
        </div>

        {/* Combo Selection */}
        {combosLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
              <p className="text-sm text-muted-foreground mt-3">Loading bundles...</p>
            </div>
          </div>
        ) : combos && combos.length > 0 ? (
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {combos.map((combo) => {
              const isSelected = selectedCombo?.id === combo.id;
              return (
                <Card
                  key={combo.id}
                  className={cn(
                    "cursor-pointer transition-all duration-300 overflow-hidden group",
                    isSelected 
                      ? "ring-2 ring-primary shadow-xl shadow-primary/10 bg-gradient-to-br from-primary/5 to-purple-500/5" 
                      : "hover:shadow-lg hover:border-primary/30 border-2"
                  )}
                  onClick={() => {
                    setSelectedCombo(combo);
                    setServiceSettings({});
                    setOrderResult(null);
                    setOrderError(null);
                  }}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={cn(
                        "h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all",
                        isSelected 
                          ? "bg-gradient-to-br from-primary to-purple-500 shadow-lg" 
                          : "bg-gradient-to-br from-muted to-muted/50 group-hover:from-primary/20 group-hover:to-purple-500/20"
                      )}>
                        <Sparkles className={cn(
                          "h-6 w-6 transition-colors",
                          isSelected ? "text-white" : "text-muted-foreground group-hover:text-primary"
                        )} />
                      </div>
                      
                      {/* Content */}
                      <div className="min-w-0 flex-1">
                        <h3 className={cn(
                          "font-bold text-base transition-colors",
                          isSelected && "text-primary"
                        )}>
                          {combo.name}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                          {combo.description || "Complete engagement package with Views, Likes, Comments and more..."}
                        </p>
                        
                        {/* Engagement Badges */}
                        <div className="flex items-center gap-1.5 mt-3">
                          {combo.combo_service_items?.slice(0, 5).map((item) => (
                            <div
                              key={item.id}
                              className={cn(
                                "h-6 w-6 rounded-full flex items-center justify-center text-white text-xs shadow-sm",
                                ENGAGEMENT_BADGES[item.engagement_type] || "bg-gray-500"
                              )}
                              title={item.engagement_type}
                            >
                              {item.engagement_type === "views" && "👁"}
                              {item.engagement_type === "likes" && "❤️"}
                              {item.engagement_type === "comments" && "💬"}
                              {item.engagement_type === "saves" && "📥"}
                              {item.engagement_type === "shares" && "🔄"}
                            </div>
                          ))}
                          {(combo.combo_service_items?.length || 0) > 5 && (
                            <span className="text-xs text-muted-foreground font-medium">
                              +{(combo.combo_service_items?.length || 0) - 5}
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
          <Card className="py-16 border-dashed border-2">
            <CardContent className="text-center">
              <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
                <Package className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground font-medium">No combo packs for {PLATFORMS[selectedPlatform].name}</p>
              <p className="text-xs text-muted-foreground mt-1">Check back later or try another platform</p>
            </CardContent>
          </Card>
        )}

        {/* Selected Combo Configuration */}
        {selectedCombo && (
          <div className="space-y-5">
            {/* Order Success Card */}
            {orderResult && (
              <Card className="border-2 border-green-500/50 bg-gradient-to-br from-green-500/10 via-emerald-500/5 to-teal-500/5 overflow-hidden">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-green-500/25">
                      <CheckCircle2 className="h-6 w-6 text-white" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-lg text-green-600 dark:text-green-400">
                        Order #{orderResult.combo_order_number} Placed! ✨
                      </p>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {orderResult.orders_count} orders sent to provider
                      </p>
                      
                      {/* Order Details */}
                      <div className="mt-4 grid gap-2 sm:grid-cols-2">
                        {orderResult.items.map((item, idx) => {
                          const config = getEngagementConfig(item.engagement_type);
                          return (
                            <div 
                              key={idx}
                              className="flex items-center justify-between bg-background/80 backdrop-blur rounded-xl px-3 py-2 border"
                            >
                              <div className="flex items-center gap-2">
                                <span className={cn("text-sm", config.textColor)}>
                                  {ENGAGEMENT_ICONS[item.engagement_type] || config.icon}
                                </span>
                                <span className="text-sm font-medium capitalize">
                                  {item.engagement_type}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">
                                  {item.quantity.toLocaleString()}
                                </span>
                                <Badge variant="secondary" className="text-xs">
                                  ${item.price.toFixed(4)}
                                </Badge>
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
                <CardContent className="py-4 px-5 flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                  <p className="text-sm text-destructive font-medium">{orderError}</p>
                </CardContent>
              </Card>
            )}

            {/* Link Input Card */}
            <Card className="border-2 overflow-hidden">
              <CardContent className="p-5 space-y-5">
                {/* Link Input */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-sm font-semibold">
                    <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center">
                      <LinkIcon className="h-3.5 w-3.5 text-primary" />
                    </div>
                    Video/Post Link
                  </Label>
                  <Input
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder={`Paste ${PLATFORMS[selectedPlatform].name} link here...`}
                    className="h-12 text-base bg-muted/50 border-2 focus:border-primary"
                  />
                </div>

                {/* Base Quantity */}
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Base Views Quantity</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {[1000, 5000, 10000, 50000].map((qty) => (
                      <Button
                        key={qty}
                        variant={baseQuantity === qty ? "default" : "outline"}
                        size="lg"
                        className={cn(
                          "h-11 text-sm font-semibold rounded-xl transition-all",
                          baseQuantity === qty && "shadow-lg"
                        )}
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
                    className="h-11 text-base bg-muted/50 border-2"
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
                      className="text-xs h-8 rounded-lg"
                      onClick={() => applyUserTemplate(template)}
                    >
                      {template.name}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Service Cards Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h2 className="text-lg font-bold">📊 Order Breakdown</h2>
                  <Badge className="bg-primary/10 text-primary border-0 font-semibold">
                    {selectedCombo.combo_service_items?.length || 0} Services
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs h-8 gap-1.5"
                  onClick={() => setSaveDialogOpen(true)}
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Template
                </Button>
              </div>

              {/* Responsive Grid */}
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

        {/* Sticky Bottom Action Bar */}
        {selectedCombo && (
          <div className="fixed bottom-16 md:bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur-xl border-t-2 border-border z-40 md:relative md:bg-transparent md:border-0 md:p-0 md:mt-6">
            <div className="max-w-screen-xl mx-auto">
              <Card className="border-2 bg-gradient-to-r from-primary/5 via-purple-500/5 to-pink-500/5 shadow-xl">
                <CardContent className="p-4 md:p-5">
                  {/* Summary Row */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4 md:gap-6">
                      <div className="text-center">
                        <p className="text-2xl font-bold">{ordersCount}</p>
                        <p className="text-xs text-muted-foreground">Orders</p>
                      </div>
                      <div className="h-8 w-px bg-border" />
                      <div className="text-center">
                        <p className="text-2xl font-bold">{totalQuantity.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">Total Qty</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                        ${totalPrice.toFixed(4)}
                      </p>
                      {wallet && wallet.balance < totalPrice && (
                        <p className="text-xs text-destructive font-medium">Insufficient balance</p>
                      )}
                    </div>
                  </div>

                  {/* Order Button */}
                  <Button
                    size="lg"
                    onClick={handlePlaceOrder}
                    disabled={!canPlaceOrder || createOrder.isPending}
                    className={cn(
                      "w-full h-14 text-lg font-bold rounded-xl",
                      "bg-gradient-to-r from-primary via-purple-500 to-pink-500",
                      "shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30",
                      "hover:brightness-110 transition-all duration-300",
                      "disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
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
              <DialogTitle className="flex items-center gap-2">
                <Save className="h-5 w-5 text-primary" />
                Save as Template
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Template Name</Label>
                <Input
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="My Viral Settings"
                  className="h-12"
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
                className="bg-gradient-to-r from-primary to-purple-500"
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
