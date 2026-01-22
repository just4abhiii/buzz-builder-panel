import { useState, useMemo } from "react";
import { Link2, Zap, Clock, DollarSign, ArrowRight } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useServices } from "@/hooks/useServices";
import { useDripPresets, detectServiceType } from "@/hooks/useDripPresets";
import { useCreateOrder } from "@/hooks/useOrders";
import { useWallet } from "@/hooks/useWallet";
import { PresetCard } from "@/components/orders/PresetCard";
import { toast } from "sonner";

const QuickDripFeed = () => {
  const [link, setLink] = useState("");
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [selectedPresetId, setSelectedPresetId] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1000);

  const { data: services = [], isLoading: servicesLoading } = useServices();
  const { data: wallet } = useWallet();
  const createOrder = useCreateOrder();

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

  const { data: presets = [], isLoading: presetsLoading } = useDripPresets(serviceType);

  // Get selected preset
  const selectedPreset = useMemo(() =>
    presets.find(p => p.id === selectedPresetId),
    [presets, selectedPresetId]
  );

  // Calculate price and delivery time
  const pricePerUnit = selectedService ? Number(selectedService.price) / 1000 : 0;
  const totalPrice = quantity * pricePerUnit;
  
  // Calculate how many "runs" needed and total delivery time
  // IMPORTANT: For drip-feed, each run delivers preset.quantity items
  // So runs = total_quantity / preset_quantity
  const deliveryInfo = useMemo(() => {
    if (!selectedPreset || quantity <= 0) return null;
    
    const perRunQuantity = selectedPreset.quantity; // e.g., 110 views per run
    const runs = Math.ceil(quantity / perRunQuantity);
    const actualTotalQuantity = runs * perRunQuantity; // Actual quantity that will be delivered
    const totalMinutes = runs * selectedPreset.interval_value;
    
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
  }, [selectedPreset, quantity]);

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
    if (!canOrder || !selectedPreset || !selectedService || !deliveryInfo) return;

    try {
      // For drip-feed orders:
      // - quantity: the per-run quantity (preset.quantity) - this goes to provider
      // - runs: how many times to run (total / per-run)
      // - interval: time between runs
      await createOrder.mutateAsync({
        service_id: selectedServiceId,
        link: link.trim(),
        quantity: deliveryInfo.perRunQuantity, // Send per-run quantity to provider
        price: totalPrice,
        is_drip_feed: true,
        drip_runs: deliveryInfo.runs,
        drip_interval: selectedPreset.interval_value,
        drip_interval_unit: selectedPreset.interval_unit as "minutes" | "hours" | "days",
      });
      
      // Reset form
      setLink("");
      setQuantity(1000);
    } catch (error) {
      // Error handled in mutation
    }
  };

  // Filter drip-feed enabled services
  const dripFeedServices = services.filter(s => s.drip_feed_enabled && s.is_active);

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary">
            <Zap className="w-4 h-4" />
            <span className="text-sm font-medium">Quick Drip-Feed</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Fast Drip-Feed Order
          </h1>
          <p className="text-muted-foreground">
            Link paste करें, preset चुनें, और order place करें - बस!
          </p>
        </div>

        {/* Main Card */}
        <Card className="border-2">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Link2 className="w-5 h-5 text-primary" />
              Order Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Link Input */}
            <div className="space-y-2">
              <Label htmlFor="link" className="text-base font-medium">
                📎 Paste your link
              </Label>
              <Input
                id="link"
                placeholder="https://instagram.com/p/..."
                value={link}
                onChange={(e) => setLink(e.target.value)}
                className="h-12 text-base"
              />
            </div>

            {/* Service Select */}
            <div className="space-y-2">
              <Label className="text-base font-medium">
                📦 Select Service
              </Label>
              <Select 
                value={selectedServiceId} 
                onValueChange={(value) => {
                  setSelectedServiceId(value);
                  setSelectedPresetId(""); // Reset preset when service changes
                }}
              >
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Choose a service..." />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {servicesLoading ? (
                    <SelectItem value="loading" disabled>Loading...</SelectItem>
                  ) : dripFeedServices.length === 0 ? (
                    <SelectItem value="none" disabled>No drip-feed services available</SelectItem>
                  ) : (
                    dripFeedServices.map((service) => (
                      <SelectItem key={service.id} value={service.id}>
                        <div className="flex items-center justify-between gap-4 w-full">
                          <span>{service.name}</span>
                          <span className="text-muted-foreground text-sm">
                            ${Number(service.price).toFixed(2)}/1k
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Presets Grid */}
            {selectedServiceId && (
              <div className="space-y-3">
                <Label className="text-base font-medium">
                  ⏰ Choose Delivery Speed
                </Label>
                
                {presetsLoading ? (
                  <div className="text-center text-muted-foreground py-4">Loading presets...</div>
                ) : presets.length === 0 ? (
                  <div className="text-center text-muted-foreground py-4">No presets available for this service type</div>
                ) : (
                  <div className="flex flex-wrap gap-3">
                    {presets.map((preset) => (
                      <PresetCard
                        key={preset.id}
                        preset={preset}
                        isSelected={selectedPresetId === preset.id}
                        onClick={() => setSelectedPresetId(preset.id)}
                        pricePerUnit={pricePerUnit}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Quantity Input */}
            {selectedPresetId && (
              <div className="space-y-2">
                <Label htmlFor="quantity" className="text-base font-medium">
                  📊 Total Quantity
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="quantity"
                    type="number"
                    min={selectedService?.min_quantity || 100}
                    max={selectedService?.max_quantity || 100000}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="h-12 text-base flex-1"
                  />
                  {deliveryInfo && deliveryInfo.actualTotalQuantity !== quantity && (
                    <Button
                      type="button"
                      variant="outline"
                      className="h-12 px-3 whitespace-nowrap text-primary border-primary/30 hover:bg-primary/10"
                      onClick={() => setQuantity(deliveryInfo.actualTotalQuantity)}
                    >
                      <ArrowRight className="w-4 h-4 mr-1" />
                      {deliveryInfo.actualTotalQuantity}
                    </Button>
                  )}
                </div>
                {quantityError && (
                  <p className="text-sm text-destructive">{quantityError}</p>
                )}
                {selectedService && !quantityError && (
                  <p className="text-sm text-muted-foreground">
                    Min: {selectedService.min_quantity} | Max: {selectedService.max_quantity}
                  </p>
                )}
              </div>
            )}

            {/* Summary */}
            {selectedPresetId && quantity > 0 && (
              <div className="rounded-xl bg-muted/50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <DollarSign className="w-4 h-4" />
                    <span>Total Price</span>
                  </div>
                  <span className="text-xl font-bold text-foreground">
                    ${totalPrice.toFixed(4)}
                  </span>
                </div>
                
                {deliveryInfo && (
                  <>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Zap className="w-4 h-4" />
                        <span>Delivery Plan</span>
                      </div>
                      <span className="font-medium text-foreground">
                        {deliveryInfo.perRunQuantity} × {deliveryInfo.runs} runs = {deliveryInfo.actualTotalQuantity}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span>Estimated Time</span>
                      </div>
                      <span className="font-medium text-foreground">
                        ~{deliveryInfo.time}
                      </span>
                    </div>
                  </>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="text-sm text-muted-foreground">Your Balance</span>
                  <span className={`font-medium ${(wallet?.balance || 0) < totalPrice ? 'text-destructive' : 'text-green-500'}`}>
                    ${(wallet?.balance || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            )}

            {/* Place Order Button */}
            <Button
              size="lg"
              className="w-full h-14 text-lg font-semibold"
              disabled={!canOrder || createOrder.isPending || !!quantityError}
              onClick={handlePlaceOrder}
            >
              {createOrder.isPending ? (
                "Placing Order..."
              ) : (
                <>
                  <Zap className="w-5 h-5 mr-2" />
                  Place Order (${totalPrice.toFixed(4)})
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>

            {(wallet?.balance || 0) < totalPrice && totalPrice > 0 && (
              <p className="text-center text-sm text-destructive">
                Insufficient balance. Please add funds to your wallet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default QuickDripFeed;
