import { useState, useMemo } from "react";
import { Link2, Zap, Clock, DollarSign, ArrowRight, Sparkles, TrendingUp, Timer, Rocket, Target, CheckCircle2, User, Save, Plus } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { PresetCard } from "@/components/orders/PresetCard";
import SaveTemplateDialog from "@/components/orders/SaveTemplateDialog";
import CreateSpeedTemplateDialog from "@/components/settings/CreateSpeedTemplateDialog";
import { motion } from "framer-motion";

const QuickDripFeed = () => {
  const [link, setLink] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [selectedPresetId, setSelectedPresetId] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1000);
  const [saveTemplateOpen, setSaveTemplateOpen] = useState(false);
  const [createTemplateOpen, setCreateTemplateOpen] = useState(false);
  
  // Custom speed settings
  const [customQuantityPerInterval, setCustomQuantityPerInterval] = useState<string>("100");
  const [customIntervalValue, setCustomIntervalValue] = useState<string>("30");
  const [customIntervalUnit, setCustomIntervalUnit] = useState<"minutes" | "hours" | "days">("minutes");

  const { data: services = [], isLoading: servicesLoading } = useServices();
  const { data: wallet } = useWallet();
  const { formatCurrency } = useSelectedCurrency();
  const createOrder = useCreateOrder();
  const createSpeedTemplate = useCreateUserSpeedTemplate();
  // Get the selected service
  const selectedService = useMemo(() => 
    services.find(s => s.id === selectedServiceId),
    [services, selectedServiceId]
  );

  // Detect service type and filter presets
  const serviceType = useMemo(() => {
    if (!selectedService) return "views";
    return detectServiceType(selectedService.name, selectedService.category);
  }, [selectedService]);

  const { data: systemPresets = [], isLoading: presetsLoading } = useDripPresets(serviceType);
  
  // Fetch user templates - filtered by selected service
  const { data: userTemplates = [] } = useUserSpeedTemplates(selectedServiceId || undefined);

  // Convert user templates to DripPreset format and merge with system presets
  const allPresets: (DripPreset & { isUserTemplate?: boolean })[] = useMemo(() => {
    // Filter user templates that match this service or are global (no service_id)
    const filteredUserTemplates = userTemplates.filter(t => 
      !t.service_id || t.service_id === selectedServiceId
    );
    
    const userPresetsConverted = filteredUserTemplates.map(t => ({
      id: t.id,
      user_id: t.user_id,
      name: t.name,
      service_type: serviceType,
      quantity: t.quantity_per_interval || 100, // Use quantity_per_interval
      interval_value: t.interval_value,
      interval_unit: t.interval_unit,
      icon: t.icon || 'zap',
      color: t.color || 'blue',
      sort_order: (t.sort_order || 0) + 1000, // Put user templates after system presets
      is_active: true,
      created_at: t.created_at || '',
      isUserTemplate: true,
    }));
    
    return [...systemPresets, ...userPresetsConverted];
  }, [systemPresets, userTemplates, serviceType, selectedServiceId]);

  // Get selected preset from merged list
  const selectedPreset = useMemo(() =>
    allPresets.find(p => p.id === selectedPresetId),
    [allPresets, selectedPresetId]
  );

  // When preset is selected, update custom settings
  const handlePresetSelect = (presetId: string) => {
    setSelectedPresetId(presetId);
    const preset = allPresets.find(p => p.id === presetId);
    if (preset) {
      setCustomQuantityPerInterval(preset.quantity.toString());
      setCustomIntervalValue(preset.interval_value.toString());
      setCustomIntervalUnit(preset.interval_unit as "minutes" | "hours" | "days");
    }
  };

  // Use custom values for delivery calculation
  const activeQuantityPerInterval = parseInt(customQuantityPerInterval) || 100;
  const activeIntervalValue = parseInt(customIntervalValue) || 30;
  const activeIntervalUnit = customIntervalUnit;

  // Calculate price and delivery time
  const pricePerUnit = selectedService ? Number(selectedService.price) / 1000 : 0;
  const totalPrice = quantity * pricePerUnit;
  
  // Calculate how many "runs" needed and total delivery time using custom values
  const deliveryInfo = useMemo(() => {
    if (!selectedPresetId || quantity <= 0 || activeQuantityPerInterval <= 0) return null;
    
    const perRunQuantity = activeQuantityPerInterval;
    const runs = Math.ceil(quantity / perRunQuantity);
    const actualTotalQuantity = runs * perRunQuantity;
    
    // Convert interval to minutes for calculation
    let intervalInMinutes = activeIntervalValue;
    if (activeIntervalUnit === 'hours') intervalInMinutes = activeIntervalValue * 60;
    if (activeIntervalUnit === 'days') intervalInMinutes = activeIntervalValue * 1440;
    
    const totalMinutes = runs * intervalInMinutes;
    
    let timeString = "";
    if (totalMinutes < 60) {
      timeString = `${totalMinutes} min`;
    } else if (totalMinutes < 1440) {
      const hours = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      timeString = mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    } else {
      const days = Math.floor(totalMinutes / 1440);
      const hours = Math.floor((totalMinutes % 1440) / 60);
      timeString = hours > 0 ? `${days}d ${hours}h` : `${days}d`;
    }
    
    return { 
      runs, 
      time: timeString, 
      perRunQuantity,
      actualTotalQuantity 
    };
  }, [selectedPresetId, quantity, activeQuantityPerInterval, activeIntervalValue, activeIntervalUnit]);

  // Check if can order
  const canOrder = link.trim() && selectedServiceId && selectedPresetId && quantity > 0 && totalPrice <= (wallet?.balance || 0);

  // Validate quantity
  const quantityError = useMemo(() => {
    if (!selectedService) return null;
    if (quantity < selectedService.min_quantity) {
      return `Minimum: ${selectedService.min_quantity}`;
    }
    if (quantity > selectedService.max_quantity) {
      return `Maximum: ${selectedService.max_quantity}`;
    }
    return null;
  }, [selectedService, quantity]);

  const handlePlaceOrder = async () => {
    if (!canOrder || !selectedService || !deliveryInfo) return;

    try {
      await createOrder.mutateAsync({
        service_id: selectedServiceId,
        link: link.trim(),
        quantity: deliveryInfo.perRunQuantity,
        price: totalPrice,
        is_drip_feed: true,
        drip_runs: deliveryInfo.runs,
        drip_interval: activeIntervalValue,
        drip_interval_unit: activeIntervalUnit,
      });
      
      setLink("");
      setQuantity(1000);
    } catch (error) {
      // Error handled in mutation
    }
  };

  // Filter drip-feed enabled services
  const dripFeedServices = services.filter(s => s.drip_feed_enabled && s.is_active);

  // Step indicator
  const currentStep = !link.trim() ? 1 : !selectedServiceId ? 2 : !selectedPresetId ? 3 : 4;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-5 sm:space-y-8 pb-4">
        {/* Premium Hero Header - Compact on mobile */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-xl sm:rounded-2xl p-4 sm:p-8"
          style={{
            background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--accent)) 50%, hsl(270 70% 55%) 100%)',
          }}
        >
          {/* Floating decorations - reduced on mobile */}
          <div className="hidden sm:block absolute top-4 right-8 w-20 h-20 rounded-full bg-white/10 blur-xl animate-float" />
          <div className="hidden sm:block absolute bottom-4 left-12 w-16 h-16 rounded-full bg-white/10 blur-lg animate-float" style={{ animationDelay: '-2s' }} />
          
          {/* Sparkle effects */}
          <Sparkles className="absolute top-3 right-3 sm:top-6 sm:right-6 w-5 h-5 sm:w-6 sm:h-6 text-white/40 animate-pulse" />
          
          <div className="relative z-10 text-center space-y-2 sm:space-y-3">
            <motion.div 
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/20 backdrop-blur-sm text-white border border-white/30"
            >
              <Rocket className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="text-xs sm:text-sm font-semibold">Quick Drip-Feed</span>
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </motion.div>
            
            <h1 className="text-xl sm:text-4xl font-display font-bold text-white text-shadow">
              Instant Drip Delivery
            </h1>
            <p className="text-white/80 text-xs sm:text-base max-w-md mx-auto">
              Natural growth, automated delivery, maximum engagement 🚀
            </p>
          </div>
        </motion.div>

        {/* Progress Steps - Compact on mobile */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex items-center justify-center gap-1 sm:gap-4"
        >
          {[
            { step: 1, label: "Link", icon: Link2 },
            { step: 2, label: "Service", icon: Target },
            { step: 3, label: "Speed", icon: Timer },
            { step: 4, label: "Order", icon: Rocket },
          ].map(({ step, label, icon: Icon }, idx) => (
            <div key={step} className="flex items-center">
              <motion.div 
                className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 rounded-full transition-all duration-300 ${
                  currentStep >= step 
                    ? 'bg-primary text-primary-foreground shadow-lg' 
                    : 'bg-muted text-muted-foreground'
                }`}
                whileHover={{ scale: 1.05 }}
              >
                {currentStep > step ? (
                  <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                ) : (
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                )}
                <span className="text-[10px] sm:text-sm font-medium hidden sm:inline">{label}</span>
              </motion.div>
              {idx < 3 && (
                <div className={`w-3 sm:w-12 h-0.5 mx-0.5 sm:mx-1 transition-colors ${
                  currentStep > step ? 'bg-primary' : 'bg-muted'
                }`} />
              )}
            </div>
          ))}
        </motion.div>

        {/* Main Order Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="overflow-hidden border-2 border-primary/20 shadow-xl">
            {/* Card gradient header */}
            <div className="h-1.5 w-full" style={{ background: 'var(--gradient-primary)' }} />
            
            <CardContent className="p-3 sm:p-6 space-y-4 sm:space-y-6">
              {/* Step 1: Link Input */}
              <motion.div 
                className={`space-y-2.5 sm:space-y-3 p-3 sm:p-4 rounded-xl transition-all duration-300 ${
                  currentStep === 1 ? 'bg-primary/5 ring-2 ring-primary/20' : ''
                }`}
                whileHover={{ scale: 1.01 }}
              >
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shrink-0">
                    <Link2 className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <Label className="text-sm sm:text-base font-semibold">Paste Your Link</Label>
                    <p className="text-[10px] sm:text-xs text-muted-foreground">Instagram, YouTube, TikTok & more</p>
                  </div>
                </div>
                <Input
                  placeholder="https://instagram.com/p/example..."
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  className="h-11 sm:h-12 text-sm sm:text-base border-2 focus:border-primary transition-colors touch-manipulation"
                />
              </motion.div>

              {/* Step 2: Service Select */}
              <motion.div 
                className={`space-y-2.5 sm:space-y-3 p-3 sm:p-4 rounded-xl transition-all duration-300 ${
                  currentStep === 2 ? 'bg-primary/5 ring-2 ring-primary/20' : ''
                }`}
                whileHover={{ scale: 1.01 }}
              >
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-accent to-primary flex items-center justify-center shadow-lg shrink-0">
                    <Target className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <Label className="text-sm sm:text-base font-semibold">Select Service</Label>
                    <p className="text-[10px] sm:text-xs text-muted-foreground">Views, Likes, Followers & more</p>
                  </div>
                </div>
                <Select 
                  value={selectedServiceId} 
                  onValueChange={(value) => {
                    setSelectedServiceId(value);
                    setSelectedPresetId("");
                  }}
                >
                  <SelectTrigger className="h-11 sm:h-12 border-2 focus:border-primary text-sm sm:text-base touch-manipulation">
                    <SelectValue placeholder="Choose a service..." />
                  </SelectTrigger>
                  <SelectContent className="max-h-[280px] sm:max-h-[300px]">
                    {servicesLoading ? (
                      <SelectItem value="loading" disabled>Loading...</SelectItem>
                    ) : dripFeedServices.length === 0 ? (
                      <SelectItem value="none" disabled>No drip-feed services available</SelectItem>
                    ) : (
                      dripFeedServices.map((service) => (
                        <SelectItem key={service.id} value={service.id}>
                          <div className="flex items-center justify-between gap-3 sm:gap-4 w-full">
                            <span className="truncate text-sm">{service.name}</span>
                            <span className="text-primary text-xs sm:text-sm font-semibold shrink-0">
                              ${Number(service.price).toFixed(2)}/1k
                            </span>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </motion.div>

              {/* Step 3: Presets Grid */}
              {selectedServiceId && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className={`space-y-2.5 sm:space-y-3 p-3 sm:p-4 rounded-xl transition-all duration-300 ${
                    currentStep === 3 ? 'bg-primary/5 ring-2 ring-primary/20' : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-warning to-destructive flex items-center justify-center shadow-lg shrink-0">
                      <Timer className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <Label className="text-sm sm:text-base font-semibold">Delivery Speed</Label>
                      <p className="text-[10px] sm:text-xs text-muted-foreground">How fast do you want delivery?</p>
                    </div>
                  </div>
                  
                  {presetsLoading ? (
                    <div className="text-center text-muted-foreground py-4 text-sm">Loading presets...</div>
                  ) : allPresets.length === 0 ? (
                    <div className="text-center text-muted-foreground py-4 text-sm">No presets available</div>
                  ) : (
                    <div className="space-y-3">
                      {/* System Presets */}
                      {systemPresets.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:flex md:flex-wrap gap-2 sm:gap-3">
                          {systemPresets.map((preset) => (
                            <PresetCard
                              key={preset.id}
                              preset={preset}
                              isSelected={selectedPresetId === preset.id}
                              onClick={() => handlePresetSelect(preset.id)}
                              pricePerUnit={pricePerUnit}
                            />
                          ))}
                        </div>
                      )}
                      
                      {/* User Templates Section */}
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-2">
                          <User className="w-3.5 h-3.5 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground font-medium">My Templates</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs gap-1 text-primary hover:text-primary"
                          onClick={() => setCreateTemplateOpen(true)}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Create New
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:flex md:flex-wrap gap-2 sm:gap-3">
                        {allPresets.filter(p => p.isUserTemplate).map((preset) => (
                          <div key={preset.id} className="relative">
                            <PresetCard
                              preset={preset}
                              isSelected={selectedPresetId === preset.id}
                              onClick={() => handlePresetSelect(preset.id)}
                              pricePerUnit={pricePerUnit}
                            />
                            <Badge 
                              variant="secondary" 
                              className="absolute -top-1.5 -right-1.5 text-[9px] px-1.5 py-0 bg-accent text-accent-foreground"
                            >
                              <User className="w-2.5 h-2.5" />
                            </Badge>
                          </div>
                        ))}
                        {userTemplates.length === 0 && (
                          <p className="text-xs text-muted-foreground col-span-full">No custom templates yet</p>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Custom Speed Settings */}
              {selectedPresetId && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-2.5 sm:space-y-3 p-3 sm:p-4 rounded-xl bg-gradient-to-br from-accent/10 to-primary/10 border border-primary/20"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shrink-0">
                      <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <Label className="text-sm sm:text-base font-semibold">Custom Speed</Label>
                      <p className="text-[10px] sm:text-xs text-muted-foreground">Adjust quantity & time as needed</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {/* Quantity per interval */}
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Quantity / Interval</Label>
                      <Input
                        type="number"
                        min={1}
                        value={customQuantityPerInterval}
                        onChange={(e) => setCustomQuantityPerInterval(e.target.value)}
                        className="h-10 text-sm border-2 touch-manipulation"
                        placeholder="100"
                      />
                    </div>
                    
                    {/* Interval */}
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">Every</Label>
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          min={1}
                          value={customIntervalValue}
                          onChange={(e) => setCustomIntervalValue(e.target.value)}
                          className="h-10 text-sm border-2 flex-1 touch-manipulation"
                          placeholder="30"
                        />
                        <Select value={customIntervalUnit} onValueChange={(v) => setCustomIntervalUnit(v as "minutes" | "hours" | "days")}>
                          <SelectTrigger className="h-10 w-24 border-2 text-sm touch-manipulation">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="minutes">Min</SelectItem>
                            <SelectItem value="hours">Hours</SelectItem>
                            <SelectItem value="days">Days</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 4: Quantity Input */}
              {selectedPresetId && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-2.5 sm:space-y-3 p-3 sm:p-4 rounded-xl bg-gradient-to-br from-muted/50 to-muted"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-success to-accent flex items-center justify-center shadow-lg shrink-0">
                      <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <Label className="text-sm sm:text-base font-semibold">Total Quantity</Label>
                      <p className="text-[10px] sm:text-xs text-muted-foreground">
                        Min: {selectedService?.min_quantity} | Max: {selectedService?.max_quantity}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      type="number"
                      min={selectedService?.min_quantity || 100}
                      max={selectedService?.max_quantity || 100000}
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="h-11 sm:h-12 text-sm sm:text-base border-2 flex-1 touch-manipulation"
                    />
                    {deliveryInfo && deliveryInfo.actualTotalQuantity !== quantity && (
                      <Button
                        type="button"
                        variant="outline"
                        className="h-11 sm:h-12 px-4 whitespace-nowrap border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground touch-manipulation"
                        onClick={() => setQuantity(deliveryInfo.actualTotalQuantity)}
                      >
                        Auto: {deliveryInfo.actualTotalQuantity}
                      </Button>
                    )}
                  </div>
                  {quantityError && (
                    <p className="text-xs sm:text-sm text-destructive font-medium">{quantityError}</p>
                  )}
                </motion.div>
              )}

              {/* Order Summary */}
              {selectedPresetId && quantity > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl overflow-hidden border-2 border-primary/30"
                  style={{
                    background: 'linear-gradient(135deg, hsl(var(--primary) / 0.05) 0%, hsl(var(--accent) / 0.05) 100%)',
                  }}
                >
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-5 h-5 text-primary" />
                        <span className="font-medium">Total Price</span>
                      </div>
                      <span className="text-2xl font-bold gradient-text">
                        {formatCurrency(totalPrice)}
                      </span>
                    </div>
                    
                    {deliveryInfo && (
                      <>
                        <div className="h-px bg-border" />
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Zap className="w-4 h-4 text-accent" />
                            <span className="text-muted-foreground">Delivery:</span>
                            <span className="font-semibold">
                              {deliveryInfo.perRunQuantity} × {deliveryInfo.runs}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-warning" />
                            <span className="text-muted-foreground">Time:</span>
                            <span className="font-semibold">~{deliveryInfo.time}</span>
                          </div>
                        </div>
                      </>
                    )}

                    <div className="h-px bg-border" />
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Your Balance</span>
                      <span className={`font-bold ${(wallet?.balance || 0) < totalPrice ? 'text-destructive' : 'text-success'}`}>
                        {formatCurrency(wallet?.balance || 0)}
                      </span>
                    </div>
                    
                    {/* Save as Template Button */}
                    {selectedPreset && (
                      <div className="pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full gap-2 border-dashed"
                          onClick={() => setSaveTemplateOpen(true)}
                        >
                          <Save className="w-4 h-4" />
                          Save as Template
                        </Button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* Place Order Button */}
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  size="lg"
                  className="w-full h-14 text-lg font-bold relative overflow-hidden group"
                  style={{
                    background: canOrder ? 'var(--gradient-primary)' : undefined,
                  }}
                  disabled={!canOrder || createOrder.isPending || !!quantityError}
                  onClick={handlePlaceOrder}
                >
                  {/* Shimmer effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  
                  {createOrder.isPending ? (
                    <span className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Processing...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2 relative z-10">
                      <Rocket className="w-5 h-5" />
                      Place Order ({formatCurrency(totalPrice)})
                      <ArrowRight className="w-5 h-5" />
                    </span>
                  )}
                </Button>
              </motion.div>

              {(wallet?.balance || 0) < totalPrice && totalPrice > 0 && (
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center text-sm text-destructive font-medium"
                >
                  ⚠️ Insufficient balance. Please add funds to continue.
                </motion.p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Save Template Dialog */}
        <SaveTemplateDialog
          open={saveTemplateOpen}
          onOpenChange={setSaveTemplateOpen}
          templateData={{
            service_id: selectedServiceId || undefined,
            quantity_per_interval: activeQuantityPerInterval,
            drip_interval: activeIntervalValue,
            drip_interval_unit: activeIntervalUnit,
          }}
        />

        {/* Create Speed Template Dialog */}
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
