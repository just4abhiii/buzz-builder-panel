import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Clock, Zap, Sparkles, ArrowRight } from "lucide-react";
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
  quality?: "standard" | "premium" | "ultra";
  dripFeed?: boolean;
  onOrder?: () => void;
}

const speedColors = {
  slow: "bg-warning/15 text-warning border-warning/30",
  medium: "bg-primary/15 text-primary border-primary/30",
  fast: "bg-success/15 text-success border-success/30",
  instant: "bg-accent/15 text-accent border-accent/30",
};

const qualityBadges = {
  standard: "bg-secondary text-secondary-foreground border-border",
  premium: "bg-primary/15 text-primary border-primary/30",
  ultra: "bg-gradient-to-r from-primary to-accent text-primary-foreground border-0",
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

  return (
    <div
      onClick={handleCardClick}
      className="group relative overflow-hidden rounded-xl bg-card border-2 border-border/60 hover:border-primary/50 hover:shadow-xl cursor-pointer transition-all duration-200 active:scale-[0.98] touch-manipulation"
    >
      {/* Top accent gradient */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
      
      <div className="p-3 sm:p-4 lg:p-5">
        {/* Service Number Badge */}
        {serviceNumber && (
          <div className="absolute top-2 right-2 sm:top-3 sm:right-3">
            <Badge variant="outline" className="text-[10px] font-mono font-bold bg-muted/90 border-border px-1.5 py-0.5">
              #{serviceNumber}
            </Badge>
          </div>
        )}

        {/* Header */}
        <div className="mb-2 sm:mb-3 pr-12 sm:pr-16">
          <p className="text-[10px] sm:text-xs font-bold text-primary uppercase tracking-wider mb-1">
            {category}
          </p>
          <h3 className="text-sm sm:text-base font-display font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors duration-200 leading-snug">
            {name}
          </h3>
        </div>

        {/* Stats - Horizontal scroll on mobile */}
        <div className="flex items-center gap-1 sm:gap-1.5 mb-2 sm:mb-3 overflow-x-auto scrollbar-hide -mx-1 px-1">
          <Badge variant="outline" className={cn("text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 shrink-0", speedColors[speed])}>
            <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5" />
            {speed}
          </Badge>
          {dripFeed && (
            <Badge variant="outline" className="text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 shrink-0 bg-accent/15 text-accent border-accent/30">
              <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5" />
              Drip
            </Badge>
          )}
          {quality === "ultra" && (
            <Badge className={cn("text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 shrink-0", qualityBadges[quality])}>
              <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5" />
              Ultra
            </Badge>
          )}
          {quality === "premium" && (
            <Badge variant="outline" className={cn("text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 shrink-0", qualityBadges[quality])}>
              Premium
            </Badge>
          )}
        </div>

        {/* Quantity Range - Compact */}
        <div className="flex items-center gap-1.5 text-[10px] sm:text-xs text-muted-foreground mb-2 sm:mb-3 bg-muted/60 rounded-lg px-2 py-1.5">
          <span className="font-semibold">Qty:</span>
          <span className="font-bold text-foreground">
            {minQty.toLocaleString()} - {maxQty.toLocaleString()}
          </span>
        </div>

        {/* Price & Action - More compact on mobile */}
        <div className="flex items-center justify-between pt-2 sm:pt-3 border-t-2 border-border/60 gap-2">
          <div className="min-w-0">
            <p className="text-lg sm:text-xl lg:text-2xl font-display font-extrabold text-primary leading-none">
              ${price.toFixed(4)}
            </p>
            <p className="text-[9px] sm:text-[10px] text-muted-foreground font-semibold mt-0.5">per 1000</p>
          </div>
          <Button
            onClick={handleButtonClick}
            size="sm"
            className="gap-1 sm:gap-1.5 h-8 sm:h-9 px-3 sm:px-4 text-xs sm:text-sm font-bold shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/30 hover:shadow-primary/50 transition-all duration-200"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Order</span>
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </Button>
        </div>
      </div>
      
      {/* Decorative background - Hidden on mobile for performance */}
      <div className="hidden sm:block absolute -bottom-10 -right-10 w-32 h-32 bg-gradient-to-br from-primary/5 to-accent/5 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </div>
  );
};

export default ServiceCard;
