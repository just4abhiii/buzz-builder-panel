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
import { Loader2, AlertCircle, Search, ChevronRight, Zap } from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { useCreateOrder } from "@/hooks/useOrders";
import { useWallet } from "@/hooks/useWallet";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import WelcomeHeader from "@/components/orders/WelcomeHeader";
import CategoryChips from "@/components/orders/CategoryChips";
import ServiceDetails from "@/components/orders/ServiceDetails";
import RecentOrdersSidebar from "@/components/orders/RecentOrdersSidebar";
import { useSelectedCurrency } from "@/hooks/useProfile";
import { Link } from "react-router-dom";

const NewOrder = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const preselectedServiceId = searchParams.get("service");

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedService, setSelectedService] = useState<string>(preselectedServiceId || "");
  const [serviceSearch, setServiceSearch] = useState("");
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

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <WelcomeHeader />

        <CategoryChips
          categories={categories}
          selectedCategory={selectedCategory}
          onSelect={setSelectedCategory}
        />

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search services..."
                value={serviceSearch}
                onChange={(e) => setServiceSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Category */}
            <div className="p-4 rounded-xl bg-card border border-border">
              <Label className="text-sm font-medium text-foreground mb-2 block">Category</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Service */}
            <div className="p-4 rounded-xl bg-card border border-border">
              <Label className="text-sm font-medium text-foreground mb-2 block">Service</Label>
              <Select value={selectedService} onValueChange={setSelectedService} disabled={servicesLoading}>
                <SelectTrigger className="h-auto min-h-10 py-2">
                  <SelectValue placeholder={servicesLoading ? "Loading..." : "Choose a service..."}>
                    {service && (
                      <span className="flex items-center gap-2 text-left">
                        <Badge variant="secondary" className="text-xs font-mono">
                          {service.provider_service_id || "—"}
                        </Badge>
                        <span className="text-sm truncate">
                          {service.name} - {formatCurrency(Number(service.price))}/1K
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
                      <SelectItem key={s.id} value={s.id} className="py-2.5">
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs font-mono">
                              {s.provider_service_id || "—"}
                            </Badge>
                            <span className="text-xs font-medium text-primary">
                              {formatCurrency(Number(s.price))}/1K
                            </span>
                          </div>
                          <span className="text-sm text-foreground line-clamp-2">
                            {s.name}
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {service && <ServiceDetails service={service} />}

            {/* Link */}
            <div className="p-4 rounded-xl bg-card border border-border">
              <Label htmlFor="link" className="text-sm font-medium text-foreground mb-2 block">Link</Label>
              <Input
                id="link"
                placeholder="Paste your link here (Account must be public)"
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </div>

            {/* Quantity */}
            <div className="p-4 rounded-xl bg-card border border-border">
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="quantity" className="text-sm font-medium text-foreground">Quantity</Label>
                {service && (
                  <span className="text-xs text-muted-foreground">
                    Min: <span className="font-medium text-foreground">{service.min_quantity.toLocaleString()}</span> — Max: <span className="font-medium text-foreground">{service.max_quantity.toLocaleString()}</span>
                  </span>
                )}
              </div>
              <Input
                id="quantity"
                type="number"
                placeholder={service ? `Enter between ${service.min_quantity.toLocaleString()} - ${service.max_quantity.toLocaleString()}` : "Select a service first"}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                min={service?.min_quantity}
                max={service?.max_quantity}
              />
            </div>

            {/* Drip Feed Banner */}
            {service?.drip_feed_enabled && (
              <Link 
                to="/quick-drip" 
                className="flex items-center justify-between p-4 rounded-xl bg-accent/10 border border-accent/30 hover:bg-accent/15"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-accent text-accent-foreground">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Want Natural Delivery?</p>
                    <p className="text-xs text-muted-foreground">Use Quick Drip-Feed for gradual growth</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </Link>
            )}

            {/* Order Button */}
            <Button 
              type="submit"
              onClick={handleSubmit}
              className="w-full h-12"
              disabled={createOrder.isPending || !hasSufficientFunds || !service}
            >
              {createOrder.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <span className="flex items-center gap-3">
                  <span>Place Order</span>
                  <span className="font-bold">{totalPrice > 0 ? formatCurrency(totalPrice) : "—"}</span>
                </span>
              )}
            </Button>

            {!hasSufficientFunds && totalPrice > 0 && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/30">
                <AlertCircle className="w-4 h-4 text-destructive" />
                <p className="text-sm text-destructive">
                  Insufficient balance. Current: {formatCurrency(wallet?.balance || 0)}
                </p>
              </div>
            )}
          </div>

          <div className="hidden lg:block">
            <div className="sticky top-20">
              <RecentOrdersSidebar />
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default NewOrder;
