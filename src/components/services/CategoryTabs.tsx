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

interface Category {
  id: string;
  name: string;
  icon: React.ReactNode;
  count: number;
}

const categories: Category[] = [
  { id: "all", name: "All", icon: <Globe className="w-4 h-4" />, count: 324 },
  { id: "instagram", name: "Instagram", icon: <Instagram className="w-4 h-4" />, count: 89 },
  { id: "youtube", name: "YouTube", icon: <Youtube className="w-4 h-4" />, count: 67 },
  { id: "tiktok", name: "TikTok", icon: <Music2 className="w-4 h-4" />, count: 54 },
  { id: "twitter", name: "Twitter", icon: <Twitter className="w-4 h-4" />, count: 42 },
  { id: "telegram", name: "Telegram", icon: <MessageCircle className="w-4 h-4" />, count: 38 },
  { id: "facebook", name: "Facebook", icon: <Facebook className="w-4 h-4" />, count: 21 },
  { id: "twitch", name: "Twitch", icon: <Twitch className="w-4 h-4" />, count: 13 },
];

interface CategoryTabsProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

const CategoryTabs = ({ activeCategory, onCategoryChange }: CategoryTabsProps) => {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 -mx-3 px-3 sm:mx-0 sm:px-0 sm:flex-wrap sm:overflow-visible scrollbar-hide">
      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => onCategoryChange(category.id)}
          className={cn(
            "relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 shrink-0 touch-manipulation",
            activeCategory === category.id
              ? "text-primary-foreground"
              : "text-muted-foreground hover:bg-secondary hover:text-foreground active:scale-[0.98]"
          )}
        >
          {activeCategory === category.id && (
            <motion.div
              layoutId="activeCategory"
              className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-lg"
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
          <span className="relative z-10 flex items-center gap-1.5 sm:gap-2">
            {category.icon}
            <span>{category.name}</span>
          </span>
        </button>
      ))}
    </div>
  );
};

export default CategoryTabs;
