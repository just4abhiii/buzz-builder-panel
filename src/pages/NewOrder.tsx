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
import { Badge } from "@/components/ui/badge";
import { Loader2, AlertCircle, Clock, Zap, RefreshCw, XCircle, TrendingDown, Star, ChevronRight, AlertTriangle, Search, Wallet, ShoppingCart, Play, ExternalLink, Headphones, Copy, ClipboardCopy } from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { useCreateOrder, useOrders } from "@/hooks/useOrders";
import { useWallet } from "@/hooks/useWallet";
import { toast } from "sonner";
import { useSelectedCurrency, useProfile } from "@/hooks/useProfile";
import { format } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";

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
  const { data: orders = [] } = useOrders();
  const { data: profile } = useProfile();
  const { formatCurrency } = useSelectedCurrency();
  const createOrder = useCreateOrder();

  const recentOrders = orders.slice(0, 10);

  const categories = useMemo(() => {
    const cats = [...new Set(services.map(s => s.category).filter(c => c && c.trim() !== ""))].sort();
    return cats;
  }, [services]);

  // Category chips for quick filter
  const categoryChips = useMemo(() => {
    const chips = [
      { id: "all", label: "All", icon: "✓" },
    ];
    categories.slice(0, 5).forEach(cat => {
      const icon = getCategoryIcon(cat);
      chips.push({ id: cat, label: cat.replace(" Services", "").replace(" -", " -"), icon });
    });
    return chips;
  }, [categories]);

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
  function getCategoryIcon(category: string) {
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
  }

  // Get speed text
  const getSpeedText = () => {
    if (!service) return "—";
    switch (service.speed) {
      case "instant": return "INSTANT";
      case "fast": return "500K / HOUR";
      case "medium": return "100K / HOUR";
      case "slow": return "10K / DAY";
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

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case "completed": return "bg-emerald-500 text-white";
      case "processing": case "in_progress": return "bg-blue-500 text-white";
      case "pending": return "bg-yellow-500 text-black";
      case "canceled": case "cancelled": return "bg-red-500 text-white";
      case "partial": return "bg-orange-500 text-white";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const copyOrderId = (id: string) => {
    navigator.clipboard.writeText(id.slice(0, 7).toUpperCase());
    toast.success("Order ID copied!");
  };

  return (
    <DashboardLayout>
      <div className="flex gap-6 pb-24">
        {/* Main Content */}
        <div className="flex-1 max-w-2xl">
          {/* Welcome Header */}
          <div className="rounded-xl bg-gradient-to-r from-primary to-blue-600 p-4 mb-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-primary-foreground/80 text-sm">Welcome,</p>
                <h2 className="text-xl font-bold text-primary-foreground">
                  {profile?.full_name || "User"}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="bg-white/10 border-white/20 text-white hover:bg-white/20 gap-1.5">
                  <Play className="w-3.5 h-3.5" />
                  Watch Demo
                </Button>
                <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-white" onClick={() => navigate("/wallet")}>
                  Recharge &gt;
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-primary/40 backdrop-blur rounded-lg p-3 flex items-center gap-3">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <Wallet className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-[10px] text-white/70 uppercase tracking-wider">Balance</p>
                  <p className="text-lg font-bold text-white">{formatCurrency(wallet?.balance || 0)}</p>
                </div>
              </div>
              <div className="bg-primary/40 backdrop-blur rounded-lg p-3 flex items-center gap-3">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <ShoppingCart className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-[10px] text-white/70 uppercase tracking-wider">Your Orders</p>
                  <p className="text-lg font-bold text-white">{orders.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            <Button className="bg-primary hover:bg-primary/90 h-11">New Order</Button>
            <Button variant="outline" className="h-11 bg-card border-border hover:bg-muted" disabled>Subscription</Button>
          </div>

          {/* Category Chips */}
          <div className="flex flex-wrap gap-2 mb-4">
            {categoryChips.map(chip => (
              <button
                key={chip.id}
                onClick={() => setSelectedCategory(chip.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2 ${
                  selectedCategory === chip.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border text-foreground hover:border-primary/50"
                }`}
              >
                <span>{chip.icon}</span>
                <span>{chip.label}</span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative mb-5">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 bg-card border-border"
            />
          </div>

          {/* Order Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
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
                        <Badge className="text-xs font-mono bg-primary/20 text-primary border-0 px-2">
                          {service.provider_service_id || "—"}
                        </Badge>
                        <span className="text-sm truncate">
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
                          <Badge className="text-xs font-mono bg-primary/20 text-primary border-0 px-2 shrink-0">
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
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 p-3 rounded-xl bg-card border border-border">
                  <div className="flex flex-col items-center text-center p-2">
                    <Clock className="w-4 h-4 text-primary mb-1" />
                    <span className="text-[9px] text-muted-foreground">Start Time</span>
                    <span className="text-[11px] font-bold text-foreground">
                      {service.speed === "instant" ? "INSTANT" : "0-1 HR"}
                    </span>
                  </div>
                  <div className="flex flex-col items-center text-center p-2">
                    <Zap className="w-4 h-4 text-cyan-400 mb-1" />
                    <span className="text-[9px] text-muted-foreground">Speed</span>
                    <span className="text-[11px] font-bold text-foreground">{getSpeedText()}</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-2">
                    <RefreshCw className="w-4 h-4 text-green-400 mb-1" />
                    <span className="text-[9px] text-muted-foreground">Refill</span>
                    <span className="text-[11px] font-bold text-foreground">LIFETIME</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-2">
                    <XCircle className="w-4 h-4 text-primary mb-1" />
                    <span className="text-[9px] text-muted-foreground">Cancel</span>
                    <span className="text-[11px] font-bold text-foreground">YES</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-2">
                    <TrendingDown className="w-4 h-4 text-primary mb-1" />
                    <span className="text-[9px] text-muted-foreground">Drop</span>
                    <span className="text-[11px] font-bold text-foreground">NON-DROP</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-2">
                    <Star className="w-4 h-4 text-yellow-400 mb-1" />
                    <span className="text-[9px] text-muted-foreground">Quality</span>
                    <span className="text-[11px] font-bold text-foreground">{getQualityText()}</span>
                  </div>
                </div>

                {/* Read Before Order */}
                <div className="p-3 rounded-xl bg-card border border-border">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-muted-foreground">Read before you order :</span>
                  </div>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    <li>• Real {service.category?.split(" - ")[0] || service.category} engagement.</li>
                    <li>• Use correct link format.</li>
                    <li>• Wrong links are non refundable.</li>
                    <li>• Private accounts not accepted.</li>
                    <li>• Start and speed can be slow sometimes.</li>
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

        {/* Recent Orders Sidebar - Desktop Only */}
        <div className="hidden lg:block w-80 shrink-0">
          <div className="sticky top-4">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider mb-4">
              YOUR RECENT ORDERS
            </h3>
            <ScrollArea className="h-[calc(100vh-180px)]">
              <div className="space-y-3 pr-2">
                {recentOrders.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <ShoppingCart className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No orders yet</p>
                  </div>
                ) : (
                  recentOrders.map((order) => {
                    const orderService = services.find(s => s.id === order.service_id);
                    return (
                      <div key={order.id} className="rounded-xl bg-card border border-border p-4">
                        {/* Header */}
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-muted rounded-lg flex items-center justify-center">
                              <ShoppingCart className="w-4 h-4 text-muted-foreground" />
                            </div>
                            <div>
                              <button 
                                onClick={() => copyOrderId(order.id)}
                                className="font-bold text-foreground hover:text-primary flex items-center gap-1"
                              >
                                {order.id.slice(0, 7).toUpperCase()}
                                <ClipboardCopy className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-foreground">{formatCurrency(order.price)}</p>
                            <Badge className={`text-[10px] px-2 py-0.5 ${getStatusColor(order.status || "pending")}`}>
                              {order.status?.replace("_", " ") || "Pending"}
                            </Badge>
                          </div>
                        </div>

                        {/* Link */}
                        <a 
                          href={order.link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline flex items-center gap-1 mb-2 truncate"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" />
                          <span className="truncate">{order.link.length > 40 ? order.link.slice(0, 40) + "..." : order.link}</span>
                        </a>

                        {/* Quantity & Service */}
                        <div className="flex items-center gap-2 mb-3">
                          <Badge variant="secondary" className="text-xs">
                            {order.quantity.toLocaleString()}
                          </Badge>
                          <span className="text-xs text-muted-foreground truncate">
                            {orderService?.name || "Service"}
                          </span>
                        </div>

                        {/* Support Button */}
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full h-9 gap-2 bg-primary/10 border-primary/30 text-primary hover:bg-primary/20"
                          onClick={() => navigate("/support")}
                        >
                          <Headphones className="w-4 h-4" />
                          Support
                        </Button>

                        {/* Footer */}
                        <div className="mt-3 pt-3 border-t border-border">
                          <p className="text-[10px] text-muted-foreground mb-2">
                            Ordered: {format(new Date(order.created_at), "dd MMMM yyyy - hh:mm a")}
                          </p>
                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div>
                              <p className="text-[10px] text-muted-foreground">Start Count</p>
                              <p className="text-xs font-bold text-foreground">{order.start_count || 0}</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-muted-foreground">Remains</p>
                              <p className="text-xs font-bold text-foreground">{order.remains || 0}</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-muted-foreground">End Count</p>
                              <p className="text-xs font-bold text-foreground">{(order.start_count || 0) + order.quantity}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </ScrollArea>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default NewOrder;
