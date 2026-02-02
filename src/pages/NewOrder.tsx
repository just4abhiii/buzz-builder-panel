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
import { Loader2, AlertCircle, Clock, Info } from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { useCreateOrder } from "@/hooks/useOrders";
import { useWallet } from "@/hooks/useWallet";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { useSelectedCurrency } from "@/hooks/useProfile";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const NewOrder = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preselectedServiceId = searchParams.get("service");

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedService, setSelectedService] = useState<string>(preselectedServiceId || "");
  const [link, setLink] = useState("");
  const [quantity, setQuantity] = useState("");

  const { data: services = [], isLoading: servicesLoading } = useServices();
  const { data: wallet } = useWallet();
  const { formatCurrency } = useSelectedCurrency();
  const createOrder = useCreateOrder();

  const categories = useMemo(() => {
    const cats = [...new Set(services.map(s => s.category).filter(c => c && c.trim() !== ""))].sort();
    return cats;
  }, [services]);

  const filteredServices = useMemo(() => {
    let filtered = services;
    
    if (selectedCategory && selectedCategory !== "all") {
      filtered = filtered.filter(s => s.category === selectedCategory);
    }
    
    return filtered;
  }, [services, selectedCategory]);

  const service = services.find((s) => s.id === selectedService);
  const qty = parseInt(quantity) || 0;
  const totalPrice = service ? (qty / 1000) * Number(service.price) : 0;
  const hasSufficientFunds = (wallet?.balance || 0) >= totalPrice;

  // Get average time based on service speed
  const getAverageTime = () => {
    if (!service) return "—";
    switch (service.speed) {
      case "instant": return "0-5 minutes";
      case "fast": return "5-30 minutes";
      case "medium": return "1-6 hours";
      case "slow": return "6-24 hours";
      default: return "1-6 hours";
    }
  };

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
      is_drip_feed: false,
    });

    navigate("/orders");
  };

  // Get category icon
  const getCategoryIcon = (category: string) => {
    const lower = category.toLowerCase();
    if (lower.includes("instagram")) return "📸";
    if (lower.includes("youtube")) return "▶️";
    if (lower.includes("tiktok")) return "🎵";
    if (lower.includes("facebook")) return "👤";
    if (lower.includes("twitter") || lower.includes("x")) return "🐦";
    if (lower.includes("telegram")) return "✈️";
    if (lower.includes("spotify")) return "🎧";
    if (lower.includes("linkedin")) return "💼";
    return "📱";
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Category */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-foreground">Category</Label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="h-12 bg-card">
                <SelectValue placeholder="Select category...">
                  {selectedCategory && selectedCategory !== "all" && (
                    <span className="flex items-center gap-2">
                      <span>{getCategoryIcon(selectedCategory)}</span>
                      <span>{selectedCategory}</span>
                    </span>
                  )}
                  {selectedCategory === "all" && "All Categories"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    <span className="flex items-center gap-2">
                      <span>{getCategoryIcon(cat)}</span>
                      <span>{cat}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Service */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-foreground">Service</Label>
            <Select value={selectedService} onValueChange={setSelectedService} disabled={servicesLoading}>
              <SelectTrigger className="h-auto min-h-12 py-3 bg-card">
                <SelectValue placeholder={servicesLoading ? "Loading..." : "Choose a service..."}>
                  {service && (
                    <span className="flex items-center gap-2 text-left">
                      <Badge variant="secondary" className="text-xs font-mono bg-primary/10 text-primary border-0">
                        {service.provider_service_id || "—"}
                      </Badge>
                      <span className="text-sm truncate">
                        {service.name} - ~ {formatCurrency(Number(service.price))}
                      </span>
                    </span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-[60vh]">
                {filteredServices.length === 0 ? (
                  <div className="py-4 text-center text-muted-foreground text-sm">
                    No services found
                  </div>
                ) : (
                  filteredServices.map((s) => (
                    <SelectItem key={s.id} value={s.id} className="py-3">
                      <div className="flex items-start gap-2">
                        <Badge variant="secondary" className="text-xs font-mono bg-primary/10 text-primary border-0 shrink-0">
                          {s.provider_service_id || "—"}
                        </Badge>
                        <span className="text-sm text-foreground">
                          {s.name} - ~ {formatCurrency(Number(s.price))}
                        </span>
                      </div>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Link */}
          <div className="space-y-2">
            <Label htmlFor="link" className="text-sm font-medium text-foreground">Link</Label>
            <Input
              id="link"
              placeholder="Paste your link here"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="h-12 bg-card"
            />
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <Label htmlFor="quantity" className="text-sm font-medium text-foreground">Quantity</Label>
            <Input
              id="quantity"
              type="number"
              placeholder="Enter quantity"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min={service?.min_quantity}
              max={service?.max_quantity}
              className="h-12 bg-card"
            />
            {service && (
              <p className="text-xs text-muted-foreground">
                Min: {service.min_quantity.toLocaleString()} - Max: {service.max_quantity.toLocaleString()}
              </p>
            )}
          </div>

          {/* Average Time */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <Label className="text-sm font-medium text-foreground">Average time</Label>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="w-3.5 h-3.5 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Estimated delivery time for this service</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="h-12 px-4 rounded-lg border border-border bg-muted/30 flex items-center">
              <div className="flex items-center gap-2 text-sm text-foreground">
                <Clock className="w-4 h-4 text-muted-foreground" />
                {getAverageTime()}
              </div>
            </div>
          </div>

          {/* Charge */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-foreground">Charge</Label>
            <div className="h-12 px-4 rounded-lg border border-border bg-muted/30 flex items-center justify-between">
              <span className="text-lg font-semibold text-foreground">
                {totalPrice > 0 ? formatCurrency(totalPrice) : "—"}
              </span>
              {totalPrice > 0 && (
                <span className="text-xs text-muted-foreground">
                  Balance: {formatCurrency(wallet?.balance || 0)}
                </span>
              )}
            </div>
          </div>

          {/* Insufficient Balance Warning */}
          {!hasSufficientFunds && totalPrice > 0 && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30">
              <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
              <p className="text-sm text-destructive">
                Insufficient balance. Current: {formatCurrency(wallet?.balance || 0)}
              </p>
            </div>
          )}

          {/* Submit Button */}
          <Button 
            type="submit"
            className="w-full h-12 text-base font-semibold"
            disabled={createOrder.isPending || !hasSufficientFunds || !service || !link || !quantity}
          >
            {createOrder.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              "Submit"
            )}
          </Button>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default NewOrder;
