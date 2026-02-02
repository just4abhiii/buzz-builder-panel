import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Zap, Clock, ArrowRight } from "lucide-react";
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
      className="group relative bg-card rounded-xl border-2 border-border/60 hover:border-primary/50 p-4 cursor-pointer transition-all duration-200 active:scale-[0.98] touch-manipulation"
    >
      {/* Category Label */}
      <p className="text-[10px] sm:text-xs font-bold text-primary uppercase tracking-wider mb-1">
        {category}
      </p>

      {/* Service Name & ID Row */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="text-sm sm:text-base font-display font-bold text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {name}
        </h3>
        {serviceNumber && (
          <Badge variant="outline" className="text-[10px] font-mono font-bold bg-muted/80 border-border px-1.5 py-0.5 shrink-0">
            #{serviceNumber}
          </Badge>
        )}
      </div>

      {/* Speed & Drip Badges */}
      <div className="flex items-center gap-1.5 mb-2">
        <Badge variant="outline" className={cn("text-[10px] font-bold px-2 py-0.5", speedColors[speed])}>
          <Zap className="w-3 h-3 mr-0.5" />
          {speed}
        </Badge>
        {dripFeed && (
          <Badge variant="outline" className="text-[10px] font-bold px-2 py-0.5 bg-accent/15 text-accent border-accent/30">
            <Clock className="w-3 h-3 mr-0.5" />
            Drip
          </Badge>
        )}
      </div>

      {/* Quantity Range */}
      <p className="text-xs text-muted-foreground mb-3">
        <span className="font-medium">Qty:</span>{" "}
        <span className="font-semibold text-foreground">
          {minQty.toLocaleString()} - {maxQty.toLocaleString()}
        </span>
      </p>

      {/* Price & Order Button */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xl sm:text-2xl font-display font-extrabold text-primary leading-none">
            ${price.toFixed(4)}
          </p>
          <p className="text-[10px] text-muted-foreground font-medium mt-0.5">per 1000</p>
        </div>
        <button
          onClick={handleButtonClick}
          className="flex items-center gap-1 bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs px-3 py-2 rounded-lg shadow-lg shadow-primary/25 transition-all duration-200"
        >
          <ShoppingCart className="w-4 h-4" />
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default ServiceCard;
