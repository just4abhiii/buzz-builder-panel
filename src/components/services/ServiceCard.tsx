import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Clock, Zap, Sparkles } from "lucide-react";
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
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="group relative overflow-hidden rounded-xl sm:rounded-2xl bg-card border border-border/60 hover:border-primary/40 hover:shadow-xl transition-all duration-300"
    >
      {/* Top accent gradient */}
      <div className="absolute top-0 left-0 right-0 h-0.5 sm:h-1 bg-gradient-to-r from-primary via-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="p-4 sm:p-5 lg:p-6">
        {/* Service Number Badge */}
        {serviceNumber && (
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
            <Badge variant="outline" className="text-[9px] sm:text-[10px] font-mono bg-muted/80 border-border/60 backdrop-blur-sm px-1.5 sm:px-2">
              #{serviceNumber}
            </Badge>
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-2 sm:mb-3 pr-12 sm:pr-14">
          <div className="flex-1 min-w-0">
            <p className="text-[9px] sm:text-[10px] font-semibold text-primary uppercase tracking-widest mb-1 sm:mb-1.5">
              {category}
            </p>
            <h3 className="text-sm sm:text-base font-display font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors duration-200">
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
          <Badge variant="outline" className={cn("text-[9px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5", speedColors[speed])}>
            <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5 sm:mr-1" />
            {speed}
          </Badge>
          {dripFeed && (
            <Badge variant="outline" className="text-[9px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5 bg-accent/15 text-accent border-accent/30">
              <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5 sm:mr-1" />
              Drip
            </Badge>
          )}
          {quality === "ultra" && (
            <Badge className={cn("text-[9px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5", qualityBadges[quality])}>
              <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5 sm:mr-1" />
              Ultra
            </Badge>
          )}
          {quality === "premium" && (
            <Badge variant="outline" className={cn("text-[9px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5", qualityBadges[quality])}>
              Premium
            </Badge>
          )}
        </div>

        {/* Quantity Range */}
        <div className="flex items-center gap-2 text-[10px] sm:text-xs text-muted-foreground mb-3 sm:mb-4 bg-muted/50 rounded-lg px-2.5 sm:px-3 py-1.5 sm:py-2">
          <span className="font-medium">Qty:</span>
          <span className="font-semibold text-foreground">
            {minQty.toLocaleString()} - {maxQty.toLocaleString()}
          </span>
        </div>

        {/* Price & Action */}
        <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-border/60 gap-3">
          <div className="min-w-0">
            <p className="text-lg sm:text-2xl lg:text-3xl font-display font-bold gradient-text truncate">
              ${price.toFixed(4)}
            </p>
            <p className="text-[9px] sm:text-[10px] text-muted-foreground font-medium">per 1000</p>
          </div>
          <Button
            variant="gradient"
            size="sm"
            onClick={onOrder}
            className="gap-1.5 sm:gap-2 h-9 sm:h-10 px-3 sm:px-5 text-xs sm:text-sm shrink-0"
          >
            <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden xs:inline">Order</span>
          </Button>
        </div>
      </div>
      
      {/* Decorative background */}
      <div className="absolute -bottom-12 -right-12 w-32 h-32 sm:w-40 sm:h-40 bg-gradient-to-br from-primary/5 to-accent/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    </motion.div>
  );
};

export default ServiceCard;
