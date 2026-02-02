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
import { Loader2, AlertCircle, Clock, Zap, RefreshCw, XCircle, TrendingDown, Star, ChevronRight, AlertTriangle } from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { useCreateOrder } from "@/hooks/useOrders";
import { useWallet } from "@/hooks/useWallet";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { useSelectedCurrency } from "@/hooks/useProfile";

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

  // Get speed text
  const getSpeedText = () => {
    if (!service) return "—";
    switch (service.speed) {
      case "instant": return "INSTANT";
      case "fast": return "500K/HOUR";
      case "medium": return "100K/HOUR";
      case "slow": return "10K/DAY";
      default: return "MEDIUM";
    }
  };

  // Get quality text
  const getQualityText = () => {
    if (!service) return "—";
    switch (service.quality) {
      case "ultra": return "ULTRA";
      case "premium": return "PREMIUM";
      default: return "REAL";
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto pb-24">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Category */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-foreground">Category</Label>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="h-12 bg-card border-border">
                <SelectValue placeholder="Select category...">
                  {selectedCategory && selectedCategory !== "all" && (
                    <span className="flex items-center gap-2">
                      <span className="text-lg">{getCategoryIcon(selectedCategory)}</span>
                      <span className="font-medium">{selectedCategory}</span>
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
                      <span className="text-lg">{getCategoryIcon(cat)}</span>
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
              <SelectTrigger className="h-auto min-h-12 py-3 bg-card border-border">
                <SelectValue placeholder={servicesLoading ? "Loading..." : "Choose a service..."}>
                  {service && (
                    <span className="flex items-center gap-2 text-left">
                      <Badge className="text-xs font-mono bg-emerald-500/20 text-emerald-400 border-0 px-2">
                        {service.provider_service_id || "—"}
                      </Badge>
                      <span className="text-sm">
                        - {service.name} - {formatCurrency(Number(service.price))} per 1000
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
                        <Badge className="text-xs font-mono bg-emerald-500/20 text-emerald-400 border-0 px-2 shrink-0">
                          {s.provider_service_id || "—"}
                        </Badge>
                        <span className="text-sm">
                          - {s.name} - {formatCurrency(Number(s.price))} per 1000
                        </span>
                      </div>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Description Section - Only show when service selected */}
          {service && (
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">Description</Label>
              
              {/* Specs Grid */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 p-3 rounded-xl bg-card border border-border">
                <div className="flex flex-col items-center text-center p-2">
                  <Clock className="w-4 h-4 text-primary mb-1" />
                  <span className="text-[10px] text-muted-foreground">Start Time</span>
                  <span className="text-xs font-bold text-foreground">
                    {service.speed === "instant" ? "INSTANT" : "0-1 HR"}
                  </span>
                </div>
                <div className="flex flex-col items-center text-center p-2">
                  <Zap className="w-4 h-4 text-cyan-400 mb-1" />
                  <span className="text-[10px] text-muted-foreground">Speed</span>
                  <span className="text-xs font-bold text-foreground">{getSpeedText()}</span>
                </div>
                <div className="flex flex-col items-center text-center p-2">
                  <RefreshCw className="w-4 h-4 text-green-400 mb-1" />
                  <span className="text-[10px] text-muted-foreground">Refill</span>
                  <span className="text-xs font-bold text-foreground">LIFETIME</span>
                </div>
                <div className="flex flex-col items-center text-center p-2">
                  <XCircle className="w-4 h-4 text-blue-400 mb-1" />
                  <span className="text-[10px] text-muted-foreground">Cancel</span>
                  <span className="text-xs font-bold text-foreground">YES</span>
                </div>
                <div className="flex flex-col items-center text-center p-2">
                  <TrendingDown className="w-4 h-4 text-orange-400 mb-1" />
                  <span className="text-[10px] text-muted-foreground">Drop</span>
                  <span className="text-xs font-bold text-foreground">NON-DROP</span>
                </div>
                <div className="flex flex-col items-center text-center p-2">
                  <Star className="w-4 h-4 text-yellow-400 mb-1" />
                  <span className="text-[10px] text-muted-foreground">Quality</span>
                  <span className="text-xs font-bold text-foreground">{getQualityText()}</span>
                </div>
              </div>

              {/* Read Before Order */}
              <div className="p-3 rounded-xl bg-card border border-border">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm font-medium text-foreground">Read before you order:</span>
                </div>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Real {service.category} engagement.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Use correct link format.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Wrong links are non refundable.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Private accounts not accepted.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary">•</span>
                    <span>Start and speed can be slow sometimes.</span>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* Link */}
          <div className="space-y-2">
            <Label htmlFor="link" className="text-sm font-medium text-foreground">Link</Label>
            <Input
              id="link"
              placeholder="Account should be public."
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="h-12 bg-card border-border"
            />
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <Label htmlFor="quantity" className="text-sm font-medium text-foreground">Quantity</Label>
            <Input
              id="quantity"
              type="number"
              placeholder={service ? `Min: ${service.min_quantity.toLocaleString()} - Max: ${service.max_quantity.toLocaleString()}` : "Select a service first"}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min={service?.min_quantity}
              max={service?.max_quantity}
              className="h-12 bg-card border-border"
            />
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
        </form>

        {/* Fixed Bottom Order Bar */}
        <div className="fixed bottom-16 sm:bottom-0 left-0 right-0 sm:left-64 bg-primary p-4 z-40">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs text-primary-foreground/70 uppercase tracking-wider font-medium">Total</span>
              <span className="text-xl font-bold text-primary-foreground">
                {totalPrice > 0 ? formatCurrency(totalPrice) : "—"}
              </span>
            </div>
            <Button 
              onClick={handleSubmit}
              disabled={createOrder.isPending || !hasSufficientFunds || !service || !link || !quantity}
              className="bg-white hover:bg-white/90 text-primary font-bold px-6 h-11 text-base"
            >
              {createOrder.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  ORDER
                  <ChevronRight className="w-5 h-5 ml-1" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default NewOrder;
