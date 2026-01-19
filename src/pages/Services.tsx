import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ServiceCard from "@/components/services/ServiceCard";
import CategoryTabs from "@/components/services/CategoryTabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useServices } from "@/hooks/useServices";

const Services = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const { data: services = [], isLoading } = useServices();

  const filteredServices = services.filter((service) => {
    const matchesCategory =
      activeCategory === "all" ||
      service.category.toLowerCase() === activeCategory.toLowerCase();
    const matchesSearch = service.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOrder = (serviceId: string) => {
    navigate(`/dashboard/new-order?service=${serviceId}`);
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
          </div>
          <Button variant="outline" className="gap-2 h-11 sm:h-10 touch-manipulation">
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </Button>
        </div>

        {/* Categories */}
        <CategoryTabs
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {/* Services Grid */}
        {!isLoading && (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4"
          >
            {filteredServices.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ServiceCard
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
              </motion.div>
            ))}
          </motion.div>
        )}

        {!isLoading && filteredServices.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No services found matching your criteria.
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Services;
