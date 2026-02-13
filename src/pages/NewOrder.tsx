import { useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";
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
  Search, ChevronRight, Link as LinkIcon, AlertCircle,
  Instagram, Youtube, Facebook, Send
} from "lucide-react";

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const getCategoryIcon = (category: string) => {
  const lowerCat = category.toLowerCase();
  if (lowerCat.includes("instagram")) return <Instagram className="w-4 h-4 text-pink-500" />;
  if (lowerCat.includes("youtube")) return <Youtube className="w-4 h-4 text-red-500" />;
  if (lowerCat.includes("facebook")) return <Facebook className="w-4 h-4 text-blue-600" />;
  if (lowerCat.includes("telegram")) return <Send className="w-4 h-4 text-blue-400" />;
  if (lowerCat.includes("twitter") || lowerCat.includes("x ")) return <XIcon className="w-4 h-4" />;
  if (lowerCat.includes("tiktok")) return <TikTokIcon className="w-4 h-4" />;
  return null;
};
import { useServices } from "@/hooks/useServices";
import { useCreateOrder } from "@/hooks/useOrders";
import { useWallet } from "@/hooks/useWallet";
import { toast } from "sonner";
import { useSelectedCurrency } from "@/hooks/useProfile";
import { useDebounce } from "@/hooks/useDebounce";
import ServiceSearchAutocomplete from "@/components/orders/ServiceSearchAutocomplete";
import OrderSuccessCard, { OrderSuccessData } from "@/components/orders/OrderSuccessCard";
import OrderErrorCard, { OrderErrorData } from "@/components/orders/OrderErrorCard";

const NewOrder = () => {
  const [searchParams] = useSearchParams();
  
  const preselectedServiceId = searchParams.get("service");

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedService, setSelectedService] = useState<string>(preselectedServiceId || "");
  const [link, setLink] = useState("");
  const [quantity, setQuantity] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [serviceSelectOpen, setServiceSelectOpen] = useState(false);
  const serviceSectionRef = useRef<HTMLDivElement | null>(null);
  const [orderSuccess, setOrderSuccess] = useState<OrderSuccessData | null>(null);
  const [orderError, setOrderError] = useState<OrderErrorData | null>(null);
  // Debounce search for performance
  const debouncedSearchQuery = useDebounce(searchQuery, 150);

  const { data: services = [], isLoading: servicesLoading } = useServices();
  const { data: wallet } = useWallet();
  const { formatCurrency } = useSelectedCurrency();
  const createOrder = useCreateOrder();

  const categories = useMemo(() => {
    const cats = [...new Set(services.map(s => s.category).filter(c => c && c.trim() !== ""))].sort();
    return cats;
  }, [services]);

  const normalizedQuery = useMemo(() => debouncedSearchQuery.trim().replace(/^#/, ""), [debouncedSearchQuery]);
  // For immediate UI feedback on search input
  const immediateNormalizedQuery = useMemo(() => searchQuery.trim().replace(/^#/, ""), [searchQuery]);

  const filteredServices = useMemo(() => {
    let filtered = services;

    // When searching, search across ALL categories (easier to find by ID/name)
    const q = normalizedQuery.toLowerCase();
    if (q) {
      filtered = filtered.filter((s) => {
        const id = String(s.provider_service_id ?? "");
        const name = String(s.name ?? "");
        const cat = String(s.category ?? "");
        return (
          name.toLowerCase().includes(q) ||
          id.toLowerCase().includes(q) ||
          cat.toLowerCase().includes(q)
        );
      });
      // PERFORMANCE: Limit to 50 results in dropdown
      return filtered.slice(0, 50);
    }

    // No search -> apply category filter
    if (selectedCategory && selectedCategory !== "all") {
      filtered = filtered.filter((s) => s.category === selectedCategory);
    }

    // PERFORMANCE: Limit dropdown to 50 items max
    return filtered.slice(0, 50);
  }, [services, selectedCategory, normalizedQuery]);

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    return filteredServices.slice(0, 12);
  }, [filteredServices, normalizedQuery]);

  // If user types an exact service number (e.g. 513), auto-select it when unique.
  useEffect(() => {
    const q = normalizedQuery;
    if (!q || q.length < 2) return;
    if (!/^\d+$/.test(q)) return;

    const matches = services.filter((s) => String(s.provider_service_id ?? "") === q);
    if (matches.length === 1) {
      const match = matches[0];
      setSelectedService(match.id);
      setSelectedCategory(match.category || "all");
      setServiceSelectOpen(false);

      // Clear the top search after successful pick and show the selected service section.
      setSearchQuery("");
      requestAnimationFrame(() => {
        serviceSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [normalizedQuery, services]);

  const service = services.find((s) => s.id === selectedService);
  const qty = parseInt(quantity) || 0;
  const totalPrice = service ? (qty / 1000) * Number(service.price) : 0;
  const hasSufficientFunds = (wallet?.balance || 0) >= totalPrice;

  // Auto-select first category and first service when page loads
  useEffect(() => {
    if (services.length === 0) return;
    
    // If URL has preselected service, use that
    if (preselectedServiceId) {
      const preService = services.find(s => s.id === preselectedServiceId);
      if (preService) {
        setSelectedService(preselectedServiceId);
        setSelectedCategory(preService.category);
        return;
      }
    }
    
    // Otherwise, auto-select first category and first service
    if (!selectedService && categories.length > 0) {
      const firstCategory = categories[0];
      setSelectedCategory(firstCategory);
      
      // Find first service in this category
      const firstService = services.find(s => s.category === firstCategory);
      if (firstService) {
        setSelectedService(firstService.id);
      }
    }
  }, [preselectedServiceId, services, categories, selectedService]);

  useEffect(() => {
    if (selectedCategory !== "all" && service && service.category !== selectedCategory) {
      // Auto-select first service in the new category
      const firstInCategory = services.find(s => s.category === selectedCategory);
      setSelectedService(firstInCategory?.id || "");
    }
  }, [selectedCategory, service, services]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    
    // Clear previous states
    setOrderSuccess(null);
    setOrderError(null);
    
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
      setOrderError({
        type: "insufficient_funds",
        message: `Current balance: ${formatCurrency(wallet?.balance || 0)}. Required: ${formatCurrency(totalPrice)}`,
        serviceName: service.name,
        link,
      });
      return;
    }

    // 🚀 OPTIMISTIC UI: Show success INSTANTLY before backend call
    const tempOrderNumber = Math.floor(Date.now() % 1000000);
    const optimisticSuccessData: OrderSuccessData = {
      orderId: `temp-${tempOrderNumber}`,
      orderNumber: tempOrderNumber,
      serviceName: service.name,
      link,
      quantity: qty,
      charge: totalPrice,
      balanceAfter: (wallet?.balance || 0) - totalPrice,
    };
    
    // Show success card IMMEDIATELY (0ms delay)
    setOrderSuccess(optimisticSuccessData);
    
    // Clear form instantly for next order
    const savedLink = link;
    const savedServiceName = service.name;
    setLink("");
    setQuantity("");

    // Fire-and-forget: Process in background
    createOrder.mutateAsync({
      service_id: selectedService,
      link: savedLink,
      quantity: qty,
      price: totalPrice,
      is_drip_feed: false,
    }).then((result) => {
      // Update with real order number when available
      setOrderSuccess({
        ...optimisticSuccessData,
        orderId: result.id,
        orderNumber: result.order_number,
      });
    }).catch((error: unknown) => {
      // Rollback: Hide success, show error
      setOrderSuccess(null);
      
      const errorMessage = error instanceof Error ? error.message : "Order failed";
      
      let errorType: OrderErrorData["type"] = "unknown";
      if (errorMessage.toLowerCase().includes("duplicate") || errorMessage.toLowerCase().includes("already have")) {
        errorType = "duplicate";
      } else if (errorMessage.toLowerCase().includes("declined") || errorMessage.toLowerCase().includes("rejected")) {
        errorType = "declined";
      } else if (errorMessage.toLowerCase().includes("insufficient") || errorMessage.toLowerCase().includes("balance")) {
        errorType = "insufficient_funds";
      } else if (errorMessage.toLowerCase().includes("provider")) {
        errorType = "provider_error";
      }
      
      setOrderError({
        type: errorType,
        message: errorMessage,
        serviceName: savedServiceName,
        link: savedLink,
      });
    });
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
      <div className="max-w-4xl mx-auto pb-8 px-4">
        {/* Order Success Card - Inline */}
        {orderSuccess && (
          <div className="mb-6">
            <OrderSuccessCard
              data={orderSuccess}
              onDismiss={() => setOrderSuccess(null)}
              formatCurrency={formatCurrency}
            />
          </div>
        )}

        {/* Order Error Card - Inline */}
        {orderError && (
          <div className="mb-6">
            <OrderErrorCard
              data={orderError}
              onDismiss={() => setOrderError(null)}
              onRetry={() => {
                setOrderError(null);
                handleSubmit();
              }}
            />
          </div>
        )}

        {/* Search Bar - Soft lavender */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search services..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 h-12 bg-primary/5 border-2 border-primary/15 rounded-full text-base shadow-sm focus:border-primary/40"
          />

          <ServiceSearchAutocomplete
            open={immediateNormalizedQuery.length > 0}
            loading={servicesLoading}
            results={searchResults}
            onPick={(picked) => {
              setSelectedService(picked.id);
              setSelectedCategory(picked.category || "all");
              setServiceSelectOpen(false);
              setSearchQuery("");
              requestAnimationFrame(() => {
                serviceSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
              });
            }}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Category */}
          <div className="space-y-2">
            <Label className="text-base font-bold text-primary flex items-center gap-2 tracking-tight">
              <span className="w-2.5 h-2.5 rounded-full bg-primary"></span>
              Category
            </Label>
            <div className="bg-primary/5 rounded-xl border-2 border-primary/15 shadow-sm">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="h-12 border-0 bg-transparent rounded-xl px-4">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      <span className="flex items-center gap-2">
                        {getCategoryIcon(cat)}
                        {cat}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Service */}
          <div ref={serviceSectionRef} className="space-y-2">
            <Label className="text-base font-bold text-primary flex items-center gap-2 tracking-tight">
              <span className="w-2.5 h-2.5 rounded-full bg-primary"></span>
              Service
            </Label>
            <div className="bg-primary/5 rounded-xl border-2 border-primary/15 shadow-sm">
              <Select
                value={selectedService}
                onValueChange={(val) => {
                  setSelectedService(val);
                  // Auto category switch when selecting a service
                  const selectedSvc = services.find(s => s.id === val);
                  if (selectedSvc?.category) {
                    setSelectedCategory(selectedSvc.category);
                  }
                  setSearchQuery(""); // Clear search after selection
                  setServiceSelectOpen(false);
                }}
                open={serviceSelectOpen}
                onOpenChange={setServiceSelectOpen}
                disabled={servicesLoading}
              >
                <SelectTrigger className="h-auto min-h-12 py-3 border-0 bg-transparent rounded-xl px-4 whitespace-normal text-left">
                  {service ? (
                    <span className="text-sm leading-snug">
                      <span className="font-bold text-primary">{String(service.provider_service_id || "—").replace(/^#/, "")}</span>
                      <span className="text-muted-foreground mx-1">-</span>
                      <span className="break-words">{service.name}</span>
                    </span>
                  ) : (
                    <SelectValue placeholder={servicesLoading ? "Loading..." : "Choose a service..."} />
                  )}
                </SelectTrigger>
                <SelectContent className="max-h-[60vh]">
                  {filteredServices.length === 0 ? (
                    <div className="py-4 text-center text-muted-foreground text-sm">
                      No services found
                    </div>
                  ) : (
                    filteredServices.map((s) => (
                      <SelectItem key={s.id} value={s.id} className="py-2.5 cursor-pointer">
                        <span className="text-sm">
                          <span className="font-bold text-primary">{String(s.provider_service_id || "—").replace(/^#/, "")}</span>
                          <span className="text-muted-foreground mx-1">-</span>
                          <span>{s.name}</span>
                          <span className="text-muted-foreground ml-1">- {formatCurrency(Number(s.price))}/1K</span>
                        </span>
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
              <Label className="text-base font-bold text-primary flex items-center gap-2 tracking-tight">
                <span className="w-2.5 h-2.5 rounded-full bg-primary"></span>
                Description
              </Label>
              
              <div className="bg-primary/5 rounded-xl border-2 border-primary/15 shadow-sm p-4 space-y-3">
                {/* Specs Grid - 2 rows of 3 */}
                <div className="grid grid-cols-3 gap-3">
                  {/* Start Time */}
                  <div className="flex flex-col items-center text-center p-3 bg-primary/8 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-cyan/15 flex items-center justify-center mb-2">
                      <Clock className="w-5 h-5 text-cyan" />
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wide">Start Time</span>
                    <span className="text-sm font-extrabold text-foreground tracking-tight uppercase">
                      {service.start_time || (service.speed === "instant" ? "INSTANT" : "0-1 HR")}
                    </span>
                  </div>
                  
                  {/* Speed */}
                  <div className="flex flex-col items-center text-center p-3 bg-primary/8 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-warning/15 flex items-center justify-center mb-2">
                      <Zap className="w-5 h-5 text-warning" />
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wide">Speed</span>
                    <span className="text-sm font-extrabold text-foreground tracking-tight">{getSpeedText()}</span>
                  </div>
                  
                  {/* Refill */}
                  <div className="flex flex-col items-center text-center p-3 bg-primary/8 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-success/15 flex items-center justify-center mb-2">
                      <RefreshCw className="w-5 h-5 text-success" />
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wide">Refill</span>
                    <span className="text-sm font-extrabold text-foreground tracking-tight uppercase">
                      {service.refill || "No Refill"}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {/* Cancel */}
                  <div className="flex flex-col items-center text-center p-3 bg-primary/8 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-blue/15 flex items-center justify-center mb-2">
                      <XCircle className="w-5 h-5 text-blue" />
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wide">Cancel</span>
                    <span className="text-sm font-extrabold text-foreground tracking-tight uppercase">
                      {service.cancel_allowed || "No"}
                    </span>
                  </div>
                  
                  {/* Drop */}
                  <div className="flex flex-col items-center text-center p-3 bg-primary/8 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-purple/15 flex items-center justify-center mb-2">
                      <TrendingDown className="w-5 h-5 text-purple" />
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wide">Drop</span>
                    <span className="text-sm font-extrabold text-foreground tracking-tight uppercase">
                      {service.drop_type || "Non-Drop"}
                    </span>
                  </div>
                  
                  {/* Quality */}
                  <div className="flex flex-col items-center text-center p-3 bg-primary/8 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-warning/15 flex items-center justify-center mb-2">
                      <Star className="w-5 h-5 text-warning" />
                    </div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wide">Quality</span>
                    <span className="text-sm font-extrabold text-foreground tracking-tight">{getQualityText()}</span>
                  </div>
                </div>

                {/* Read Before Order */}
                <div className="pt-2 border-t border-border">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-warning" />
                    <span className="text-sm font-bold text-foreground tracking-tight">Read before you order:</span>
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
            <Label className="text-base font-bold text-primary flex items-center gap-2 tracking-tight">
              <span className="w-2.5 h-2.5 rounded-full bg-warning"></span>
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
            <Label className="text-base font-bold text-primary flex items-center gap-2 tracking-tight">
              <span className="w-2.5 h-2.5 rounded-full bg-warning"></span>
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
          <Link 
            to="/quick-drip"
            className="rounded-2xl p-4 flex items-center justify-between cursor-pointer bg-primary shadow-lg shadow-primary/25"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-white font-medium text-sm">Want Natural Delivery?</p>
                <p className="text-white/70 text-xs font-normal">Use Quick Drip-Feed for gradual, natural growth</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-white/80" />
          </Link>
        </form>

        {/* Bottom Order Bar */}
        <div className="flex items-center justify-between h-16 px-6 rounded-2xl mt-5 mb-20 lg:mb-0 bg-primary shadow-lg shadow-primary/25">
          {/* Total Section */}
          <div className="flex-shrink-0">
            <p className="text-[10px] text-white/70 font-medium uppercase tracking-wider">TOTAL</p>
            <p className="text-xl font-semibold text-white">{formatCurrency(totalPrice)}</p>
          </div>

          {/* Order Button */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <span className="text-white/40">—</span>
            <Button 
              type="button"
              onPointerDown={(e) => {
                // Prevent mobile "ghost taps" where the fixed bottom-nav receives the click on touchend.
                try {
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                } catch {
                  // ignore
                }
              }}
              onClick={() => handleSubmit()}
              disabled={!hasSufficientFunds || !service || !link || !quantity}
              className="bg-white/20 hover:bg-white/30 text-white font-medium px-6 h-10 rounded-full text-sm gap-2 disabled:opacity-50 min-w-[140px] border border-white/30"
            >
              ORDER NOW
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default NewOrder;
