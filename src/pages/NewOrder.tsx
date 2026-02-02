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
import { Zap, Loader2, Clock, AlertCircle, Save, Search } from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { useCreateOrder } from "@/hooks/useOrders";
import { useWallet } from "@/hooks/useWallet";
import { toast } from "sonner";
import DripFeedSection from "@/components/orders/DripFeedSection";
import { Badge } from "@/components/ui/badge";
import TemplateSelector from "@/components/orders/TemplateSelector";
import SaveTemplateDialog from "@/components/orders/SaveTemplateDialog";
import { OrderTemplate } from "@/hooks/useOrderTemplates";
import { cn } from "@/lib/utils";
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
  const [dripRuns, setDripRuns] = useState("");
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

  // Filter services by category and search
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

  // Estimated delivery time based on quantity and speed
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
      setDripRuns(template.drip_runs.toString());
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

    await createOrder.mutateAsync({
      service_id: selectedService,
      link,
      quantity: qty,
      price: totalPrice,
      is_drip_feed: dripFeedEnabled,
      drip_runs: dripFeedEnabled ? parseInt(dripRuns) : undefined,
      drip_interval: dripFeedEnabled ? parseInt(dripInterval) : undefined,
      drip_interval_unit: dripFeedEnabled ? intervalUnit : undefined,
    });

    navigate("/dashboard/orders");
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Welcome Header with Stats */}
        <WelcomeHeader />

        {/* Template Selector */}
        <div className="flex justify-end">
          <TemplateSelector onSelect={handleApplyTemplate} />
        </div>

        {/* Category Chips */}
        <CategoryChips
          categories={categories}
          selectedCategory={selectedCategory}
          onSelect={setSelectedCategory}
        />

        {/* Main Grid - Form + Recent Orders */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Order Form */}
          <div className="lg:col-span-2 space-y-4">
            {/* Search */}
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center -ml-1">
                <Search className="w-5 h-5 text-primary" />
              </div>
              <Input
                placeholder="Search services..."
                value={serviceSearch}
                onChange={(e) => setServiceSearch(e.target.value)}
                className="h-14 pl-16 rounded-2xl border-2 border-border bg-card text-base focus:border-primary/50 focus:ring-4 focus:ring-primary/10 transition-all"
              />
            </div>

            {/* Category Dropdown */}
            <div className="rounded-2xl bg-gradient-to-br from-card to-muted/30 border border-border p-5 space-y-3">
              <Label className="text-sm font-semibold text-foreground flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                Category
              </Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="h-11 rounded-lg border-border bg-background">
                  <SelectValue placeholder="Select category..." />
                </SelectTrigger>
                <SelectContent className="max-h-[50vh] rounded-lg bg-popover border border-border z-50">
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Service Dropdown */}
            <div className="rounded-2xl bg-gradient-to-br from-card to-muted/30 border border-border p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold text-foreground flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                  Service
                </Label>
                {filteredServices.length > 0 && (
                  <Badge className="text-xs bg-gradient-to-r from-violet-500 to-purple-600 text-white border-0">
                    {filteredServices.length} available
                  </Badge>
                )}
              </div>

              <Select value={selectedService} onValueChange={setSelectedService} disabled={servicesLoading}>
                <SelectTrigger className="h-auto min-h-11 rounded-lg border-border bg-background py-2">
                  <SelectValue placeholder={servicesLoading ? "Loading..." : "Choose a service..."}>
                    {service && (
                      <span className="flex flex-col items-start gap-0.5 text-left">
                        <span className="text-sm font-medium line-clamp-1">
                          #{service.provider_service_id || "—"} - {service.name}
                        </span>
                        <span className="text-xs text-primary">
                          {formatCurrency(Number(service.price))} / 1K
                        </span>
                      </span>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-[60vh] rounded-lg bg-popover border border-border z-50">
                  {filteredServices.length === 0 ? (
                    <div className="py-4 text-center text-muted-foreground text-sm">
                      No services found
                    </div>
                  ) : (
                    filteredServices.map((s) => (
                      <SelectItem key={s.id} value={s.id} className="py-2">
                        <span className="flex flex-col gap-0.5">
                          <span className="text-sm font-medium line-clamp-1">
                            #{s.provider_service_id || "—"} - {s.name}
                          </span>
                          <span className="text-xs text-primary">
                            {formatCurrency(Number(s.price))} / 1K
                          </span>
                        </span>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Service Details */}
            {service && <ServiceDetails service={service} />}

            {/* Link Input */}
            <div className="rounded-2xl bg-gradient-to-br from-card to-muted/30 border border-border p-5 space-y-3">
              <Label htmlFor="link" className="text-sm font-semibold text-foreground flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                Link
              </Label>
              <Input
                id="link"
                className="h-12 rounded-xl border-2 border-border bg-background focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all"
                placeholder="https://instagram.com/username"
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Account should be public</p>
            </div>

            {/* Quantity Input */}
            <div className="rounded-2xl bg-gradient-to-br from-card to-muted/30 border border-border p-5 space-y-3">
              <Label htmlFor="quantity" className="text-sm font-semibold text-foreground flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                Quantity
              </Label>
              <Input
                id="quantity"
                type="number"
                className="h-12 rounded-xl border-2 border-border bg-background focus:border-green-500/50 focus:ring-4 focus:ring-green-500/10 transition-all text-lg font-semibold"
                placeholder={service ? `${service.min_quantity.toLocaleString()} - ${service.max_quantity.toLocaleString()}` : "Enter quantity"}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                min={service?.min_quantity}
                max={service?.max_quantity}
              />
              {service && (
                <div className="flex items-center gap-4 text-xs">
                  <span className="px-2 py-1 rounded-lg bg-muted text-muted-foreground">
                    Min: <span className="font-semibold text-foreground">{service.min_quantity.toLocaleString()}</span>
                  </span>
                  <span className="px-2 py-1 rounded-lg bg-muted text-muted-foreground">
                    Max: <span className="font-semibold text-foreground">{service.max_quantity.toLocaleString()}</span>
                  </span>
                </div>
              )}
            </div>

            {/* Delivery Time */}
            {estimatedDelivery && (
              <div className="rounded-2xl bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-violet-500/10 border border-cyan-500/20 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                      <Clock className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <span className="text-xs text-muted-foreground block">Estimated Delivery</span>
                      <p className="text-lg font-bold text-foreground">{estimatedDelivery}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Drip-Feed Options */}
            {service?.drip_feed_enabled && (
              <div className="space-y-3">
                <DripFeedSection
                  enabled={dripFeedEnabled}
                  onEnabledChange={setDripFeedEnabled}
                  runs={dripRuns}
                  onRunsChange={setDripRuns}
                  interval={dripInterval}
                  onIntervalChange={setDripInterval}
                  intervalUnit={intervalUnit}
                  onIntervalUnitChange={setIntervalUnit}
                  quantity={qty}
                  minQuantity={service.min_quantity}
                />
                
                {dripFeedEnabled && dripRuns && dripInterval && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-2 rounded-lg"
                    onClick={() => setSaveTemplateOpen(true)}
                  >
                    <Save className="w-4 h-4" />
                    Save as Template
                  </Button>
                )}
              </div>
            )}

            {/* Drip-Feed Not Available */}
            {service && !service.drip_feed_enabled && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center gap-3">
                <AlertCircle className="w-4 h-4 text-muted-foreground shrink-0" />
                <p className="text-sm text-muted-foreground">
                  Drip-feed not available for this service
                </p>
              </div>
            )}

            {/* Order Button */}
            <div className="rounded-2xl overflow-hidden shadow-xl shadow-primary/20">
              <Button 
                type="submit"
                onClick={handleSubmit}
                className="w-full h-16 text-base font-bold rounded-2xl relative overflow-hidden group"
                style={{
                  background: "linear-gradient(135deg, #3B82F6 0%, #8B5CF6 50%, #EC4899 100%)"
                }}
                disabled={createOrder.isPending || !hasSufficientFunds || !service}
              >
                <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors" />
                <div className="flex items-center justify-between w-full px-4 relative z-10">
                  <span className="uppercase tracking-widest text-white/80">Total</span>
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-black text-white">{formatCurrency(totalPrice)}</span>
                    {createOrder.isPending ? (
                      <Loader2 className="w-6 h-6 animate-spin text-white" />
                    ) : (
                      <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-xl">
                        <span className="text-white font-bold">ORDER</span>
                        <Zap className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>
                </div>
              </Button>
            </div>

            {/* Insufficient Balance Warning */}
            {!hasSufficientFunds && totalPrice > 0 && (
              <p className="text-sm text-destructive text-center">
                Insufficient balance. Current: {formatCurrency(wallet?.balance || 0)}
              </p>
            )}
          </div>

          {/* Recent Orders Sidebar */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-20">
              <RecentOrdersSidebar />
            </div>
          </div>
        </div>

        {/* Save Template Dialog */}
        <SaveTemplateDialog
          open={saveTemplateOpen}
          onOpenChange={setSaveTemplateOpen}
          templateData={{
            service_id: selectedService || undefined,
            quantity: qty || undefined,
            is_drip_feed: dripFeedEnabled,
            drip_runs: parseInt(dripRuns) || undefined,
            drip_interval: parseInt(dripInterval) || undefined,
            drip_interval_unit: intervalUnit,
          }}
        />
      </div>
    </DashboardLayout>
  );
};

export default NewOrder;
