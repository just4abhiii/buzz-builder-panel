import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ServiceCard from "@/components/services/ServiceCard";
import CategoryTabs, { matchServiceToPlatform } from "@/components/services/CategoryTabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, Loader2, X } from "lucide-react";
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

  const handleOrder = (serviceId: string) => {
    navigate(`/dashboard/new-order?service=${serviceId}`);
  };

  const hasActiveFilters = filterDripFeed || filterQuality.length > 0 || sortBy !== "name";

  const clearFilters = () => {
    setSortBy("name");
    setFilterDripFeed(false);
    setFilterQuality([]);
  };

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
            Services
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Browse and order from our wide range of SMM services.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 sm:h-10 text-base sm:text-sm touch-manipulation"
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
          
          <Sheet open={showFilters} onOpenChange={setShowFilters}>
            <SheetTrigger asChild>
              <Button 
                variant="outline" 
                className={`gap-2 h-11 sm:h-10 touch-manipulation ${hasActiveFilters ? 'border-primary text-primary' : ''}`}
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
        <CategoryTabs
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          serviceCounts={serviceCounts}
        />

        {/* Results Count */}
        {!isLoading && (
          <p className="text-sm text-muted-foreground">
            Showing {filteredServices.length} of {services.length} services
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

        {/* Services Grid */}
        {!isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                id={service.id}
                serviceNumber={service.provider_service_id || undefined}
                name={service.name}
                category={service.category}
                price={Number(service.price)}
                minQty={service.min_quantity}
                maxQty={service.max_quantity}
                description={service.description || undefined}
                speed={service.speed}
                quality={service.quality}
                dripFeed={service.drip_feed_enabled}
                onOrder={() => handleOrder(service.id)}
              />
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
    </DashboardLayout>
  );
};

export default Services;
