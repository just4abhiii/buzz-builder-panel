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
  Linkedin,
  Send,
  Play,
  Radio,
} from "lucide-react";
import { useMemo } from "react";

interface CategoryConfig {
  id: string;
  name: string;
  icon: React.ReactNode;
  keywords: string[]; // Keywords to match in service category
  color: string;
}

// Platform configurations with brand colors and matching keywords
const platformConfigs: CategoryConfig[] = [
  { 
    id: "all", 
    name: "All", 
    icon: <Globe className="w-4 h-4" />, 
    keywords: [],
    color: "from-primary to-accent"
  },
  { 
    id: "instagram", 
    name: "Instagram", 
    icon: <Instagram className="w-4 h-4" />, 
    keywords: ["instagram", "ig", "insta"],
    color: "from-pink-500 via-purple-500 to-orange-400"
  },
  { 
    id: "youtube", 
    name: "YouTube", 
    icon: <Youtube className="w-4 h-4" />, 
    keywords: ["youtube", "yt"],
    color: "from-red-600 to-red-500"
  },
  { 
    id: "tiktok", 
    name: "TikTok", 
    icon: <Music2 className="w-4 h-4" />, 
    keywords: ["tiktok", "tik tok", "tt"],
    color: "from-cyan-400 via-black to-pink-500"
  },
  { 
    id: "twitter", 
    name: "Twitter/X", 
    icon: <Twitter className="w-4 h-4" />, 
    keywords: ["twitter", "x.com", "tweet"],
    color: "from-slate-900 to-slate-800"
  },
  { 
    id: "telegram", 
    name: "Telegram", 
    icon: <Send className="w-4 h-4" />, 
    keywords: ["telegram", "tg"],
    color: "from-blue-500 to-blue-400"
  },
  { 
    id: "facebook", 
    name: "Facebook", 
    icon: <Facebook className="w-4 h-4" />, 
    keywords: ["facebook", "fb"],
    color: "from-blue-600 to-blue-500"
  },
  { 
    id: "twitch", 
    name: "Twitch", 
    icon: <Twitch className="w-4 h-4" />, 
    keywords: ["twitch"],
    color: "from-purple-600 to-purple-500"
  },
  { 
    id: "spotify", 
    name: "Spotify", 
    icon: <Radio className="w-4 h-4" />, 
    keywords: ["spotify"],
    color: "from-green-600 to-green-500"
  },
  { 
    id: "linkedin", 
    name: "LinkedIn", 
    icon: <Linkedin className="w-4 h-4" />, 
    keywords: ["linkedin"],
    color: "from-blue-700 to-blue-600"
  },
];

interface CategoryTabsProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  serviceCounts?: Record<string, number>;
}

const CategoryTabs = ({ activeCategory, onCategoryChange, serviceCounts }: CategoryTabsProps) => {
  // Filter to only show platforms that have services
  const visibleCategories = useMemo(() => {
    if (!serviceCounts) return platformConfigs;
    
    return platformConfigs.filter(config => {
      if (config.id === "all") return true;
      const count = serviceCounts[config.id] || 0;
      return count > 0;
    });
  }, [serviceCounts]);

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 -mx-3 px-3 sm:mx-0 sm:px-0 sm:flex-wrap sm:overflow-visible scrollbar-hide">
      {visibleCategories.map((category) => {
        const isActive = activeCategory === category.id;
        const count = serviceCounts?.[category.id] || 0;
        
        return (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={cn(
              "relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 shrink-0 touch-manipulation",
              isActive
                ? "text-white border-transparent shadow-lg"
                : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground active:scale-[0.97] border-2 border-border/40 bg-card/80 backdrop-blur-sm"
            )}
          >
            {isActive && (
              <motion.div
                layoutId="activeCategory"
                className={cn(
                  "absolute inset-0 bg-gradient-to-r rounded-xl shadow-lg",
                  category.color
                )}
                style={{
                  boxShadow: `0 8px 24px hsl(var(--primary) / 0.3)`,
                }}
                transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5 sm:gap-2">
              {!isActive && (
                <span className={cn(
                  "w-7 h-7 rounded-lg flex items-center justify-center bg-gradient-to-r shadow-md",
                  category.color
                )}>
                  <span className="text-white">{category.icon}</span>
                </span>
              )}
              {isActive && (
                <span className="w-5 h-5 flex items-center justify-center">
                  {category.icon}
                </span>
              )}
              <span>{category.name}</span>
              {serviceCounts && category.id !== "all" && count > 0 && (
                <span className={cn(
                  "text-[10px] px-2 py-0.5 rounded-full font-bold",
                  isActive ? "bg-white/25" : "bg-muted/80"
                )}>
                  {count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
};

// Helper function to match service category to platform
export const matchServiceToPlatform = (serviceCategory: string): string => {
  const categoryLower = serviceCategory.toLowerCase();
  
  for (const platform of platformConfigs) {
    if (platform.id === "all") continue;
    
    for (const keyword of platform.keywords) {
      if (categoryLower.includes(keyword)) {
        return platform.id;
      }
    }
  }
  
  return "other";
};

export { platformConfigs };
export default CategoryTabs;
