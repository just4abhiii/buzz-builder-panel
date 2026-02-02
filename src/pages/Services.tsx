import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import CategoryTabs, { matchServiceToPlatform } from "@/components/services/CategoryTabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, SlidersHorizontal, Loader2, X, Droplets } from "lucide-react";
import { useServices } from "@/hooks/useServices";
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
import { cn } from "@/lib/utils";

const Services = () => {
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
      // Category filter using platform matching
      const servicePlatform = matchServiceToPlatform(service.category);
      const matchesCategory = activeCategory === "all" || servicePlatform === activeCategory;
      
      // Search filter
      const matchesSearch = 
        service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        service.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (service.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
      
      // Drip feed filter
      const matchesDripFeed = !filterDripFeed || service.drip_feed_enabled;
      
      // Quality filter
      const matchesQuality = filterQuality.length === 0 || filterQuality.includes(service.quality || "standard");
      
      return matchesCategory && matchesSearch && matchesDripFeed && matchesQuality;
    });

    // Sort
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

  // Group services by category
  const groupedServices = useMemo(() => {
    const groups: Record<string, typeof filteredServices> = {};
    
    filteredServices.forEach((service) => {
      const category = service.category || "Other";
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(service);
    });
    
    // Sort categories alphabetically
    const sortedGroups = Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
    return sortedGroups;
  }, [filteredServices]);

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
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center px-4">
          <Badge variant="outline" className="mb-3 text-primary border-primary/30 bg-primary/5">
            {services.length}+ Premium Services
          </Badge>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-display font-bold text-foreground mb-2">
            Our Services
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto">
            Browse our complete catalog of SMM services. Best prices with instant delivery.
          </p>
        </div>

        {/* Search */}
        <div className="flex flex-col sm:flex-row gap-3 px-2 sm:px-0">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 sm:h-11 text-base rounded-xl border-2 border-border/60 focus-visible:border-primary bg-card shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          
          <Sheet open={showFilters} onOpenChange={setShowFilters}>
            <SheetTrigger asChild>
              <Button 
                variant="outline" 
                className={cn(
                  "gap-2 h-12 sm:h-11 px-5 rounded-xl border-2 touch-manipulation",
                  hasActiveFilters ? 'border-primary text-primary bg-primary/5' : 'border-border/60'
                )}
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
                {/* Sort By */}
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Sort By</Label>
                  <RadioGroup value={sortBy} onValueChange={setSortBy}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="name" id="sort-name" />
                      <Label htmlFor="sort-name" className="font-normal cursor-pointer">Name (A-Z)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="price-low" id="sort-price-low" />
                      <Label htmlFor="sort-price-low" className="font-normal cursor-pointer">Price: Low to High</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="price-high" id="sort-price-high" />
                      <Label htmlFor="sort-price-high" className="font-normal cursor-pointer">Price: High to Low</Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Quality Filter */}
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Quality</Label>
                  <div className="space-y-2">
                    {["standard", "premium", "ultra"].map((quality) => (
                      <div key={quality} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`quality-${quality}`}
                          checked={filterQuality.includes(quality)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setFilterQuality([...filterQuality, quality]);
                            } else {
                              setFilterQuality(filterQuality.filter(q => q !== quality));
                            }
                          }}
                        />
                        <Label htmlFor={`quality-${quality}`} className="font-normal cursor-pointer capitalize">
                          {quality}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Drip Feed Filter */}
                <div className="space-y-3">
                  <Label className="text-sm font-semibold">Features</Label>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="drip-feed"
                      checked={filterDripFeed}
                      onCheckedChange={(checked) => setFilterDripFeed(checked === true)}
                    />
                    <Label htmlFor="drip-feed" className="font-normal cursor-pointer">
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
        </div>

        {/* Categories */}
        <div className="px-2 sm:px-0">
          <CategoryTabs
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            serviceCounts={serviceCounts}
          />
        </div>

        {/* Results Count */}
        {!isLoading && (
          <p className="text-sm text-muted-foreground px-2 sm:px-0">
            {filteredServices.length} services
            {activeCategory !== "all" && ` in ${activeCategory}`}
            {searchQuery && ` matching "${searchQuery}"`}
          </p>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {/* Services Grouped by Category */}
        {!isLoading && groupedServices.length > 0 && (
          <div className="space-y-6 px-2 sm:px-0">
            {groupedServices.map(([category, categoryServices]) => (
              <div key={category} className="space-y-3">
                {/* Category Header */}
                <div className="flex items-center gap-3">
                  <h2 className="text-lg sm:text-xl font-display font-bold text-foreground">
                    {category}
                  </h2>
                  <Badge variant="outline" className="text-xs font-medium bg-muted/50">
                    {categoryServices.length} services
                  </Badge>
                </div>
                
                {/* Category Table Card */}
                <div className="bg-card rounded-2xl border-2 border-border/60 overflow-hidden shadow-sm">
                  {/* Table Header */}
                  <div className="grid grid-cols-[1fr_auto_auto_auto] sm:grid-cols-[1fr_100px_80px_80px] gap-2 sm:gap-4 px-3 sm:px-5 py-3 bg-muted/50 border-b-2 border-border/60">
                    <span className="text-xs sm:text-sm font-semibold text-muted-foreground">Service</span>
                    <span className="text-xs sm:text-sm font-semibold text-muted-foreground text-right">Price/1K</span>
                    <span className="text-xs sm:text-sm font-semibold text-muted-foreground text-right">Min</span>
                    <span className="text-xs sm:text-sm font-semibold text-muted-foreground text-right">Max</span>
                  </div>
                  
                  {/* Table Rows */}
                  <div className="divide-y-2 divide-border/40">
                    {categoryServices.map((service) => (
                      <div
                        key={service.id}
                        onClick={() => handleOrder(service.id)}
                        className="grid grid-cols-[1fr_auto_auto_auto] sm:grid-cols-[1fr_100px_80px_80px] gap-2 sm:gap-4 px-3 sm:px-5 py-4 hover:bg-primary/5 cursor-pointer transition-colors active:bg-primary/10 touch-manipulation group"
                      >
                        {/* Service Name & Drip Feed Badge */}
                        <div className="min-w-0">
                          <h3 className="text-sm sm:text-base font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                            {service.name}
                          </h3>
                          {service.drip_feed_enabled && (
                            <Badge 
                              variant="outline" 
                              className="mt-1.5 text-[10px] sm:text-xs font-semibold px-2 py-0.5 bg-primary/10 text-primary border-primary/30 gap-1"
                            >
                              <Droplets className="w-3 h-3" />
                              Drip-Feed
                            </Badge>
                          )}
                        </div>
                        
                        {/* Price */}
                        <div className="text-right self-center">
                          <span className="text-sm sm:text-base font-bold text-primary">
                            ${Number(service.price).toFixed(2)}
                          </span>
                        </div>
                        
                        {/* Min */}
                        <div className="text-right self-center">
                          <span className="text-xs sm:text-sm text-muted-foreground font-medium">
                            {service.min_quantity.toLocaleString()}
                          </span>
                        </div>
                        
                        {/* Max */}
                        <div className="text-right self-center">
                          <span className="text-xs sm:text-sm text-muted-foreground font-medium">
                            {service.max_quantity.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && filteredServices.length === 0 && (
          <div className="text-center py-12 bg-card rounded-2xl border-2 border-border/60 mx-2 sm:mx-0">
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
    </DashboardLayout>
  );
};

export default Services;