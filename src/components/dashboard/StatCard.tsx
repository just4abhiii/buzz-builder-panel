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
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={cn(
        "relative overflow-hidden rounded-2xl bg-card p-6 shadow-md border border-border/60 hover:shadow-xl hover:border-primary/20 transition-all duration-300 group",
        className
      )}
    >
      {/* Accent Line */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-primary to-accent opacity-80" />
      
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
          <p className="text-4xl font-display font-bold text-foreground tracking-tight">{value}</p>
          {change && (
            <div
              className={cn(
                "inline-flex items-center gap-1.5 text-sm font-semibold px-2.5 py-1 rounded-lg",
                changeType === "positive" && "text-success bg-success/10",
                changeType === "negative" && "text-destructive bg-destructive/10",
                changeType === "neutral" && "text-muted-foreground bg-muted"
              )}
            >
              {changeType === "positive" && (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 11l5-5m0 0l5 5m-5-5v12" />
                </svg>
              )}
              {changeType === "negative" && (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 13l-5 5m0 0l-5-5m5 5V6" />
                </svg>
              )}
              {change}
            </div>
          )}
        </div>
        <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-accent/10 text-primary group-hover:scale-110 transition-transform duration-300 shadow-inner">
          {icon}
        </div>
      </div>

      {/* Decorative gradient orbs */}
      <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-gradient-to-br from-primary/8 to-accent/8 rounded-full blur-2xl group-hover:opacity-100 opacity-60 transition-opacity" />
      <div className="absolute -top-8 -left-8 w-24 h-24 bg-gradient-to-br from-accent/5 to-primary/5 rounded-full blur-2xl opacity-40" />
    </motion.div>
  );
};

export default StatCard;