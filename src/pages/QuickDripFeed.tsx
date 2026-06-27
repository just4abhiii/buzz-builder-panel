import { useState, useMemo, useEffect } from "react";
import { Link2, Zap, Clock, DollarSign, ArrowRight, Sparkles, TrendingUp, Timer, Rocket, Target, Settings2, User, Plus, ChevronDown } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useServices } from "@/hooks/useServices";
import { useDripPresets, detectServiceType, DripPreset } from "@/hooks/useDripPresets";
import { useUserSpeedTemplates, useCreateUserSpeedTemplate } from "@/hooks/useUserSpeedTemplates";
import { useCreateOrder } from "@/hooks/useOrders";
import { useWallet } from "@/hooks/useWallet";
import { useSelectedCurrency } from "@/hooks/useProfile";
import CreateSpeedTemplateDialog from "@/components/settings/CreateSpeedTemplateDialog";
import OrderSuccessCard, { OrderSuccessData } from "@/components/orders/OrderSuccessCard";
import OrderErrorCard, { OrderErrorData } from "@/components/orders/OrderErrorCard";
import { cn } from "@/lib/utils";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  zap: Zap,
  rocket: Rocket,
  trending: TrendingUp,
  timer: Timer,
  sparkles: Sparkles,
  clock: Clock,
};

const colorMap: Record<string, { bg: string; border: string; text: string; iconBg: string }> = {
  warning: { bg: "bg-warning/10", border: "border-warning/30", text: "text-warning", iconBg: "bg-warning/20" },
  success: { bg: "bg-success/10", border: "border-success/30", text: "text-success", iconBg: "bg-success/20" },
  primary: { bg: "bg-primary/10", border: "border-primary/30", text: "text-primary", iconBg: "bg-primary/20" },
  accent: { bg: "bg-accent/10", border: "border-accent/30", text: "text-accent", iconBg: "bg-accent/20" },
};

// Default quick presets matching reference design
const defaultPresets = [
  { id: "fast", name: "Fast", qtyPerInterval: 200, interval: 30, unit: "minutes" as const, icon: "zap", color: "warning" },
  { id: "natural", name: "Natural", qtyPerInterval: 100, interval: 1, unit: "hours" as const, icon: "trending", color: "success" },
  { id: "safe", name: "Safe", qtyPerInterval: 50, interval: 2, unit: "hours" as const, icon: "timer", color: "primary" },
];

const QuickDripFeed = () => {
  const [link, setLink] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("");
  const [dripEnabled, setDripEnabled] = useState(true);
  const [selectedPresetId, setSelectedPresetId] = useState<string>("");
  const [createTemplateOpen, setCreateTemplateOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<OrderSuccessData | null>(null);
  const [orderError, setOrderError] = useState<OrderErrorData | null>(null);
  // Custom settings
  const [customQtyPerInterval, setCustomQtyPerInterval] = useState<string>("100");
  const [customInterval, setCustomInterval] = useState<string>("30");
  const [customIntervalUnit, setCustomIntervalUnit] = useState<"minutes" | "hours" | "days">("minutes");

  const { data: services = [], isLoading: servicesLoading, error: servicesError } = useServices();
  const { data: wallet } = useWallet();
  const { formatCurrency } = useSelectedCurrency();
  const createOrder = useCreateOrder();
  const createSpeedTemplate = useCreateUserSpeedTemplate();
  
  // Filter drip-enabled services
  const dripServices = useMemo(() => 
    services.filter(s => s.drip_feed_enabled && s.is_active),
    [services]
  );

  // Auto-select first drip service when available
  useEffect(() => {
    if (dripServices.length > 0 && !selectedServiceId) {
      setSelectedServiceId(dripServices[0].id);
    }
  }, [dripServices, selectedServiceId]);

  const selectedService = useMemo(() => 
    services.find(s => s.id === selectedServiceId),
    [services, selectedServiceId]
  );

  const serviceType = useMemo(() => {
    if (!selectedService) return "views";
    return detectServiceType(selectedService.name, selectedService.category);
  }, [selectedService]);

  const { data: systemPresets = [] } = useDripPresets(serviceType);
  const { data: userTemplates = [] } = useUserSpeedTemplates(selectedServiceId || undefined);

  // Merge user templates with system presets
  const allUserPresets = useMemo(() => {
    return userTemplates.filter(t => !t.service_id || t.service_id === selectedServiceId).map(t => ({
      id: t.id,
      name: t.name,
      qtyPerInterval: t.quantity_per_interval || 100,
      interval: t.interval_value,
      unit: t.interval_unit as "minutes" | "hours" | "days",
      icon: t.icon || "zap",
      color: t.color || "accent",
      isUser: true,
    }));
  }, [userTemplates, selectedServiceId]);

  // When preset is selected, update custom settings
  const handlePresetSelect = (presetId: string) => {
    setSelectedPresetId(presetId);
    
    // Check default presets first
    const defaultP = defaultPresets.find(p => p.id === presetId);
    if (defaultP) {
      setCustomQtyPerInterval(defaultP.qtyPerInterval.toString());
      setCustomInterval(defaultP.interval.toString());
      setCustomIntervalUnit(defaultP.unit);
      return;
    }
    
    // Check system presets
    const systemP = systemPresets.find(p => p.id === presetId);
    if (systemP) {
      setCustomQtyPerInterval(systemP.quantity.toString());
      setCustomInterval(systemP.interval_value.toString());
      setCustomIntervalUnit(systemP.interval_unit as "minutes" | "hours" | "days");
      return;
    }
    
    // Check user templates
    const userP = allUserPresets.find(p => p.id === presetId);
    if (userP) {
      setCustomQtyPerInterval(userP.qtyPerInterval.toString());
      setCustomInterval(userP.interval.toString());
      setCustomIntervalUnit(userP.unit);
    }
  };

  const parsedQty = parseInt(quantity) || 0;
  const parsedQtyPerInterval = parseInt(customQtyPerInterval) || 0;
  const parsedInterval = parseInt(customInterval) || 0;

  // Calculate delivery info
  const deliveryInfo = useMemo(() => {
    if (!dripEnabled || parsedQty <= 0 || parsedQtyPerInterval <= 0 || parsedInterval <= 0) return null;
    
    const runs = Math.floor(parsedQty / parsedQtyPerInterval);
    if (runs < 1) return null;
    
    const effectiveTotal = runs * parsedQtyPerInterval;
    const dropped = parsedQty - effectiveTotal;
    
    // Convert interval to minutes
    let intervalMins = parsedInterval;
    if (customIntervalUnit === "hours") intervalMins = parsedInterval * 60;
    if (customIntervalUnit === "days") intervalMins = parsedInterval * 1440;
    
    const totalMins = (runs - 1) * intervalMins;
    
    let timeString = "";
    if (totalMins < 60) timeString = `${totalMins}m`;
    else if (totalMins < 1440) {
      const h = Math.floor(totalMins / 60);
      const m = totalMins % 60;
      timeString = m > 0 ? `${h}h ${m}m` : `${h}h`;
    } else {
      const d = Math.floor(totalMins / 1440);
      const h = Math.floor((totalMins % 1440) / 60);
      timeString = h > 0 ? `${d}d ${h}h` : `${d}d`;
    }
    
    return { runs, perRun: parsedQtyPerInterval, effectiveTotal, dropped, time: timeString };
  }, [dripEnabled, parsedQty, parsedQtyPerInterval, parsedInterval, customIntervalUnit]);

  const pricePerK = selectedService ? Number(selectedService.price) : 0;
  const actualQty = deliveryInfo ? deliveryInfo.effectiveTotal : parsedQty;
  const totalPrice = (actualQty / 1000) * pricePerK;
  const hasFunds = (wallet?.balance || 0) >= totalPrice;

  const quantityError = useMemo(() => {
    if (!selectedService || !parsedQty) return null;
    if (parsedQty < selectedService.min_quantity) return `Min: ${selectedService.min_quantity.toLocaleString()}`;
    if (parsedQty > selectedService.max_quantity) return `Max: ${selectedService.max_quantity.toLocaleString()}`;
    return null;
  }, [selectedService, parsedQty]);

  // Provider rejects each drip run if per-run qty < service min_quantity.
  const perRunError = useMemo(() => {
    if (!selectedService || !dripEnabled || parsedQtyPerInterval <= 0) return null;
    if (parsedQtyPerInterval < selectedService.min_quantity) {
      return `Per-run quantity must be at least ${selectedService.min_quantity.toLocaleString()} (service minimum). Increase "quantity per interval".`;
    }
    return null;
  }, [selectedService, dripEnabled, parsedQtyPerInterval]);

  const canOrder = link.trim() && selectedServiceId && parsedQty > 0 && hasFunds && !quantityError && !perRunError &&
    (!dripEnabled || (deliveryInfo && deliveryInfo.runs >= 1));


  const handlePlaceOrder = async () => {
    if (!canOrder || !selectedService) return;

    // Clear previous states
    setOrderSuccess(null);
    setOrderError(null);

    // 🚀 OPTIMISTIC UI: Show success INSTANTLY before backend call
    const tempOrderNumber = Math.floor(Date.now() % 1000000);
    const optimisticSuccessData: OrderSuccessData = {
      orderId: `temp-${tempOrderNumber}`,
      orderNumber: tempOrderNumber,
      serviceName: selectedService.name,
      link: link.trim(),
      quantity: actualQty,
      charge: totalPrice,
      balanceAfter: (wallet?.balance || 0) - totalPrice,
    };
    
    // Show success card IMMEDIATELY (0ms delay)
    setOrderSuccess(optimisticSuccessData);
    
    // Save values before clearing
    const savedLink = link.trim();
    const savedServiceName = selectedService.name;
    const savedActualQty = actualQty;
    const savedTotalPrice = totalPrice;
    const savedDripEnabled = dripEnabled;
    const savedDeliveryInfo = deliveryInfo;
    const savedParsedInterval = parsedInterval;
    const savedCustomIntervalUnit = customIntervalUnit;
    const savedParsedQtyPerInterval = parsedQtyPerInterval;
    
    // Clear form instantly for next order
    setLink("");
    setQuantity("");

    // Fire-and-forget: Process in background
    createOrder.mutateAsync({
      service_id: selectedServiceId,
      link: savedLink,
      quantity: savedActualQty,
      price: savedTotalPrice,
      is_drip_feed: savedDripEnabled,
      drip_runs: savedDripEnabled && savedDeliveryInfo ? savedDeliveryInfo.runs : undefined,
      drip_interval: savedDripEnabled ? savedParsedInterval : undefined,
      drip_interval_unit: savedDripEnabled ? savedCustomIntervalUnit : undefined,
      drip_quantity_per_run: savedDripEnabled ? savedParsedQtyPerInterval : undefined,
    }).then((result) => {
      // Update with real order number when available
      setOrderSuccess({
        ...optimisticSuccessData,
        orderId: result.id,
        orderNumber: result.order_number,
      });
    }).catch((error: unknown) => {
      // Rollback: Hide success, show error
      setOrderSuccess(null);
      
      const errorMessage = error instanceof Error ? error.message : "Order failed";
      
      let errorType: OrderErrorData["type"] = "unknown";
      if (errorMessage.toLowerCase().includes("duplicate") || errorMessage.toLowerCase().includes("already have")) {
        errorType = "duplicate";
      } else if (errorMessage.toLowerCase().includes("declined") || errorMessage.toLowerCase().includes("rejected")) {
        errorType = "declined";
      } else if (errorMessage.toLowerCase().includes("insufficient") || errorMessage.toLowerCase().includes("balance")) {
        errorType = "insufficient_funds";
      } else if (errorMessage.toLowerCase().includes("provider")) {
        errorType = "provider_error";
      }
      
      setOrderError({
        type: errorType,
        message: errorMessage,
        serviceName: savedServiceName,
        link: savedLink,
      });
    });
  };

  // dripServices is now computed at line 71 via useMemo

  const getIntervalLabel = (unit: string) => {
    if (unit === "minutes") return "m";
    if (unit === "hours") return "h";
    return "d";
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-4 pb-6">
        {/* Order Success Card - Inline */}
        {orderSuccess && (
          <div className="mb-2">
            <OrderSuccessCard
              data={orderSuccess}
              onDismiss={() => setOrderSuccess(null)}
              formatCurrency={formatCurrency}
            />
          </div>
        )}

        {/* Order Error Card - Inline */}
        {orderError && (
          <div className="mb-2">
            <OrderErrorCard
              data={orderError}
              onDismiss={() => setOrderError(null)}
              onRetry={() => {
                setOrderError(null);
                handlePlaceOrder();
              }}
            />
          </div>
        )}
        <div 
          className="relative overflow-hidden rounded-2xl p-5 sm:p-8 text-center bg-gradient-to-br from-primary/15 via-primary/10 to-purple/10 border border-primary/20"
        >
          <Sparkles className="absolute top-4 right-4 w-5 h-5 text-primary/50 animate-pulse" />
          <div className="relative z-10 space-y-2">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/20 border border-primary/30 text-primary">
              <Rocket className="w-4 h-4" />
              <span className="text-sm font-semibold">Quick Drip-Feed</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Natural Delivery 🚀</h1>
            <p className="text-muted-foreground text-sm">Gradual growth, maximum engagement</p>
          </div>
        </div>

        {/* Main Card - Soft styling */}
        <Card className="border-2 border-primary/20 shadow-xl overflow-hidden bg-card">
          <div className="h-1.5 w-full bg-gradient-to-r from-primary via-purple to-primary" />
          
          <CardContent className="p-4 sm:p-6 space-y-4">
            {/* Step 1: Service Select - First */}
            <div className="rounded-xl bg-card border-2 border-border p-4 space-y-2 hover:border-primary/50 transition-all">
              <Label className="text-sm font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary" />
                <span className="inline-flex items-center gap-1.5">
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4">1</Badge>
                  Select Service
                </span>
              </Label>
              <Select value={selectedServiceId} onValueChange={setSelectedServiceId}>
                <SelectTrigger className="h-11 border-2 focus:border-primary">
                  <SelectValue placeholder={servicesLoading ? "Loading..." : "Choose a service..."} />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {servicesLoading ? (
                    <SelectItem value="loading" disabled>Loading services...</SelectItem>
                  ) : servicesError ? (
                    <SelectItem value="error" disabled>Error loading services</SelectItem>
                  ) : dripServices.length === 0 ? (
                    <SelectItem value="none" disabled>
                      {services.length === 0 ? "No services available" : "No drip-feed enabled services"}
                    </SelectItem>
                  ) : (
                    dripServices.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        <div className="flex items-center justify-between gap-3 w-full">
                          <span className="truncate text-sm">{s.name}</span>
                          <span className="text-primary text-xs font-semibold shrink-0">
                            {formatCurrency(Number(s.price))}/1k
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Step 2: Link Input */}
            <div className="rounded-xl bg-card border-2 border-border p-4 space-y-2 hover:border-primary/50 transition-all">
              <Label className="text-sm font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-success" />
                <span className="inline-flex items-center gap-1.5">
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4">2</Badge>
                  Link
                </span>
              </Label>
              <Input
                placeholder="🔗 Paste your link here (Account must be public)"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                className="h-11 border-2 focus:border-primary transition-colors"
              />
            </div>

            {/* Step 3: Target Quantity */}
            <div className="rounded-xl bg-card border-2 border-border p-4 space-y-2 hover:border-primary/50 transition-all">
              <Label className="text-sm font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-warning" />
                <span className="inline-flex items-center gap-1.5">
                  <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4">3</Badge>
                  Target Quantity
                </span>
              </Label>
              <Input
                type="number"
                placeholder={selectedService 
                  ? `Min: ${selectedService.min_quantity.toLocaleString()} - Max: ${selectedService.max_quantity.toLocaleString()}`
                  : "Enter quantity"
                }
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="h-11 border-2 focus:border-primary transition-colors"
              />
              {quantityError && (
                <p className="text-xs text-destructive font-medium">{quantityError}</p>
              )}
            </div>

            {/* Drip-Feed Toggle Section */}
            <div className="rounded-xl bg-gradient-to-br from-card to-card/80 border-2 border-primary/20 overflow-hidden">
              {/* Header Toggle */}
              <div 
                className={cn(
                  "flex items-center justify-between p-4 cursor-pointer transition-all",
                  dripEnabled ? "bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10" : "hover:bg-muted/30"
                )}
                onClick={() => setDripEnabled(!dripEnabled)}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "p-2.5 rounded-xl transition-all",
                    dripEnabled ? "bg-gradient-to-br from-primary to-accent text-white shadow-md" : "bg-muted text-muted-foreground"
                  )}>
                    <Zap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">Drip-Feed</h3>
                    <p className="text-xs text-muted-foreground">
                      {dripEnabled ? "✨ Natural delivery" : "Enable for gradual delivery"}
                    </p>
                  </div>
                </div>
                <Switch 
                  checked={dripEnabled} 
                  onCheckedChange={setDripEnabled}
                  onClick={(e) => e.stopPropagation()}
                  className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-primary data-[state=checked]:to-accent"
                />
              </div>

              {/* Drip-Feed Content */}
              {dripEnabled && (
                <div className="px-4 pb-4 space-y-4 border-t border-primary/10 pt-4">
                  {/* Quick Presets */}
                  <div className="space-y-2">
                    <Label className="text-xs text-primary uppercase tracking-wider font-bold flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5" />
                      Quick Presets
                    </Label>
                    <div className="grid grid-cols-3 gap-2">
                      {defaultPresets.map((preset) => {
                        const colors = colorMap[preset.color] || colorMap.primary;
                        const Icon = iconMap[preset.icon] || Zap;
                        const isSelected = selectedPresetId === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handlePresetSelect(preset.id)}
                            className={cn(
                              "relative flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all min-h-[80px]",
                              colors.bg, colors.border,
                              isSelected && "ring-2 ring-offset-2 ring-primary shadow-lg scale-[1.02]",
                              "hover:shadow-md active:scale-[0.98]"
                            )}
                          >
                            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-1", colors.iconBg)}>
                              <Icon className={cn("w-4 h-4", colors.text)} />
                            </div>
                            <span className={cn("font-semibold text-xs", colors.text)}>{preset.name}</span>
                            <span className={cn("text-[10px] opacity-70", colors.text)}>
                              {preset.qtyPerInterval}/{preset.interval}{getIntervalLabel(preset.unit)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* User Templates */}
                  {allUserPresets.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs text-muted-foreground uppercase tracking-wider font-bold flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5" />
                          My Templates
                        </Label>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {allUserPresets.map((preset) => {
                          const colors = colorMap[preset.color] || colorMap.accent;
                          const Icon = iconMap[preset.icon] || Zap;
                          const isSelected = selectedPresetId === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => handlePresetSelect(preset.id)}
                              className={cn(
                                "relative flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all min-h-[80px]",
                                colors.bg, colors.border,
                                isSelected && "ring-2 ring-offset-2 ring-primary shadow-lg scale-[1.02]",
                                "hover:shadow-md active:scale-[0.98]"
                              )}
                            >
                              <Badge variant="secondary" className="absolute -top-1.5 -left-1.5 text-[8px] px-1 py-0 bg-accent/20">
                                <User className="w-2.5 h-2.5" />
                              </Badge>
                              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-1", colors.iconBg)}>
                                <Icon className={cn("w-4 h-4", colors.text)} />
                              </div>
                              <span className={cn("font-semibold text-xs truncate max-w-full", colors.text)}>{preset.name}</span>
                              <span className={cn("text-[10px] opacity-70", colors.text)}>
                                {preset.qtyPerInterval}/{preset.interval}{getIntervalLabel(preset.unit)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Create New Template Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-2 border-dashed"
                    onClick={() => setCreateTemplateOpen(true)}
                  >
                    <Plus className="w-4 h-4" />
                    Create New Template
                  </Button>

                  {/* Custom Settings */}
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wider font-bold flex items-center gap-1.5">
                      <Settings2 className="w-3.5 h-3.5" />
                      Custom Settings
                    </Label>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <Label className="text-[10px] text-muted-foreground">Qty/Interval</Label>
                          {selectedService && (
                            <span className="text-[10px] font-medium text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                              Min per run: {selectedService.min_quantity.toLocaleString()}
                            </span>
                          )}
                        </div>
                        <Input
                          type="number"
                          placeholder={selectedService ? selectedService.min_quantity.toString() : "100"}
                          value={customQtyPerInterval}
                          onChange={(e) => {
                            setCustomQtyPerInterval(e.target.value);
                            setSelectedPresetId(""); // Clear preset when custom
                          }}
                          className="h-10 border-2"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] text-muted-foreground">Interval</Label>
                        <div className="flex gap-1.5">
                          <Input
                            type="number"
                            placeholder="30"
                            value={customInterval}
                            onChange={(e) => {
                              setCustomInterval(e.target.value);
                              setSelectedPresetId("");
                            }}
                            className="h-10 border-2 flex-1"
                          />
                          <Select 
                            value={customIntervalUnit} 
                            onValueChange={(v) => {
                              setCustomIntervalUnit(v as "minutes" | "hours" | "days");
                              setSelectedPresetId("");
                            }}
                          >
                            <SelectTrigger className="h-10 w-20 border-2 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="minutes">Min</SelectItem>
                              <SelectItem value="hours">Hr</SelectItem>
                              <SelectItem value="days">Day</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                    {perRunError && (
                      <p className="text-xs text-destructive font-medium mt-2 px-1">
                        ⚠ {perRunError}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary */}
            {parsedQty > 0 && selectedServiceId && (
              <div className="rounded-xl bg-gradient-to-br from-primary/5 via-accent/5 to-success/5 border-2 border-primary/20 p-4 space-y-3">
                {/* Delivery Info */}
                {dripEnabled && deliveryInfo && (
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-background/80 rounded-lg p-2 border">
                      <p className="text-[10px] text-muted-foreground uppercase">Per Run</p>
                      <p className="text-sm font-bold text-foreground">{deliveryInfo.perRun.toLocaleString()}</p>
                    </div>
                    <div className="bg-background/80 rounded-lg p-2 border">
                      <p className="text-[10px] text-muted-foreground uppercase">Runs</p>
                      <p className="text-sm font-bold text-foreground">{deliveryInfo.runs}</p>
                    </div>
                    <div className="bg-background/80 rounded-lg p-2 border">
                      <p className="text-[10px] text-muted-foreground uppercase">Time</p>
                      <p className="text-sm font-bold text-foreground">{deliveryInfo.time}</p>
                    </div>
                  </div>
                )}

                {/* Effective Total */}
                {dripEnabled && deliveryInfo && (
                  <div className="flex items-center justify-between bg-accent/20 rounded-lg px-3 py-2">
                    <span className="text-xs font-medium text-accent">Effective Total:</span>
                    <span className="text-sm font-bold text-accent">{deliveryInfo.effectiveTotal.toLocaleString()}</span>
                  </div>
                )}

                {deliveryInfo && deliveryInfo.dropped > 0 && (
                  <p className="text-[10px] text-muted-foreground text-center">
                    ({deliveryInfo.dropped.toLocaleString()} dropped due to rounding)
                  </p>
                )}

                <div className="h-px bg-border" />

                {/* Price & Balance */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    <span className="font-medium">Total</span>
                  </div>
                  <span className="text-2xl font-bold gradient-text">{formatCurrency(totalPrice)}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Your Balance</span>
                  <span className={cn("font-bold", hasFunds ? "text-success" : "text-destructive")}>
                    {formatCurrency(wallet?.balance || 0)}
                  </span>
                </div>
              </div>
            )}

            {/* Order Button - Always visible with vibrant gradient */}
            <div className="sticky bottom-16 lg:bottom-0 z-40 pt-4 pb-2 bg-card -mx-4 sm:-mx-6 px-4 sm:px-6 -mb-4 sm:-mb-6 mt-4 border-t border-border">
              <Button
                size="lg"
                className={cn(
                  "w-full h-14 text-lg font-bold relative overflow-hidden group transition-all duration-300",
                  "bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-500 text-white shadow-xl shadow-purple-500/30",
                  canOrder 
                    ? "hover:shadow-purple-500/50 hover:scale-[1.02]" 
                    : "opacity-70"
                )}
                disabled={!canOrder}
                onPointerDown={(e) => {
                  // Prevent accidental taps landing on the fixed bottom-nav during fast state updates.
                  try {
                    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  } catch {
                    // ignore
                  }
                }}
                onClick={handlePlaceOrder}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                <span className="flex items-center gap-2 relative z-10">
                  <Rocket className="w-5 h-5" />
                  <span className="font-semibold">Place Order</span>
                  <span className="mx-1 opacity-60">•</span>
                  <span className="font-extrabold text-xl">{formatCurrency(totalPrice)}</span>
                </span>
              </Button>
              
              {!hasFunds && totalPrice > 0 && (
                <p className="text-center text-sm text-destructive font-medium mt-2">
                  ⚠️ Insufficient balance - Add funds first
                </p>
              )}
            </div>

          </CardContent>
        </Card>

        {/* Create Template Dialog */}
        <CreateSpeedTemplateDialog
          open={createTemplateOpen}
          onOpenChange={setCreateTemplateOpen}
          onSubmit={(data) => {
            createSpeedTemplate.mutate(data, {
              onSuccess: () => setCreateTemplateOpen(false)
            });
          }}
          isLoading={createSpeedTemplate.isPending}
        />
      </div>
    </DashboardLayout>
  );
};

export default QuickDripFeed;
