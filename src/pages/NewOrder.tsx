import { useState, useEffect } from "react";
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
import { ShoppingCart, Zap, Loader2, Clock, AlertCircle, Save, Sparkles, Package, Link2, Hash, CreditCard } from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { useCreateOrder } from "@/hooks/useOrders";
import { useWallet } from "@/hooks/useWallet";
import { toast } from "sonner";
import DripFeedSection from "@/components/orders/DripFeedSection";
import { Badge } from "@/components/ui/badge";
import TemplateSelector from "@/components/orders/TemplateSelector";
import SaveTemplateDialog from "@/components/orders/SaveTemplateDialog";
import { OrderTemplate } from "@/hooks/useOrderTemplates";

const NewOrder = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preselectedServiceId = searchParams.get("service");

  const [selectedService, setSelectedService] = useState<string>(preselectedServiceId || "");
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

  const service = services.find((s) => s.id === selectedService);
  const qty = parseInt(quantity) || 0;
  const totalPrice = service ? (qty / 1000) * Number(service.price) : 0;
  const hasSufficientFunds = (wallet?.balance || 0) >= totalPrice;

  useEffect(() => {
    if (preselectedServiceId && services.length > 0) {
      setSelectedService(preselectedServiceId);
    }
  }, [preselectedServiceId, services]);

  const handleApplyTemplate = (template: OrderTemplate) => {
    if (template.service_id) {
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
      <div className="max-w-4xl mx-auto">
        {/* Premium Header */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/25">
                <Package className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
                  New Order
                </h1>
                <p className="text-sm text-muted-foreground">
                  Boost your social presence
                </p>
              </div>
            </div>
            <TemplateSelector onSelect={handleApplyTemplate} />
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-5 gap-6">
          {/* Order Form - Takes 3 columns */}
          <form onSubmit={handleSubmit} className="lg:col-span-3 space-y-5">
            {/* Service Selection Card */}
            <div className="rounded-2xl bg-card border border-border p-5 sm:p-6 space-y-5 shadow-sm">
              <div className="flex items-center gap-2.5 pb-3 border-b border-border">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                  <ShoppingCart className="w-4 h-4 text-primary" />
                </div>
                <h2 className="font-display font-semibold text-foreground">Select Service</h2>
              </div>

              <div className="space-y-2">
                <Label htmlFor="service" className="text-sm font-medium text-muted-foreground">
                  Service Type
                </Label>
                <Select value={selectedService} onValueChange={setSelectedService} disabled={servicesLoading}>
                  <SelectTrigger className="h-12 rounded-xl border-border bg-secondary/30 hover:bg-secondary/50 transition-colors">
                    <SelectValue placeholder={servicesLoading ? "Loading..." : "Choose a service..."} />
                  </SelectTrigger>
                  <SelectContent className="max-h-[50vh] rounded-xl">
                    {services.map((s) => (
                      <SelectItem key={s.id} value={s.id} className="py-3 rounded-lg">
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-sm leading-snug line-clamp-2 font-medium">
                            {s.name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            ${Number(s.price).toFixed(2)} per 1000
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {service && (
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="bg-primary/5 border-primary/20 text-primary text-xs px-3 py-1">
                    <Sparkles className="w-3 h-3 mr-1.5" />
                    {service.category}
                  </Badge>
                  {service.speed && (
                    <Badge variant="outline" className="bg-success/5 border-success/20 text-success text-xs px-3 py-1">
                      <Zap className="w-3 h-3 mr-1.5" />
                      {service.speed}
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {/* Link Input Card */}
            <div className="rounded-2xl bg-card border border-border p-5 sm:p-6 space-y-4 shadow-sm">
              <div className="flex items-center gap-2.5 pb-3 border-b border-border">
                <div className="w-8 h-8 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Link2 className="w-4 h-4 text-accent" />
                </div>
                <h2 className="font-display font-semibold text-foreground">Target Link</h2>
              </div>

              <div className="space-y-2">
                <Label htmlFor="link" className="text-sm font-medium text-muted-foreground">
                  Profile or Post URL
                </Label>
                <Input
                  id="link"
                  className="h-12 rounded-xl border-border bg-secondary/30 placeholder:text-muted-foreground/60"
                  placeholder="https://instagram.com/username"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                />
              </div>
            </div>

            {/* Quantity Input Card */}
            <div className="rounded-2xl bg-card border border-border p-5 sm:p-6 space-y-4 shadow-sm">
              <div className="flex items-center gap-2.5 pb-3 border-b border-border">
                <div className="w-8 h-8 rounded-xl bg-warning/10 flex items-center justify-center">
                  <Hash className="w-4 h-4 text-warning" />
                </div>
                <h2 className="font-display font-semibold text-foreground">Quantity</h2>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity" className="text-sm font-medium text-muted-foreground">
                  Amount
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  className="h-12 rounded-xl border-border bg-secondary/30 placeholder:text-muted-foreground/60"
                  placeholder={service ? `${service.min_quantity} - ${service.max_quantity}` : "Enter quantity"}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  min={service?.min_quantity}
                  max={service?.max_quantity}
                />
                {service && (
                  <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
                      Min: {service.min_quantity.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
                      Max: {service.max_quantity.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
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
                    className="gap-2 rounded-xl"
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
              <div className="rounded-2xl bg-muted/30 p-4 border border-border/60 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                  <AlertCircle className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Instant Delivery Only</p>
                  <p className="text-xs text-muted-foreground">
                    Drip-feed is not available for this service
                  </p>
                </div>
              </div>
            )}
          </form>

          {/* Order Summary Sidebar - Takes 2 columns */}
          <div className="lg:col-span-2">
            <div className="lg:sticky lg:top-6 rounded-2xl border-2 border-primary/20 bg-gradient-to-b from-primary/5 via-card to-card p-5 sm:p-6 space-y-5 shadow-lg">
              {/* Summary Header */}
              <div className="flex items-center gap-2.5 pb-3 border-b border-border">
                <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center">
                  <CreditCard className="w-4 h-4 text-primary-foreground" />
                </div>
                <h2 className="font-display font-semibold text-foreground">Order Summary</h2>
              </div>

              {/* Summary Details */}
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Service</span>
                  <span className="text-foreground text-right max-w-[55%] truncate font-medium">
                    {service?.name || "—"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Quantity</span>
                  <span className="text-foreground font-medium">
                    {qty > 0 ? qty.toLocaleString() : "—"}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Price/1000</span>
                  <span className="text-foreground font-medium">
                    {service ? `$${Number(service.price).toFixed(2)}` : "—"}
                  </span>
                </div>
                <div className="flex justify-between text-sm items-center">
                  <span className="text-muted-foreground">Delivery</span>
                  {dripFeedEnabled ? (
                    <Badge className="bg-primary/15 text-primary border-0 text-xs px-2.5 py-0.5">
                      <Clock className="w-3 h-3 mr-1" />
                      Drip-Feed
                    </Badge>
                  ) : (
                    <Badge className="bg-success/15 text-success border-0 text-xs px-2.5 py-0.5">
                      <Zap className="w-3 h-3 mr-1" />
                      Instant
                    </Badge>
                  )}
                </div>
              </div>

              {/* Total */}
              <div className="pt-4 border-t border-border">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-muted-foreground">Total Amount</span>
                  <span className="text-2xl sm:text-3xl font-display font-bold text-primary">
                    ${totalPrice.toFixed(2)}
                  </span>
                </div>
                <p className={`text-xs text-right ${hasSufficientFunds ? 'text-muted-foreground' : 'text-destructive font-medium'}`}>
                  Balance: ${wallet?.balance?.toFixed(2) || "0.00"}
                  {!hasSufficientFunds && totalPrice > 0 && " (Insufficient)"}
                </p>
              </div>

              {/* Submit Button */}
              <Button 
                type="submit"
                onClick={handleSubmit}
                className="w-full gap-2 h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-shadow"
                disabled={createOrder.isPending || !hasSufficientFunds}
              >
                {createOrder.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Zap className="w-5 h-5" />
                    Place Order
                  </>
                )}
              </Button>

              {/* Trust Badges */}
              <div className="flex items-center justify-center gap-4 pt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-success" />
                  Fast Delivery
                </span>
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  Premium Quality
                </span>
              </div>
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
