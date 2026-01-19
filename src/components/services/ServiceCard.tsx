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
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group relative overflow-hidden rounded-2xl bg-card border border-border/60 hover:border-primary/40 hover:shadow-xl transition-all duration-300"
    >
      {/* Top accent gradient */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="p-5 sm:p-6">
        {/* Service Number Badge */}
        {serviceNumber && (
          <div className="absolute top-4 right-4">
            <Badge variant="outline" className="text-[10px] font-mono bg-muted/80 border-border/60 backdrop-blur-sm">
              #{serviceNumber}
            </Badge>
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3 pr-14">
          <div className="flex-1 min-w-0">
            <p className="text-[10px] sm:text-xs font-semibold text-primary uppercase tracking-widest mb-1.5">
              {category}
            </p>
            <h3 className="text-sm sm:text-base font-display font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors duration-200">
              {name}
            </h3>
          </div>
        </div>

        {/* Description */}
        {description && (
          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 mb-4">
            {description}
          </p>
        )}

        {/* Stats */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <Badge variant="outline" className={cn("text-[10px] sm:text-xs font-semibold", speedColors[speed])}>
            <Zap className="w-3 h-3 mr-1" />
            {speed}
          </Badge>
          {dripFeed && (
            <Badge variant="outline" className="text-[10px] sm:text-xs font-semibold bg-accent/15 text-accent border-accent/30">
              <Clock className="w-3 h-3 mr-1" />
              Drip Feed
            </Badge>
          )}
          {quality === "ultra" && (
            <Badge className={cn("text-[10px] sm:text-xs font-semibold", qualityBadges[quality])}>
              <Sparkles className="w-3 h-3 mr-1" />
              Ultra
            </Badge>
          )}
          {quality === "premium" && (
            <Badge variant="outline" className={cn("text-[10px] sm:text-xs font-semibold", qualityBadges[quality])}>
              Premium
            </Badge>
          )}
        </div>

        {/* Quantity Range */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4 bg-muted/50 rounded-lg px-3 py-2">
          <span className="font-medium">Quantity:</span>
          <span className="font-semibold text-foreground">
            {minQty.toLocaleString()} - {maxQty.toLocaleString()}
          </span>
        </div>

        {/* Price & Action */}
        <div className="flex items-center justify-between pt-4 border-t border-border/60">
          <div>
            <p className="text-2xl sm:text-3xl font-display font-bold gradient-text">
              ${price.toFixed(4)}
            </p>
            <p className="text-[10px] sm:text-xs text-muted-foreground font-medium">per 1000</p>
          </div>
          <Button
            variant="gradient"
            size="sm"
            onClick={onOrder}
            className="gap-2 h-10 px-5"
          >
            <ShoppingCart className="w-4 h-4" />
            Order
          </Button>
        </div>
      </div>
      
      {/* Decorative background */}
      <div className="absolute -bottom-12 -right-12 w-40 h-40 bg-gradient-to-br from-primary/5 to-accent/5 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    </motion.div>
  );
};

export default ServiceCard;