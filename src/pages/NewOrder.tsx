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
import { ShoppingCart, Zap, Loader2, Clock, AlertCircle, Save, Link2, Hash, CreditCard, Search, Grid3X3 } from "lucide-react";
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
  const createOrder = useCreateOrder();

  // Extract unique categories (filter out empty strings)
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

  useEffect(() => {
    if (preselectedServiceId && services.length > 0) {
      const preService = services.find(s => s.id === preselectedServiceId);
      if (preService) {
        setSelectedService(preselectedServiceId);
        setSelectedCategory(preService.category);
      }
    }
  }, [preselectedServiceId, services]);

  // Reset service when category changes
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
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Template Selector */}
        <div className="flex justify-end">
          <TemplateSelector onSelect={handleApplyTemplate} />
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-5 gap-6">
          {/* Order Form - Takes 3 columns */}
          <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-5">
            
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search service..."
                value={serviceSearch}
                onChange={(e) => setServiceSearch(e.target.value)}
                className="h-11 pl-12 rounded-lg border-border bg-card"
              />
            </div>

            {/* Category Selector */}
            <div className="rounded-lg bg-card border border-border p-4 space-y-3">
              <Label className="text-sm font-medium text-foreground">Category</Label>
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

            {/* Service Selector */}
            <div className="rounded-lg bg-card border border-border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-foreground">Service</Label>
                {filteredServices.length > 0 && (
                  <Badge variant="secondary" className="text-xs">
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
                          ₹{Number(service.price).toFixed(4)} / 1K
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
                            ₹{Number(s.price).toFixed(4)} / 1K
                          </span>
                        </span>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Link Input */}
            <div className="rounded-lg bg-card border border-border p-4 space-y-3">
              <Label htmlFor="link" className="text-sm font-medium text-foreground">Link / Username</Label>
              <Input
                id="link"
                className="h-11 rounded-lg border-border bg-background"
                placeholder="https://instagram.com/username"
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </div>

            {/* Quantity Input */}
            <div className="rounded-lg bg-card border border-border p-4 space-y-3">
              <Label htmlFor="quantity" className="text-sm font-medium text-foreground">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                className="h-11 rounded-lg border-border bg-background"
                placeholder={service ? `${service.min_quantity} - ${service.max_quantity}` : "Enter quantity"}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                min={service?.min_quantity}
                max={service?.max_quantity}
              />
              {service && (
                <p className="text-xs text-muted-foreground">
                  Min: {service.min_quantity.toLocaleString()} | Max: {service.max_quantity.toLocaleString()}
                </p>
              )}
            </div>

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

            {/* Drip-Feed Not Available Notice */}
            {service && !service.drip_feed_enabled && (
              <div className="rounded-lg bg-muted/50 p-3 flex items-center gap-3">
                <AlertCircle className="w-4 h-4 text-muted-foreground shrink-0" />
                <p className="text-sm text-muted-foreground">
                  Drip-feed not available for this service
                </p>
              </div>
            )}
          </form>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-2">
            <div className="lg:sticky lg:top-6 rounded-lg border border-border bg-card p-4 space-y-4">
              <h2 className="font-semibold text-foreground border-b border-border pb-3">Order Summary</h2>

              {/* Summary Details */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service</span>
                  <span className="text-foreground text-right max-w-[55%] truncate">
                    {service?.provider_service_id ? `#${service.provider_service_id}` : "—"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Quantity</span>
                  <span className="text-foreground">{qty > 0 ? qty.toLocaleString() : "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Rate/1K</span>
                  <span className="text-foreground">{service ? `₹${Number(service.price).toFixed(4)}` : "—"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Delivery</span>
                  <Badge variant="secondary" className="text-xs">
                    {dripFeedEnabled ? "Drip-Feed" : "Instant"}
                  </Badge>
                </div>
              </div>

              {/* Total */}
              <div className="pt-3 border-t border-border">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total</span>
                  <span className="text-xl font-bold text-primary">₹{totalPrice.toFixed(2)}</span>
                </div>
                <p className={cn(
                  "text-xs text-right mt-1",
                  hasSufficientFunds ? "text-muted-foreground" : "text-destructive"
                )}>
                  Balance: ₹{wallet?.balance?.toFixed(2) || "0.00"}
                  {!hasSufficientFunds && totalPrice > 0 && " (Insufficient)"}
                </p>
              </div>

              {/* Submit Button */}
              <Button 
                type="submit"
                onClick={handleSubmit}
                className="w-full gap-2 h-11 rounded-lg"
                disabled={createOrder.isPending || !hasSufficientFunds}
              >
                {createOrder.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Place Order
                  </>
                )}
              </Button>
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
