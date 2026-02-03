import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Zap, Clock, ArrowRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface ServiceCardProps {
  id: string;
  serviceNumber?: string | number;
  name: string;
  category: string;
  price: number;
  minQty: number;
  maxQty: number;
  description?: string;
  speed?: "slow" | "medium" | "fast" | "instant";
  quality?: "standard" | "premium" | "ultra" | "high" | "low";
  dripFeed?: boolean;
  onOrder?: () => void;
}

const speedConfig = {
  slow: { 
    class: "bg-warning/15 text-warning border-warning/40", 
    label: "Slow" 
  },
  medium: { 
    class: "bg-primary/15 text-primary border-primary/40", 
    label: "Medium" 
  },
  fast: { 
    class: "bg-success/15 text-success border-success/40", 
    label: "Fast" 
  },
  instant: { 
    class: "bg-accent/15 text-accent border-accent/40", 
    label: "Instant" 
  },
};

const qualityConfig: Record<string, { class: string; icon: string } | null> = {
  low: null,
  standard: null,
  high: { class: "bg-gradient-to-r from-blue-500/15 to-cyan-500/15 text-blue-600 border-blue-500/40", icon: "✨" },
  premium: { class: "bg-gradient-to-r from-amber-500/15 to-orange-500/15 text-amber-600 border-amber-500/40", icon: "⭐" },
  ultra: { class: "bg-gradient-to-r from-violet-500/15 to-purple-500/15 text-violet-600 border-violet-500/40", icon: "💎" },
};

const ServiceCard = ({
  id,
  serviceNumber,
  name,
  category,
  price,
  minQty,
  maxQty,
  description,
  speed = "medium",
  quality = "standard",
  dripFeed = false,
  onOrder,
}: ServiceCardProps) => {
  const handleCardClick = () => {
    if (onOrder) {
      onOrder();
    }
  };

  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onOrder) {
      onOrder();
    }
  };

  const speedInfo = speedConfig[speed];
  const qualityInfo = qualityConfig[quality];

  return (
    <div
      onClick={handleCardClick}
      className={cn(
        "group relative bg-card rounded-2xl border-2 border-primary/30 p-4 sm:p-5 cursor-pointer transition-all duration-300 touch-manipulation overflow-hidden",
        "hover:border-primary/60 hover:shadow-xl hover:-translate-y-1",
        "bg-gradient-to-b from-card to-secondary/20",
        "shadow-[0_2px_12px_hsl(var(--primary)/0.08)]",
        quality === "premium" && "border-amber-500/40 hover:border-amber-500/60",
        quality === "ultra" && "border-violet-500/40 hover:border-violet-500/60"
      )}
    >
      {/* Premium/Ultra Glow Effect */}
      {quality !== "standard" && (
        <div className={cn(
          "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none",
          quality === "premium" && "bg-gradient-to-br from-amber-500/10 to-transparent",
          quality === "ultra" && "bg-gradient-to-br from-violet-500/10 to-transparent"
        )} />
      )}

      {/* Category Label */}
      <div className="flex items-center gap-2 mb-2">
        <p className="text-[10px] sm:text-xs font-bold text-primary uppercase tracking-wider truncate">
          {category}
        </p>
        {qualityInfo && (
          <span className="text-xs">{qualityInfo.icon}</span>
        )}
      </div>

      {/* Service Name & ID Row */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="text-sm sm:text-base font-medium text-foreground/80 leading-snug line-clamp-2 group-hover:text-primary transition-colors flex-1 min-w-0">
          {name}
        </h3>
        {serviceNumber && (
          <Badge variant="outline" className="text-[9px] sm:text-[10px] font-mono font-bold bg-muted/80 border-border px-1.5 py-0.5 shrink-0">
            {serviceNumber}
          </Badge>
        )}
      </div>

      {/* Speed & Drip Badges */}
      <div className="flex items-center gap-1.5 mb-3 flex-wrap">
        <Badge variant="outline" className={cn("text-[9px] sm:text-[10px] font-bold px-2 py-0.5", speedInfo.class)}>
          <Zap className="w-3 h-3 mr-0.5" />
          {speedInfo.label}
        </Badge>
        {dripFeed && (
          <Badge variant="outline" className="text-[9px] sm:text-[10px] font-bold px-2 py-0.5 bg-accent/15 text-accent border-accent/40">
            <Clock className="w-3 h-3 mr-0.5" />
            Drip
          </Badge>
        )}
        {qualityInfo && (
          <Badge variant="outline" className={cn("text-[9px] sm:text-[10px] font-bold px-2 py-0.5", qualityInfo.class)}>
            <Sparkles className="w-3 h-3 mr-0.5" />
            {quality}
          </Badge>
        )}
      </div>

      {/* Quantity Range */}
      <p className="text-[10px] sm:text-xs text-muted-foreground mb-3 sm:mb-4">
        <span className="font-medium">Qty:</span>{" "}
        <span className="font-semibold text-foreground">
          {minQty.toLocaleString()} - {maxQty.toLocaleString()}
        </span>
      </p>

      {/* Price & Order Button */}
      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xl sm:text-2xl font-display font-extrabold text-primary leading-none">
            ${price.toFixed(4)}
          </p>
          <p className="text-[9px] sm:text-[10px] text-muted-foreground font-medium mt-0.5">per 1000</p>
        </div>
        <button
          onClick={handleButtonClick}
          className={cn(
            "flex items-center gap-1.5 font-bold text-[11px] sm:text-xs px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl shadow-lg transition-all duration-300 touch-manipulation min-h-[36px] sm:min-h-[40px]",
            "gradient-indigo-purple text-white",
            "hover:shadow-xl hover:scale-105 hover:-translate-y-0.5",
            "shadow-[0_4px_14px_hsl(250_85%_48%/0.35)]"
          )}
        >
          <ShoppingCart className="w-4 h-4" />
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default ServiceCard;
