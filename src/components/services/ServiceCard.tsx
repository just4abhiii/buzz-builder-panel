import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Clock, Zap, Sparkles, ArrowRight } from "lucide-react";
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
            <Badge variant="outline" className="text-[10px] sm:text-xs font-mono bg-muted/80 border-border/60 backdrop-blur-sm px-2 py-0.5">
              #{serviceNumber}
            </Badge>
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-2 sm:mb-3 pr-16 sm:pr-20">
          <div className="flex-1 min-w-0">
            <p className="text-[10px] sm:text-xs font-bold text-primary uppercase tracking-wider mb-1.5">
              {category}
            </p>
            <h3 className="text-sm sm:text-base lg:text-lg font-display font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors duration-200 leading-tight">
              {name}
            </h3>
          </div>
        </div>

        {/* Stats */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-3 sm:mb-4">
          <Badge variant="outline" className={cn("text-[10px] sm:text-xs font-semibold px-2 py-0.5", speedColors[speed])}>
            <Zap className="w-3 h-3 mr-1" />
            {speed}
          </Badge>
          {dripFeed && (
            <Badge variant="outline" className="text-[10px] sm:text-xs font-semibold px-2 py-0.5 bg-accent/15 text-accent border-accent/30">
              <Clock className="w-3 h-3 mr-1" />
              Drip
            </Badge>
          )}
          {quality === "ultra" && (
            <Badge className={cn("text-[10px] sm:text-xs font-semibold px-2 py-0.5", qualityBadges[quality])}>
              <Sparkles className="w-3 h-3 mr-1" />
              Ultra
            </Badge>
          )}
          {quality === "premium" && (
            <Badge variant="outline" className={cn("text-[10px] sm:text-xs font-semibold px-2 py-0.5", qualityBadges[quality])}>
              Premium
            </Badge>
          )}
        </div>

        {/* Quantity Range */}
        <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4 bg-muted/50 rounded-lg px-3 py-2">
          <span className="font-medium">Qty:</span>
          <span className="font-bold text-foreground">
            {minQty.toLocaleString()} - {maxQty.toLocaleString()}
          </span>
        </div>

        {/* Price & Action */}
        <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-border/60 gap-3">
          <div className="min-w-0">
            <p className="text-xl sm:text-2xl lg:text-3xl font-display font-bold text-primary">
              ${price.toFixed(4)}
            </p>
            <p className="text-[10px] sm:text-xs text-muted-foreground font-medium">per 1000</p>
          </div>
          <Button
            onClick={onOrder}
            className="gap-2 h-10 sm:h-11 px-4 sm:px-6 text-sm font-semibold shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all duration-200"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Order</span>
            <ArrowRight className="w-4 h-4 hidden sm:block" />
          </Button>
        </div>
      </div>
      
      {/* Decorative background */}
      <div className="absolute -bottom-12 -right-12 w-32 h-32 sm:w-40 sm:h-40 bg-gradient-to-br from-primary/5 to-accent/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    </motion.div>
  );
};

export default ServiceCard;
