import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Info, Clock, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ServiceCardProps {
  id: number;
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
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">
              {category}
            </p>
            <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
              {name}
            </h3>
          </div>
          <Badge className={cn("flex-shrink-0", qualityBadges[quality])}>
            {quality}
          </Badge>
        </div>

        {/* Description */}
        {description && (
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
            {description}
          </p>
        )}

        {/* Stats */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <Badge variant="outline" className={cn("text-xs", speedColors[speed])}>
            <Zap className="w-3 h-3 mr-1" />
            {speed}
          </Badge>
          {dripFeed && (
            <Badge variant="outline" className="text-xs bg-accent/10 text-accent">
              <Clock className="w-3 h-3 mr-1" />
              Drip-feed
            </Badge>
          )}
          <span className="text-xs text-muted-foreground">
            {minQty.toLocaleString()} - {maxQty.toLocaleString()}
          </span>
        </div>

        {/* Price & Action */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div>
            <p className="text-2xl font-display font-bold gradient-text">
              ${price.toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground">per 1000</p>
          </div>
          <Button
            variant="gradient"
            size="sm"
            onClick={onOrder}
            className="gap-2"
          >
            <ShoppingCart className="w-4 h-4" />
            Order
          </Button>
        </div>
      </div>

      {/* ID Badge */}
      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-xs font-mono text-muted-foreground">#{id}</span>
      </div>
    </motion.div>
  );
};

export default ServiceCard;
