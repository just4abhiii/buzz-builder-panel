import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Zap,
  Clock,
  ArrowRight,
  Loader2,
  SlidersHorizontal,
  ShoppingCart,
  X,
} from "lucide-react";
import { getServiceDisplayId, useServices } from "@/hooks/useServices";
import { cn } from "@/lib/utils";
import CategoryTabs, { matchServiceToPlatform } from "@/components/services/CategoryTabs";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";

const speedColors = {
  slow: "bg-warning/15 text-warning border-warning/30",
  medium: "bg-primary/15 text-primary border-primary/30",
  fast: "bg-success/15 text-success border-success/30",
  instant: "bg-accent/15 text-accent border-accent/30",
};

const PublicServices = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [filterDripFeed, setFilterDripFeed] = useState(false);
  const [filterQuality, setFilterQuality] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();
  
  const { data: services = [], isLoading } = useServices();

  // Calculate service counts per platform
  const serviceCounts = useMemo(() => {
    const counts: Record<string, number> = { all: services.length };
    
    services.forEach((service) => {
      const platform = matchServiceToPlatform(service.category);
      counts[platform] = (counts[platform] || 0) + 1;
    });
    
    return counts;
  }, [services]);

  // Filter and sort services
  const filteredServices = useMemo(() => {
    let result = services.filter((service) => {
      const servicePlatform = matchServiceToPlatform(service.category);
      const matchesCategory = activeCategory === "all" || servicePlatform === activeCategory;
      
      const q = searchQuery.trim().replace(/^#/, "").toLowerCase();
      const matchesSearch =
        q === "" ||
        service.name.toLowerCase().includes(q) ||
        service.category.toLowerCase().includes(q) ||
        getServiceDisplayId(service).toLowerCase().includes(q) ||
        (service.description?.toLowerCase().includes(q) ?? false);
      
      const matchesDripFeed = !filterDripFeed || service.drip_feed_enabled;
      const matchesQuality = filterQuality.length === 0 || filterQuality.includes(service.quality || "standard");
      
      return matchesCategory && matchesSearch && matchesDripFeed && matchesQuality;
    });

    result = [...result].sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return Number(a.price) - Number(b.price);
        case "price-high":
          return Number(b.price) - Number(a.price);
        case "name":
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return result;
  }, [services, activeCategory, searchQuery, sortBy, filterDripFeed, filterQuality]);

  const handleOrder = (serviceId: string) => {
    navigate(`/order?service=${serviceId}`);
  };

  const hasActiveFilters = filterDripFeed || filterQuality.length > 0 || sortBy !== "name";

  const clearFilters = () => {
    setSortBy("name");
    setFilterDripFeed(false);
    setFilterQuality([]);
  };

  return (
    <div className="min-h-screen bg-background pb-20 lg:pb-0">
      <Navbar />

      {/* Main Content */}
      <section className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10 h-12 text-base bg-card border-2 border-border rounded-xl"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filters Button */}
          <Sheet open={showFilters} onOpenChange={setShowFilters}>
            <SheetTrigger asChild>
              <Button 
                variant="outline" 
                className={`w-full h-12 gap-2 border-2 rounded-xl text-base font-medium mb-4 ${hasActiveFilters ? 'border-primary text-primary' : ''}`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
                {hasActiveFilters && (
                  <span className="w-2 h-2 rounded-full bg-primary" />
                )}
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <SheetHeader>
                <SheetTitle className="flex items-center justify-between">
                  Filters
                  {hasActiveFilters && (
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                      Clear all
                    </Button>
                  )}
                </SheetTitle>
              </SheetHeader>
              
              <div className="space-y-6 mt-6">
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Sort By</Label>
                  <RadioGroup value={sortBy} onValueChange={setSortBy}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="name" id="sort-name-pub" />
                      <Label htmlFor="sort-name-pub" className="font-normal cursor-pointer">Name (A-Z)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="price-low" id="sort-price-low-pub" />
                      <Label htmlFor="sort-price-low-pub" className="font-normal cursor-pointer">Price: Low to High</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="price-high" id="sort-price-high-pub" />
                      <Label htmlFor="sort-price-high-pub" className="font-normal cursor-pointer">Price: High to Low</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Quality</Label>
                  <div className="space-y-2">
                    {["standard", "premium", "ultra"].map((quality) => (
                      <div key={quality} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`quality-${quality}-pub`}
                          checked={filterQuality.includes(quality)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setFilterQuality([...filterQuality, quality]);
                            } else {
                              setFilterQuality(filterQuality.filter(q => q !== quality));
                            }
                          }}
                        />
                        <Label htmlFor={`quality-${quality}-pub`} className="font-normal cursor-pointer capitalize">
                          {quality}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Features</Label>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="drip-feed-pub"
                      checked={filterDripFeed}
                      onCheckedChange={(checked) => setFilterDripFeed(checked === true)}
                    />
                    <Label htmlFor="drip-feed-pub" className="font-normal cursor-pointer">
                      Drip Feed Available
                    </Label>
                  </div>
                </div>

                <Button className="w-full" onClick={() => setShowFilters(false)}>
                  Apply Filters
                </Button>
              </div>
            </SheetContent>
          </Sheet>

          {/* Category Chips */}
          <CategoryTabs
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            serviceCounts={serviceCounts}
          />

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          )}

          {/* Services List - Card Layout */}
          {!isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              {filteredServices.map((service) => (
                <div
                  key={service.id}
                  onClick={() => handleOrder(service.id)}
                  className="group relative bg-card rounded-2xl border border-primary/20 hover:border-primary/40 hover:shadow-lg p-5 cursor-pointer transition-all duration-200 active:scale-[0.98] touch-manipulation overflow-hidden"
                >
                  {/* Left accent bar */}
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary via-purple to-pink rounded-l-2xl" />
                  
                  {/* Category Label */}
                  <p className="text-xs font-bold text-primary uppercase tracking-wider mb-2 pl-3">
                    {service.category}
                  </p>

                  {/* Service Name & ID Row */}
                  <div className="flex items-start justify-between gap-2 mb-3 pl-3">
                    <h3 className="text-base font-bold text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                      {service.name}
                    </h3>
                    {getServiceDisplayId(service) !== "—" && (
                      <Badge variant="outline" className="text-[10px] font-mono font-bold bg-primary/10 border-primary/30 text-primary px-2 py-0.5 shrink-0">
                        #{getServiceDisplayId(service)}
                      </Badge>
                    )}
                  </div>

                  {/* Speed & Drip Badges */}
                  <div className="flex items-center gap-2 mb-3 pl-3">
                    <Badge variant="outline" className="text-xs font-semibold px-2.5 py-1 bg-primary/10 text-primary border-primary/30">
                      <Zap className="w-3 h-3 mr-1" />
                      {service.speed || "medium"}
                    </Badge>
                    {service.drip_feed_enabled && (
                      <Badge variant="outline" className="text-xs font-semibold px-2.5 py-1 bg-pink/10 text-pink border-pink/30">
                        <Clock className="w-3 h-3 mr-1" />
                        Drip
                      </Badge>
                    )}
                  </div>

                  {/* Quantity Range */}
                  <p className="text-sm text-muted-foreground mb-4 pl-3">
                    <span className="font-medium">Qty:</span>{" "}
                    <span className="font-semibold text-foreground">
                      {service.min_quantity.toLocaleString()} - {service.max_quantity.toLocaleString()}
                    </span>
                  </p>

                  {/* Price & Order Button */}
                  <div className="flex items-end justify-between pl-3">
                    <div>
                      <p className="text-2xl font-extrabold text-primary leading-none">
                        ₹{Number(service.price).toFixed(4)}
                      </p>
                      <p className="text-xs text-muted-foreground font-medium mt-1">per 1000</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOrder(service.id);
                      }}
                      className="flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-sm px-4 py-2.5 rounded-full shadow-lg shadow-primary/25 transition-all duration-200"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && filteredServices.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                No services found matching your criteria.
              </p>
              {hasActiveFilters && (
                <Button variant="outline" onClick={clearFilters}>
                  Clear Filters
                </Button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-gradient-to-r from-primary/5 to-accent/5 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground mb-4">
            Ready to Grow Your Social Media?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
            Create a free account and start placing orders in minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="hero" size="lg" asChild>
              <Link to="/register">
                Get Started Free
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </div>
  );
};

export default PublicServices;
