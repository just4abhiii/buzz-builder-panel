import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Clock, AlertCircle, Save, Search, ChevronRight } from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { useCreateOrder } from "@/hooks/useOrders";
import { useWallet } from "@/hooks/useWallet";
import { toast } from "sonner";
import DripFeedSection from "@/components/orders/DripFeedSection";
import { Badge } from "@/components/ui/badge";
import TemplateSelector from "@/components/orders/TemplateSelector";
import SaveTemplateDialog from "@/components/orders/SaveTemplateDialog";
import { OrderTemplate } from "@/hooks/useOrderTemplates";
import WelcomeHeader from "@/components/orders/WelcomeHeader";
import CategoryChips from "@/components/orders/CategoryChips";
import ServiceDetails from "@/components/orders/ServiceDetails";
import RecentOrdersSidebar from "@/components/orders/RecentOrdersSidebar";
import { useSelectedCurrency } from "@/hooks/useProfile";

const NewOrder = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preselectedServiceId = searchParams.get("service");

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedService, setSelectedService] = useState<string>(preselectedServiceId || "");
  const [serviceSearch, setServiceSearch] = useState("");
  const [link, setLink] = useState("");
  const [quantity, setQuantity] = useState("");
  const [dripFeedEnabled, setDripFeedEnabled] = useState(false);
  const [quantityPerInterval, setQuantityPerInterval] = useState("");
  const [dripInterval, setDripInterval] = useState("");
  const [intervalUnit, setIntervalUnit] = useState<"minutes" | "hours" | "days">("minutes");
  const [saveTemplateOpen, setSaveTemplateOpen] = useState(false);

  const { data: services = [], isLoading: servicesLoading } = useServices();
  const { data: wallet } = useWallet();
  const { formatCurrency } = useSelectedCurrency();
  const createOrder = useCreateOrder();

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = [...new Set(services.map(s => s.category).filter(c => c && c.trim() !== ""))].sort();
    return cats;
  }, [services]);

  // Filter services
  const filteredServices = useMemo(() => {
    let filtered = services;
    
    if (selectedCategory && selectedCategory !== "all") {
      filtered = filtered.filter(s => s.category === selectedCategory);
    }
    
    if (serviceSearch.trim()) {
      const search = serviceSearch.toLowerCase();
      filtered = filtered.filter(s => 
        s.name.toLowerCase().includes(search) ||
        s.provider_service_id?.toLowerCase().includes(search) ||
        s.category.toLowerCase().includes(search)
      );
    }
    
    return filtered;
  }, [services, selectedCategory, serviceSearch]);

  const service = services.find((s) => s.id === selectedService);
  const qty = parseInt(quantity) || 0;
  const totalPrice = service ? (qty / 1000) * Number(service.price) : 0;
  const hasSufficientFunds = (wallet?.balance || 0) >= totalPrice;

  // Estimated delivery
  const estimatedDelivery = useMemo(() => {
    if (!service || qty === 0) return null;
    const speedMultipliers = { instant: 1, fast: 2, medium: 4, slow: 8 };
    const multiplier = speedMultipliers[service.speed as keyof typeof speedMultipliers] || 2;
    const minutes = Math.ceil((qty / 1000) * multiplier);
    if (minutes < 60) return `${minutes} minutes`;
    if (minutes < 1440) return `${Math.ceil(minutes / 60)} hours`;
    return `${Math.ceil(minutes / 1440)} days`;
  }, [service, qty]);

  useEffect(() => {
    if (preselectedServiceId && services.length > 0) {
      const preService = services.find(s => s.id === preselectedServiceId);
      if (preService) {
        setSelectedService(preselectedServiceId);
        setSelectedCategory(preService.category);
      }
    }
  }, [preselectedServiceId, services]);

  useEffect(() => {
    if (selectedCategory !== "all" && service && service.category !== selectedCategory) {
      setSelectedService("");
    }
  }, [selectedCategory, service]);

  const handleApplyTemplate = (template: OrderTemplate) => {
    if (template.service_id) {
      const templateService = services.find(s => s.id === template.service_id);
      if (templateService) {
        setSelectedCategory(templateService.category);
      }
      setSelectedService(template.service_id);
    }
    if (template.quantity) {
      setQuantity(template.quantity.toString());
    }
    setDripFeedEnabled(template.is_drip_feed);
    if (template.drip_runs) {
      setQuantityPerInterval(template.drip_runs.toString());
    }
    if (template.drip_interval) {
      setDripInterval(template.drip_interval.toString());
    }
    if (template.drip_interval_unit) {
      setIntervalUnit(template.drip_interval_unit);
    }
    toast.success(`Template "${template.name}" applied!`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedService || !link || !quantity) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!service) {
      toast.error("Please select a valid service");
      return;
    }

    if (qty < service.min_quantity || qty > service.max_quantity) {
      toast.error(`Quantity must be between ${service.min_quantity} and ${service.max_quantity}`);
      return;
    }

    if (!hasSufficientFunds) {
      toast.error("Insufficient balance. Please add funds to your wallet.");
      return;
    }

    // Validate drip-feed parameters
    const parsedQtyPerInterval = parseInt(quantityPerInterval) || 0;
    const parsedInterval = parseInt(dripInterval) || 0;
    
    if (dripFeedEnabled) {
      // Check if service supports drip-feed
      if (!service.drip_feed_enabled) {
        toast.error("This service does not support drip-feed delivery");
        return;
      }
      
      // Validate quantity per interval
      if (parsedQtyPerInterval < 1) {
        toast.error("Please enter a valid quantity per interval (at least 1)");
        return;
      }
      
      if (parsedQtyPerInterval > qty) {
        toast.error("Quantity per interval cannot exceed total quantity");
        return;
      }
      
      // Validate interval
      if (parsedInterval < 1) {
        toast.error("Please enter a valid interval (at least 1)");
        return;
      }
    }

    // For drip-feed: calculate runs from quantity and quantityPerInterval
    // We round DOWN as per user preference (delivers slightly less)
    const calculatedRuns = parsedQtyPerInterval > 0 ? Math.floor(qty / parsedQtyPerInterval) : undefined;
    
    // Actual total quantity that will be delivered (runs × qty per run)
    const actualQuantity = dripFeedEnabled && calculatedRuns ? calculatedRuns * parsedQtyPerInterval : qty;

    // Log the order details for debugging
    console.log("Submitting order:", {
      service_id: selectedService,
      quantity: actualQuantity, // Use adjusted quantity for drip-feed
      is_drip_feed: dripFeedEnabled,
      drip_runs: dripFeedEnabled ? calculatedRuns : undefined,
      drip_interval: dripFeedEnabled ? parsedInterval : undefined,
      drip_interval_unit: dripFeedEnabled ? intervalUnit : undefined,
      drip_quantity_per_run: dripFeedEnabled ? parsedQtyPerInterval : undefined,
    });

    await createOrder.mutateAsync({
      service_id: selectedService,
      link,
      quantity: actualQuantity, // Use adjusted quantity
      price: service ? (actualQuantity / 1000) * Number(service.price) : totalPrice, // Recalculate price with actual quantity
      is_drip_feed: dripFeedEnabled,
      drip_runs: dripFeedEnabled ? calculatedRuns : undefined,
      drip_interval: dripFeedEnabled ? parsedInterval : undefined,
      drip_interval_unit: dripFeedEnabled ? intervalUnit : undefined,
      drip_quantity_per_run: dripFeedEnabled ? parsedQtyPerInterval : undefined,
    });

    navigate("/orders");
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Welcome Header */}
        <WelcomeHeader />

        {/* Category Chips */}
        <CategoryChips
          categories={categories}
          selectedCategory={selectedCategory}
          onSelect={setSelectedCategory}
        />

        {/* Main Grid */}
        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Form */}
          <div className="lg:col-span-2 space-y-3 sm:space-y-4">
            {/* Search */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 rounded-xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-300" />
              <div className="relative">
                <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                <Input
                  placeholder="Search services..."
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                  className="h-10 sm:h-12 pl-10 sm:pl-12 rounded-xl border-2 border-border bg-card text-sm sm:text-base focus:border-primary transition-all shadow-sm"
                />
              </div>
            </div>

            {/* Category */}
            <div className="rounded-xl bg-card border-2 border-border p-3 sm:p-4 space-y-2 shadow-sm hover:shadow-md hover:border-primary/50 transition-all">
              <Label className="text-xs sm:text-sm font-semibold text-foreground flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                Category
              </Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="h-10 sm:h-11 rounded-lg border-2 border-border bg-background text-sm font-medium hover:border-primary transition-colors">
                  <SelectValue placeholder="Select category..." />
                </SelectTrigger>
                <SelectContent className="max-h-[50vh] rounded-lg bg-popover border-2 border-border z-50">
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Service */}
            <div className="rounded-xl bg-card border-2 border-border p-3 sm:p-4 space-y-2 shadow-sm hover:shadow-md hover:border-primary/50 transition-all">
              <Label className="text-xs sm:text-sm font-semibold text-foreground flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                Service
              </Label>
              <Select value={selectedService} onValueChange={setSelectedService} disabled={servicesLoading}>
                <SelectTrigger className="h-auto min-h-10 sm:min-h-11 rounded-lg border-2 border-border bg-background py-2 text-sm font-medium hover:border-primary transition-colors">
                  <SelectValue placeholder={servicesLoading ? "Loading..." : "Choose a service..."}>
                    {service && (
                      <span className="flex items-center gap-1.5 sm:gap-2 text-left">
                        <Badge className="text-[10px] sm:text-xs font-mono shrink-0 bg-primary/15 text-primary border border-primary/30">
                          {service.provider_service_id || "—"}
                        </Badge>
                        <span className="text-xs sm:text-sm truncate font-medium">
                          {service.name} - {formatCurrency(Number(service.price))}/1K
                        </span>
                      </span>
                    )}
                  </SelectValue>
                </SelectTrigger>
                {/* Avoid 100vw-based widths (can cause horizontal scroll on mobile); let Radix size to trigger width with max-width clamp */}
                <SelectContent className="max-h-[60vh] rounded-lg bg-popover border-2 border-border z-50">
                  {filteredServices.length === 0 ? (
                    <div className="py-4 text-center text-muted-foreground text-xs sm:text-sm">
                      No services found
                    </div>
                  ) : (
                    filteredServices.map((s) => (
                      <SelectItem key={s.id} value={s.id} className="py-2.5 px-2 hover:bg-primary/5">
                        <div className="flex flex-col gap-0.5 w-full min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Badge className="text-[9px] sm:text-[10px] font-mono shrink-0 bg-primary/10 text-primary border border-primary/20 px-1.5">
                              {s.provider_service_id || "—"}
                            </Badge>
                            <span className="text-[10px] sm:text-xs font-semibold text-primary shrink-0">
                              {formatCurrency(Number(s.price))}/1K
                            </span>
                          </div>
                          <span className="text-[11px] sm:text-xs text-foreground leading-tight line-clamp-2">
                            {s.name}
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Description */}
            {service && <ServiceDetails service={service} />}

            {/* Link */}
            <div className="rounded-xl bg-card border-2 border-border p-3 sm:p-4 space-y-2 shadow-sm hover:shadow-md hover:border-primary/50 transition-all">
              <Label htmlFor="link" className="text-xs sm:text-sm font-semibold text-foreground flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-success" />
                Link
              </Label>
              <Input
                id="link"
                className="h-10 sm:h-11 rounded-lg border-2 border-border bg-background text-sm font-medium focus:border-primary transition-colors"
                placeholder="🔗 Paste your link here (Account must be public)"
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </div>

            {/* Quantity - shows "Target Quantity" when drip-feed is enabled */}
            <div className="rounded-xl bg-card border-2 border-border p-3 sm:p-4 space-y-2 shadow-sm hover:shadow-md hover:border-primary/50 transition-all">
              <Label htmlFor="quantity" className="text-xs sm:text-sm font-semibold text-foreground flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                {dripFeedEnabled ? "Target Quantity" : "Quantity"}
              </Label>
              <Input
                id="quantity"
                type="number"
                className="h-10 sm:h-11 rounded-lg border-2 border-border bg-background text-sm font-medium focus:border-primary transition-colors"
                placeholder={service ? `Min: ${service.min_quantity.toLocaleString()} - Max: ${service.max_quantity.toLocaleString()}` : "Enter quantity"}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                min={service?.min_quantity}
                max={service?.max_quantity}
              />
            </div>

            {/* Delivery Time */}
            {estimatedDelivery && (
              <div className="rounded-xl bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 border-2 border-primary/20 p-3 sm:p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                  <Label className="text-xs sm:text-sm font-semibold text-foreground">Estimated Delivery</Label>
                </div>
                <p className="text-base sm:text-lg font-bold text-primary">{estimatedDelivery}</p>
              </div>
            )}

            {/* Drip Feed */}
            {service?.drip_feed_enabled && (
              <div className="space-y-3">
                <DripFeedSection
                  enabled={dripFeedEnabled}
                  onEnabledChange={setDripFeedEnabled}
                  quantityPerInterval={quantityPerInterval}
                  onQuantityPerIntervalChange={setQuantityPerInterval}
                  interval={dripInterval}
                  onIntervalChange={setDripInterval}
                  intervalUnit={intervalUnit}
                  onIntervalUnitChange={setIntervalUnit}
                  quantity={qty}
                  minQuantity={service.min_quantity}
                  serviceId={selectedService}
                />
                
                {dripFeedEnabled && quantityPerInterval && dripInterval && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => setSaveTemplateOpen(true)}
                  >
                    <Save className="w-4 h-4" />
                    Save as Template
                  </Button>
                )}
              </div>
            )}

            {service && !service.drip_feed_enabled && (
              <div className="rounded-lg bg-muted/50 p-2.5 sm:p-3 flex items-center gap-2 sm:gap-3">
                <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground shrink-0" />
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Drip-feed not available for this service
                </p>
              </div>
            )}

            {/* Order Button */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary via-accent to-primary rounded-xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity duration-300" />
              <Button 
                type="submit"
                onClick={handleSubmit}
                className="relative w-full h-12 sm:h-14 rounded-xl text-sm sm:text-base font-bold shadow-lg hover:shadow-xl transition-all"
                style={{ backgroundImage: "var(--gradient-primary)" }}
                disabled={createOrder.isPending || !hasSufficientFunds || !service}
              >
                <div className="flex items-center justify-between w-full px-2">
                  <span className="uppercase text-xs sm:text-sm tracking-wider opacity-90">Total</span>
                  <div className="flex items-center gap-2 sm:gap-3">
                    {createOrder.isPending ? (
                      <Loader2 className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" />
                    ) : (
                      <>
                        <span className="font-extrabold text-base sm:text-lg">{totalPrice > 0 ? formatCurrency(totalPrice) : "—"}</span>
                        <span className="text-xs sm:text-sm font-semibold bg-white/20 px-2 py-0.5 rounded-full">ORDER NOW</span>
                        <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                      </>
                    )}
                  </div>
                </div>
              </Button>
            </div>

            {!hasSufficientFunds && totalPrice > 0 && (
              <div className="flex items-center justify-center gap-2 p-2 rounded-lg bg-destructive/10 border border-destructive/30">
                <AlertCircle className="w-4 h-4 text-destructive" />
                <p className="text-xs sm:text-sm text-destructive font-medium">
                  Insufficient balance. Current: {formatCurrency(wallet?.balance || 0)}
                </p>
              </div>
            )}
          </div>

          {/* Recent Orders - Hidden on mobile */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="lg:sticky lg:top-20">
              <RecentOrdersSidebar />
            </div>
          </div>
        </div>

        <SaveTemplateDialog
          open={saveTemplateOpen}
          onOpenChange={setSaveTemplateOpen}
          templateData={{
            service_id: selectedService || undefined,
            quantity_per_interval: parseInt(quantityPerInterval) || undefined,
            drip_interval: parseInt(dripInterval) || undefined,
            drip_interval_unit: intervalUnit,
          }}
        />
      </div>
    </DashboardLayout>
  );
};

export default NewOrder;
