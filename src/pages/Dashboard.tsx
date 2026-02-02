import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import CategoryChips from "@/components/orders/CategoryChips";
import WelcomeHeader from "@/components/orders/WelcomeHeader";
import { useServices } from "@/hooks/useServices";

const Dashboard = () => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const { data: services = [] } = useServices();

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = [...new Set(services.map(s => s.category).filter(c => c && c.trim() !== ""))].sort();
    return cats;
  }, [services]);

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    // Navigate to new order page with selected category
    navigate(`/dashboard/new-order${category !== "all" ? `?category=${encodeURIComponent(category)}` : ""}`);
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Welcome Header with Stats */}
        <WelcomeHeader />

        {/* Platform Category Chips */}
        <CategoryChips
          categories={categories}
          selectedCategory={selectedCategory}
          onSelect={handleCategorySelect}
        />

        {/* Quick Actions or Content */}
        <div className="text-center py-8">
          <p className="text-muted-foreground text-sm">Select a platform to start ordering</p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
