import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import ServiceCard from "@/components/services/ServiceCard";
import CategoryTabs from "@/components/services/CategoryTabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Filter, SlidersHorizontal } from "lucide-react";
import { motion } from "framer-motion";

const mockServices = [
  {
    id: 1,
    name: "Instagram Followers [Real & Active]",
    category: "Instagram",
    price: 0.99,
    minQty: 100,
    maxQty: 100000,
    description: "High quality real followers with profiles. No drop guarantee.",
    speed: "fast" as const,
    quality: "premium" as const,
    dripFeed: true,
  },
  {
    id: 2,
    name: "Instagram Likes [Instant]",
    category: "Instagram",
    price: 0.45,
    minQty: 50,
    maxQty: 50000,
    description: "Fast delivery likes from real accounts.",
    speed: "instant" as const,
    quality: "standard" as const,
    dripFeed: false,
  },
  {
    id: 3,
    name: "YouTube Views [Retention 60%+]",
    category: "YouTube",
    price: 1.25,
    minQty: 500,
    maxQty: 1000000,
    description: "High retention views with 60%+ watch time average.",
    speed: "medium" as const,
    quality: "ultra" as const,
    dripFeed: true,
  },
  {
    id: 4,
    name: "YouTube Subscribers [Non-Drop]",
    category: "YouTube",
    price: 2.50,
    minQty: 100,
    maxQty: 50000,
    description: "Permanent subscribers that won't unsubscribe.",
    speed: "slow" as const,
    quality: "premium" as const,
    dripFeed: true,
  },
  {
    id: 5,
    name: "TikTok Followers [HQ]",
    category: "TikTok",
    price: 0.75,
    minQty: 100,
    maxQty: 100000,
    description: "High quality followers with complete profiles.",
    speed: "fast" as const,
    quality: "premium" as const,
    dripFeed: true,
  },
  {
    id: 6,
    name: "TikTok Likes [Instant]",
    category: "TikTok",
    price: 0.35,
    minQty: 100,
    maxQty: 500000,
    description: "Super fast likes delivery within minutes.",
    speed: "instant" as const,
    quality: "standard" as const,
    dripFeed: false,
  },
  {
    id: 7,
    name: "Twitter Followers [Real]",
    category: "Twitter",
    price: 1.10,
    minQty: 100,
    maxQty: 50000,
    description: "Real looking followers with bios and tweets.",
    speed: "medium" as const,
    quality: "premium" as const,
    dripFeed: true,
  },
  {
    id: 8,
    name: "Telegram Members [Real]",
    category: "Telegram",
    price: 1.50,
    minQty: 100,
    maxQty: 100000,
    description: "Active members that can interact with your channel.",
    speed: "medium" as const,
    quality: "ultra" as const,
    dripFeed: true,
  },
  {
    id: 9,
    name: "Facebook Page Likes",
    category: "Facebook",
    price: 0.85,
    minQty: 100,
    maxQty: 50000,
    description: "Real page likes from worldwide users.",
    speed: "medium" as const,
    quality: "standard" as const,
    dripFeed: true,
  },
];

const Services = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredServices = mockServices.filter((service) => {
    const matchesCategory =
      activeCategory === "all" ||
      service.category.toLowerCase() === activeCategory;
    const matchesSearch = service.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            Services
          </h1>
          <p className="text-muted-foreground">
            Browse and order from our wide range of SMM services.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search services..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" className="gap-2">
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </Button>
        </div>

        {/* Categories */}
        <CategoryTabs
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        {/* Services Grid */}
        <motion.div
          layout
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filteredServices.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <ServiceCard {...service} />
            </motion.div>
          ))}
        </motion.div>

        {filteredServices.length === 0 && (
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
