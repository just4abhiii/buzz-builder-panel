import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  Search,
  Zap,
  Clock,
  Star,
  ArrowRight,
  Filter,
  Loader2,
} from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { cn } from "@/lib/utils";

const categories = [
  { id: "all", label: "All Services" },
  { id: "instagram", label: "Instagram" },
  { id: "youtube", label: "YouTube" },
  { id: "tiktok", label: "TikTok" },
  { id: "telegram", label: "Telegram" },
  { id: "twitter", label: "Twitter" },
  { id: "facebook", label: "Facebook" },
];

const PublicServices = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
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

  // Group services by category
  const groupedServices = filteredServices.reduce((acc, service) => {
    const category = service.category;
    if (!acc[category]) acc[category] = [];
    acc[category].push(service);
    return acc;
  }, {} as Record<string, typeof services>);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="pt-32 pb-12 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute top-20 -left-40 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <Badge variant="secondary" className="mb-4">
              300+ Premium Services
            </Badge>
            <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
              Our Services
            </h1>
            <p className="text-lg text-muted-foreground">
              Browse our complete catalog of SMM services. Best prices with
              instant delivery.
            </p>
          </motion.div>

          {/* Search & Filter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="max-w-2xl mx-auto mb-8"
          >
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search services..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-14 text-lg rounded-full border-2"
              />
            </div>
          </motion.div>

          {/* Category Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap justify-center gap-2 mb-12"
          >
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={activeCategory === category.id ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveCategory(category.id)}
                className="rounded-full"
              >
                {category.label}
              </Button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Services List */}
      <section className="pb-20">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : Object.keys(groupedServices).length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground">
                No services found matching your criteria.
              </p>
            </div>
          ) : (
            <div className="space-y-12">
              {Object.entries(groupedServices).map(
                ([category, categoryServices], categoryIndex) => (
                  <motion.div
                    key={category}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: categoryIndex * 0.1 }}
                  >
                    <h2 className="text-2xl font-display font-bold text-foreground mb-6 flex items-center gap-2">
                      {category}
                      <Badge variant="secondary" className="font-normal">
                        {categoryServices.length} services
                      </Badge>
                    </h2>

                    <div className="rounded-xl border border-border overflow-hidden bg-card">
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="bg-muted/50 border-b border-border">
                              <th className="text-left py-4 px-6 font-medium text-muted-foreground">
                                Service
                              </th>
                              <th className="text-left py-4 px-4 font-medium text-muted-foreground">
                                Price/1K
                              </th>
                              <th className="text-left py-4 px-4 font-medium text-muted-foreground">
                                Min
                              </th>
                              <th className="text-left py-4 px-4 font-medium text-muted-foreground">
                                Max
                              </th>
                              <th className="text-left py-4 px-4 font-medium text-muted-foreground">
                                Speed
                              </th>
                              <th className="text-right py-4 px-6 font-medium text-muted-foreground">
                                Action
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {categoryServices.map((service, index) => (
                              <tr
                                key={service.id}
                                className={cn(
                                  "border-b border-border last:border-0 hover:bg-muted/30 transition-colors",
                                  index % 2 === 0 && "bg-muted/10"
                                )}
                              >
                                <td className="py-4 px-6">
                                  <div className="flex items-center gap-3">
                                    <div>
                                      <p className="font-medium text-foreground">
                                        {service.name}
                                      </p>
                                      <div className="flex items-center gap-2 mt-1">
                                        {service.quality === "premium" && (
                                          <Badge
                                            variant="secondary"
                                            className="text-xs bg-warning/10 text-warning"
                                          >
                                            <Star className="w-3 h-3 mr-1" />
                                            Premium
                                          </Badge>
                                        )}
                                        {service.drip_feed_enabled && (
                                          <Badge
                                            variant="secondary"
                                            className="text-xs bg-primary/10 text-primary"
                                          >
                                            <Zap className="w-3 h-3 mr-1" />
                                            Drip-Feed
                                          </Badge>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-4">
                                  <span className="font-semibold text-primary">
                                    ${Number(service.price).toFixed(2)}
                                  </span>
                                </td>
                                <td className="py-4 px-4 text-muted-foreground">
                                  {service.min_quantity.toLocaleString()}
                                </td>
                                <td className="py-4 px-4 text-muted-foreground">
                                  {service.max_quantity.toLocaleString()}
                                </td>
                                <td className="py-4 px-4">
                                  <Badge
                                    variant="outline"
                                    className={cn(
                                      "capitalize",
                                      service.speed === "instant" &&
                                        "border-success text-success",
                                      service.speed === "fast" &&
                                        "border-primary text-primary",
                                      service.speed === "medium" &&
                                        "border-warning text-warning"
                                    )}
                                  >
                                    <Clock className="w-3 h-3 mr-1" />
                                    {service.speed}
                                  </Badge>
                                </td>
                                <td className="py-4 px-6 text-right">
                                  <Button size="sm" variant="ghost" asChild>
                                    <Link
                                      to={`/dashboard/new-order?service=${service.id}`}
                                    >
                                      Order
                                      <ArrowRight className="w-4 h-4 ml-1" />
                                    </Link>
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </motion.div>
                )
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
    </div>
  );
};

export default PublicServices;
