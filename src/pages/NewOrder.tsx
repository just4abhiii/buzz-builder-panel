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
import { motion } from "framer-motion";
import { ShoppingCart, Zap, Loader2, Clock, AlertCircle, Save } from "lucide-react";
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
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header with Template Selector */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              New Order
            </h1>
            <p className="text-muted-foreground">
              Place a new order for your social media growth.
            </p>
          </div>
          <TemplateSelector onSelect={handleApplyTemplate} />
        </div>

        {/* Order Form */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {/* Service Selection */}
          <div className="rounded-xl bg-card p-6 border border-border shadow-md space-y-4">
            <div className="flex items-center gap-2 text-primary mb-4">
              <ShoppingCart className="w-5 h-5" />
              <h2 className="font-semibold">Service Details</h2>
            </div>

            <div className="space-y-2">
              <Label htmlFor="service">Select Service</Label>
              <Select value={selectedService} onValueChange={setSelectedService} disabled={servicesLoading}>
                <SelectTrigger>
                  <SelectValue placeholder={servicesLoading ? "Loading services..." : "Choose a service..."} />
                </SelectTrigger>
                <SelectContent className="max-h-80">
                  {services.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      <span className="flex items-center justify-between gap-4">
                        <span>{s.name}</span>
                        <span className="text-muted-foreground">
                          ${Number(s.price).toFixed(2)}/1k
                        </span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="link">Link / Username</Label>
              <Input
                id="link"
                placeholder="https://instagram.com/username or @username"
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                placeholder={service ? `Min: ${service.min_quantity} - Max: ${service.max_quantity}` : "Enter quantity"}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                min={service?.min_quantity}
                max={service?.max_quantity}
              />
              {service && (
                <p className="text-xs text-muted-foreground">
                  Min: {service.min_quantity.toLocaleString()} - Max:{" "}
                  {service.max_quantity.toLocaleString()}
                </p>
              )}
            </div>
          </div>

          {/* Drip-Feed Options - Show for drip-enabled services */}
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
              
              {/* Save Template Button */}
              {dripFeedEnabled && dripRuns && dripInterval && (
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

          {/* Drip-Feed Not Available Notice */}
          {service && !service.drip_feed_enabled && (
            <div className="rounded-xl bg-muted/50 p-4 border border-border flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-foreground">Drip-Feed Not Available</p>
                <p className="text-xs text-muted-foreground">
                  This service doesn't support drip-feed delivery. Order will be delivered instantly.
                </p>
              </div>
            </div>
          )}

          {/* Order Summary */}
          <div className="rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 p-6 border border-primary/20 space-y-4">
            <h2 className="font-semibold text-foreground">Order Summary</h2>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Service</span>
                <span className="text-foreground">
                  {service?.name || "Not selected"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Quantity</span>
                <span className="text-foreground">
                  {qty > 0 ? qty.toLocaleString() : "-"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Price per 1000</span>
                <span className="text-foreground">
                  {service ? `$${Number(service.price).toFixed(2)}` : "-"}
                </span>
              </div>
              <div className="flex justify-between text-sm items-center">
                <span className="text-muted-foreground">Delivery Type</span>
                {dripFeedEnabled ? (
                  <Badge variant="secondary" className="bg-primary/10 text-primary border-0">
                    <Clock className="w-3 h-3 mr-1" />
                    Drip-Feed
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="bg-success/10 text-success border-0">
                    <Zap className="w-3 h-3 mr-1" />
                    Instant
                  </Badge>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-foreground">
                  Total
                </span>
                <span className="text-2xl font-display font-bold gradient-text">
                  ${totalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            <Button 
              type="submit" 
              variant="hero" 
              size="lg" 
              className="w-full gap-2"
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

            <p className={`text-xs text-center ${hasSufficientFunds ? 'text-muted-foreground' : 'text-destructive'}`}>
              Your balance: ${wallet?.balance?.toFixed(2) || "0.00"} 
              {hasSufficientFunds ? " • Sufficient funds available" : " • Insufficient funds"}
            </p>
          </div>
        </motion.form>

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
