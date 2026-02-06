import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useMemo } from "react";
import { platformConfigs } from "./platformConfig";
export { platformConfigs } from "./platformConfig";
export { matchServiceToPlatform } from "./platformMatching";

interface CategoryTabsProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  serviceCounts?: Record<string, number>;
}

const CategoryTabs = ({ activeCategory, onCategoryChange, serviceCounts }: CategoryTabsProps) => {
  const visibleCategories = useMemo(() => {
    if (!serviceCounts) return platformConfigs;

    return platformConfigs.filter((config) => {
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
                ? "text-primary-foreground border-transparent shadow-lg"
                : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground active:scale-[0.97] border-2 border-border/40 bg-card/80 backdrop-blur-sm"
            )}
          >
            {isActive && (
              <motion.div
                layoutId="activeCategory"
                className={cn("absolute inset-0 bg-gradient-to-r rounded-xl shadow-lg", category.color)}
                style={{ boxShadow: `0 8px 24px hsl(var(--primary) / 0.3)` }}
                transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
              />
            )}

            <span className="relative z-10 flex items-center gap-1.5 sm:gap-2">
              {!isActive && (
                <span className="w-7 h-7 rounded-lg flex items-center justify-center bg-card border border-border/40 shadow-sm">
                  <span className={category.iconColor}>{category.icon}</span>
                </span>
              )}

              {isActive && (
                <span className={cn("w-5 h-5 flex items-center justify-center", category.id === "all" ? "text-primary-foreground" : category.iconColor)}>
                  {category.icon}
                </span>
              )}

              <span>{category.name}</span>

              {serviceCounts && category.id !== "all" && count > 0 && (
                <span
                  className={cn(
                    "text-[10px] px-2 py-0.5 rounded-full font-bold",
                    isActive ? "bg-background/20" : "bg-muted/80"
                  )}
                >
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

export default CategoryTabs;
