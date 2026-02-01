import { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: ReactNode;
  className?: string;
}

const StatCard = ({
  title,
  value,
  change,
  changeType = "neutral",
  icon,
  className,
}: StatCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className={cn(
        "relative overflow-hidden rounded-2xl bg-card p-3 sm:p-5 shadow-sm border border-border/60 hover:shadow-lg hover:border-primary/20 transition-all duration-300 group",
        className
      )}
    >
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-primary to-accent" />
      
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="flex-1 min-w-0 space-y-1.5 sm:space-y-2.5">
          <p className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider truncate">
            {title}
          </p>
          <p className="text-lg sm:text-2xl lg:text-3xl font-display font-bold text-foreground tracking-tight truncate">
            {value}
          </p>
          {change && (
            <div
              className={cn(
                "inline-flex items-center gap-1 text-[10px] sm:text-xs font-semibold px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md",
                changeType === "positive" && "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
                changeType === "negative" && "text-red-600 dark:text-red-400 bg-red-500/10",
                changeType === "neutral" && "text-muted-foreground bg-muted"
              )}
            >
              {changeType === "positive" && (
                <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                </svg>
              )}
              {changeType === "negative" && (
                <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                </svg>
              )}
              <span className="truncate max-w-[60px] sm:max-w-none">{change}</span>
            </div>
          )}
        </div>
        <div className="p-2 sm:p-3 rounded-xl sm:rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-accent/10 text-primary group-hover:scale-110 transition-transform duration-300 shrink-0">
          {icon}
        </div>
      </div>

      {/* Decorative gradient - hidden on mobile for cleaner look */}
      <div className="hidden sm:block absolute -bottom-8 -right-8 w-24 h-24 lg:w-32 lg:h-32 bg-gradient-to-br from-primary/5 to-accent/5 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
    </motion.div>
  );
};

export default StatCard;
