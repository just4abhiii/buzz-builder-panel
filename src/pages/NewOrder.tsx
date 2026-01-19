import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";
import { ShoppingCart, Info, Zap, Clock, Loader2 } from "lucide-react";
import { useServices, Service } from "@/hooks/useServices";
import { useCreateOrder } from "@/hooks/useOrders";
import { useWallet } from "@/hooks/useWallet";
import { toast } from "sonner";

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
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            New Order
          </h1>
          <p className="text-muted-foreground">
            Place a new order for your social media growth.
          </p>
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

          {/* Drip-Feed Options */}
          {service?.drip_feed_enabled && (
            <div className="rounded-xl bg-card p-6 border border-border shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-primary">
                  <Clock className="w-5 h-5" />
                  <h2 className="font-semibold">Drip-Feed</h2>
                </div>
                <Switch
                  checked={dripFeedEnabled}
                  onCheckedChange={setDripFeedEnabled}
                />
              </div>

              <p className="text-sm text-muted-foreground">
                Spread your order over time for more natural, organic-looking growth.
              </p>

              {dripFeedEnabled && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="space-y-4 pt-4 border-t border-border"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="runs">Number of Runs</Label>
                      <Input
                        id="runs"
                        type="number"
                        placeholder="e.g., 10"
                        value={dripRuns}
                        onChange={(e) => setDripRuns(e.target.value)}
                        min={2}
                      />
                      <p className="text-xs text-muted-foreground">
                        How many batches to split the order into
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="interval">Interval Between Runs</Label>
                      <div className="flex gap-2">
                        <Input
                          id="interval"
                          type="number"
                          placeholder="e.g., 30"
                          value={dripInterval}
                          onChange={(e) => setDripInterval(e.target.value)}
                          min={1}
                        />
                        <Select value={intervalUnit} onValueChange={(v) => setIntervalUnit(v as typeof intervalUnit)}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="minutes">Minutes</SelectItem>
                            <SelectItem value="hours">Hours</SelectItem>
                            <SelectItem value="days">Days</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {dripRuns && dripInterval && qty > 0 && (
                    <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                      <div className="flex items-start gap-2">
                        <Info className="w-4 h-4 text-primary mt-0.5" />
                        <div className="text-sm">
                          <p className="font-medium text-foreground">
                            Drip-Feed Summary
                          </p>
                          <p className="text-muted-foreground">
                            {Math.floor(qty / parseInt(dripRuns))} items every{" "}
                            {dripInterval} {intervalUnit} for {dripRuns} runs
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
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
              {dripFeedEnabled && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery Type</span>
                  <span className="text-accent font-medium">Drip-Feed</span>
                </div>
              )}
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
      </div>
    </DashboardLayout>
  );
};

export default NewOrder;
