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
import { 
  Loader2, Clock, Zap, RefreshCw, XCircle, TrendingDown, Star, 
  Search, ChevronRight, Link as LinkIcon, AlertCircle
} from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { useCreateOrder, useOrders } from "@/hooks/useOrders";
import { useWallet } from "@/hooks/useWallet";
import { toast } from "sonner";
import { useSelectedCurrency } from "@/hooks/useProfile";

const NewOrder = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preselectedServiceId = searchParams.get("service");

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedService, setSelectedService] = useState<string>(preselectedServiceId || "");
  const [link, setLink] = useState("");
  const [quantity, setQuantity] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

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
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(s => 
        s.name.toLowerCase().includes(q) || 
        s.provider_service_id?.toLowerCase().includes(q)
      );
    }
    return filtered;
  }, [services, selectedCategory, searchQuery]);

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

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    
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

  // Get speed text
  const getSpeedText = () => {
    if (!service) return "—";
    switch (service.speed) {
      case "instant": return "INSTANT";
      case "fast": return "500K/HR";
      case "medium": return "100K/HR";
      case "slow": return "10K/DAY";
      default: return "100K/HR";
    }
  };

  // Get quality text
  const getQualityText = () => {
    if (!service) return "REAL";
    switch (service.quality) {
      case "ultra": return "ULTRA";
      case "premium": return "PREMIUM";
      default: return "REAL";
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto pb-28 px-4">
        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search services..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 h-12 bg-card border-border rounded-full text-base shadow-sm"
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Category */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-primary flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              Category
            </Label>
            <div className="bg-card rounded-xl border border-border shadow-sm">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="h-12 border-0 bg-transparent rounded-xl px-4">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Service */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-primary flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary"></span>
              Service
            </Label>
            <div className="bg-card rounded-xl border border-border shadow-sm">
              <Select value={selectedService} onValueChange={setSelectedService} disabled={servicesLoading}>
                <SelectTrigger className="h-auto min-h-12 py-3 border-0 bg-transparent rounded-xl px-4">
                  <SelectValue placeholder={servicesLoading ? "Loading..." : "Choose a service..."}>
                    {service && (
                      <span className="flex items-center gap-2 text-left text-sm">
                        <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-xs font-medium border">
                          {service.provider_service_id || "—"}
                        </span>
                        <span className="truncate">
                          {service.name} [Max: {(service.max_quantity / 1000000).toFixed(0)}M] - {formatCurrency(Number(service.price))}/1K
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
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-xs font-medium border">
                            {s.provider_service_id || "—"}
                          </span>
                          <span className="text-sm">
                            {s.name} - {formatCurrency(Number(s.price))}/1K
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Description Section */}
          {service && (
            <div className="space-y-3">
              <Label className="text-sm font-medium text-primary flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary"></span>
                Description
              </Label>
              
              <div className="bg-card rounded-xl border border-border shadow-sm p-4 space-y-3">
                {/* Specs Grid - 2 rows of 3 */}
                <div className="grid grid-cols-3 gap-3">
                  {/* Start Time */}
                  <div className="flex flex-col items-center text-center p-3 bg-muted/30 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center mb-2">
                      <Clock className="w-5 h-5 text-sky-500" />
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase">Start Time</span>
                    <span className="text-xs font-bold text-foreground">
                      {service.speed === "instant" ? "INSTANT" : "0-1 HR"}
                    </span>
                  </div>
                  
                  {/* Speed */}
                  <div className="flex flex-col items-center text-center p-3 bg-muted/30 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center mb-2">
                      <Zap className="w-5 h-5 text-amber-500" />
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase">Speed</span>
                    <span className="text-xs font-bold text-foreground">{getSpeedText()}</span>
                  </div>
                  
                  {/* Refill */}
                  <div className="flex flex-col items-center text-center p-3 bg-muted/30 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center mb-2">
                      <RefreshCw className="w-5 h-5 text-sky-500" />
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase">Refill</span>
                    <span className="text-xs font-bold text-foreground">LIFETIME</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {/* Cancel */}
                  <div className="flex flex-col items-center text-center p-3 bg-muted/30 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center mb-2">
                      <XCircle className="w-5 h-5 text-sky-500" />
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase">Cancel</span>
                    <span className="text-xs font-bold text-foreground">YES</span>
                  </div>
                  
                  {/* Drop */}
                  <div className="flex flex-col items-center text-center p-3 bg-muted/30 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center mb-2">
                      <TrendingDown className="w-5 h-5 text-sky-500" />
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase">Drop</span>
                    <span className="text-xs font-bold text-foreground">NON-DROP</span>
                  </div>
                  
                  {/* Quality */}
                  <div className="flex flex-col items-center text-center p-3 bg-muted/30 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center mb-2">
                      <Star className="w-5 h-5 text-amber-500" />
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase">Quality</span>
                    <span className="text-xs font-bold text-foreground">{getQualityText()}</span>
                  </div>
                </div>

                {/* Read Before Order */}
                <div className="pt-2 border-t border-border">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">Read before you order:</span>
                  </div>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="text-amber-500 mt-1">•</span>
                      Real {service.category?.split(" - ")[0]?.split(" ")[0] || "Social"} engagement.
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-amber-500 mt-1">•</span>
                      Use correct link format.
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500 mt-1">•</span>
                      Wrong links non refundable.
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-red-500 mt-1">•</span>
                      Private accounts not accepted.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Link */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-primary flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              Link
            </Label>
            <div className="bg-card rounded-xl border-2 border-primary/30 shadow-sm">
              <div className="flex items-center px-4 h-12">
                <LinkIcon className="w-4 h-4 text-muted-foreground mr-3" />
                <Input
                  placeholder="Paste your link here (Account must be public)"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  className="border-0 bg-transparent h-full px-0 focus-visible:ring-0 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-primary flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              Quantity
            </Label>
            <div className="bg-card rounded-xl border border-border shadow-sm">
              <Input
                type="number"
                placeholder={service ? `Min: ${service.min_quantity.toLocaleString()} - Max: ${service.max_quantity.toLocaleString()}` : "Select a service first"}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                min={service?.min_quantity}
                max={service?.max_quantity}
                className="h-12 border-0 bg-transparent rounded-xl px-4 text-sm"
              />
            </div>
          </div>

          {/* Insufficient Balance Warning */}
          {!hasSufficientFunds && totalPrice > 0 && (
            <div className="flex items-center gap-2 p-4 rounded-xl bg-destructive/10 border border-destructive/30">
              <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
              <p className="text-sm text-destructive font-medium">
                Insufficient balance. Current: {formatCurrency(wallet?.balance || 0)}
              </p>
            </div>
          )}

          {/* Want Natural Delivery Banner */}
          <div 
            className="rounded-xl p-4 flex items-center justify-between cursor-pointer"
            style={{ background: "linear-gradient(90deg, #38bdf8 0%, #6366f1 100%)" }}
            onClick={() => navigate("/drip-feed")}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">Want Natural Delivery?</p>
                <p className="text-white/80 text-xs">Use Quick Drip-Feed for gradual, natural growth</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-white" />
          </div>
        </form>

        {/* Fixed Bottom Order Bar - Same width as content */}
        <div className="fixed bottom-16 sm:bottom-0 left-0 right-0 sm:left-64 z-40 px-4">
          <div className="max-w-2xl mx-auto">
            <div 
              className="flex items-center justify-between h-14 px-6 rounded-t-xl"
              style={{ background: "linear-gradient(90deg, #6366f1 0%, #38bdf8 100%)" }}
            >
              {/* Total Section */}
              <div className="flex-shrink-0">
                <p className="text-xs text-white/90 font-medium uppercase tracking-wide">Total</p>
                <p className="text-lg font-bold text-white">{formatCurrency(totalPrice)}</p>
              </div>

              {/* Order Button */}
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="text-white/60">—</span>
                <Button 
                  onClick={() => handleSubmit()}
                  disabled={createOrder.isPending || !hasSufficientFunds || !service || !link || !quantity}
                  className="bg-indigo-900/50 hover:bg-indigo-900/70 text-white font-semibold px-5 h-9 rounded-lg text-sm gap-1.5 disabled:opacity-50 min-w-[130px]"
                >
                  {createOrder.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      ORDER NOW
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default NewOrder;
