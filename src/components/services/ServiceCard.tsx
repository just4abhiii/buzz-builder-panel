import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Clock, Zap } from "lucide-react";
import { motion } from "framer-motion";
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
  slow: "bg-warning/10 text-warning",
  medium: "bg-primary/10 text-primary",
  fast: "bg-success/10 text-success",
  instant: "bg-accent/10 text-accent",
};

const qualityBadges = {
  standard: "bg-secondary text-secondary-foreground",
  premium: "bg-primary/10 text-primary",
  ultra: "bg-gradient-to-r from-primary to-accent text-primary-foreground",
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
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative overflow-hidden rounded-xl bg-card border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300"
    >
      <div className="p-4 sm:p-5">
        {/* Service Number Badge */}
        {serviceNumber && (
          <div className="absolute top-3 right-3">
            <Badge variant="outline" className="text-[10px] font-mono bg-muted/50">
              #{serviceNumber}
            </Badge>
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3 pr-12">
          <div className="flex-1 min-w-0">
            <p className="text-[10px] sm:text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
              {category}
            </p>
            <h3 className="text-sm sm:text-base font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
              {name}
            </h3>
          </div>
        </div>

        {/* Description */}
        {description && (
          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 mb-3 sm:mb-4">
            {description}
          </p>
        )}

        {/* Stats */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-3 sm:mb-4">
          <Badge variant="outline" className={cn("text-[10px] sm:text-xs", speedColors[speed])}>
            <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5 sm:mr-1" />
            {speed}
          </Badge>
          {dripFeed && (
            <Badge variant="outline" className="text-[10px] sm:text-xs bg-accent/10 text-accent">
              <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5 sm:mr-1" />
              Drip
            </Badge>
          )}
          <Badge variant="outline" className={cn("text-[10px] sm:text-xs", qualityBadges[quality])}>
            {quality}
          </Badge>
        </div>

        {/* Quantity Range */}
        <p className="text-[10px] sm:text-xs text-muted-foreground mb-3">
          Qty: {minQty.toLocaleString()} - {maxQty.toLocaleString()}
        </p>

        {/* Price & Action */}
        <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-border">
          <div>
            <p className="text-xl sm:text-2xl font-display font-bold gradient-text">
              ${price.toFixed(4)}
            </p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">per 1000</p>
          </div>
          <Button
            variant="gradient"
            size="sm"
            onClick={onOrder}
            className="gap-1.5 sm:gap-2 text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4"
          >
            <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            Order
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default ServiceCard;
