import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: ReactNode;
  className?: string;
  variant?: "primary" | "success" | "warning" | "accent" | "purple" | "cyan";
}

const variantStyles = {
  primary: {
    gradient: "gradient-primary",
    iconBg: "icon-box-primary",
  },
  success: {
    gradient: "gradient-success",
    iconBg: "icon-box-success",
  },
  warning: {
    gradient: "gradient-accent",
    iconBg: "icon-box-warning",
  },
  accent: {
    gradient: "gradient-orange-pink",
    iconBg: "icon-box-accent",
  },
  purple: {
    gradient: "gradient-purple-pink",
    iconBg: "icon-box-purple",
  },
  cyan: {
    gradient: "gradient-cyan-blue",
    iconBg: "icon-box-cyan",
  },
};

const StatCard = ({
  title,
  value,
  change,
  changeType = "neutral",
  icon,
  className,
  variant = "primary",
}: StatCardProps) => {
  const styles = variantStyles[variant];
  
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl bg-card p-3 sm:p-5 shadow-md border border-border/40 hover:shadow-lg transition-all duration-300 group",
        className
      )}
    >
      {/* Top accent line with gradient */}
      <div className={cn("absolute top-0 left-0 right-0 h-1", styles.gradient)} />
      
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="flex-1 min-w-0 space-y-1.5 sm:space-y-2.5">
          <p className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase tracking-wider truncate">
            {title}
          </p>
          <p className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground tracking-tight truncate">
            {value}
          </p>
          {change && (
            <div
              className={cn(
                "inline-flex items-center gap-1 text-[10px] sm:text-xs font-semibold px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg",
                changeType === "positive" && "text-success bg-success/10",
                changeType === "negative" && "text-destructive bg-destructive/10",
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
        <div className={cn("p-2 sm:p-3 rounded-xl sm:rounded-2xl shrink-0 transition-transform duration-300 group-hover:scale-110", styles.iconBg)}>
          {icon}
        </div>
      </div>

      {/* Decorative gradient orb */}
      <div className={cn("hidden sm:block absolute -bottom-8 -right-8 w-24 h-24 lg:w-32 lg:h-32 rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity", styles.gradient)} />
    </div>
  );
};

export default StatCard;
