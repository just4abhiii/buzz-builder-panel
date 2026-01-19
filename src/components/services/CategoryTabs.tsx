import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
  Instagram,
  Youtube,
  Twitter,
  MessageCircle,
  Music2,
  Facebook,
  Twitch,
  Globe,
} from "lucide-react";
import { useMemo } from "react";

interface CategoryConfig {
  id: string;
  name: string;
  icon: React.ReactNode;
}

const categoryConfig: CategoryConfig[] = [
  { id: "all", name: "All", icon: <Globe className="w-4 h-4" /> },
  { id: "instagram", name: "Instagram", icon: <Instagram className="w-4 h-4" /> },
  { id: "youtube", name: "YouTube", icon: <Youtube className="w-4 h-4" /> },
  { id: "tiktok", name: "TikTok", icon: <Music2 className="w-4 h-4" /> },
  { id: "twitter", name: "Twitter", icon: <Twitter className="w-4 h-4" /> },
  { id: "telegram", name: "Telegram", icon: <MessageCircle className="w-4 h-4" /> },
  { id: "facebook", name: "Facebook", icon: <Facebook className="w-4 h-4" /> },
  { id: "twitch", name: "Twitch", icon: <Twitch className="w-4 h-4" /> },
];

interface CategoryTabsProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  services?: Array<{ category: string }>;
}

const CategoryTabs = ({ activeCategory, onCategoryChange, services = [] }: CategoryTabsProps) => {
  // Calculate real counts from services data
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: services.length };
    
    services.forEach((service) => {
      const cat = service.category?.toLowerCase() || "";
      counts[cat] = (counts[cat] || 0) + 1;
    });
    
    return counts;
  }, [services]);

  // Filter categories to only show those with services (except "all" which always shows)
  const visibleCategories = useMemo(() => {
    return categoryConfig.filter((cat) => {
      if (cat.id === "all") return true;
      return (categoryCounts[cat.id] || 0) > 0;
    });
  }, [categoryCounts]);

  return (
    <div className="flex flex-wrap gap-2">
      {visibleCategories.map((category) => {
        const count = categoryCounts[category.id] || 0;
        
        return (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={cn(
              "relative flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
              activeCategory === category.id
                ? "text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            {activeCategory === category.id && (
              <motion.div
                layoutId="activeCategory"
                className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-lg"
                transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              {category.icon}
              <span className="hidden sm:inline">{category.name}</span>
              <span className="text-xs opacity-70">({count})</span>
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default CategoryTabs;
