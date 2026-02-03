import { Service } from "@/hooks/useServices";
import { Clock, Zap, RefreshCw, XCircle, Shield, Star, AlertCircle, TrendingDown } from "lucide-react";

interface ServiceDetailsProps {
  service: Service & {
    start_time?: string | null;
    refill?: string | null;
    cancel_allowed?: string | null;
    drop_type?: string | null;
  };
}

const ServiceDetails = ({ service }: ServiceDetailsProps) => {
  const speedMap: Record<string, string> = {
    instant: "INSTANT",
    fast: "500K/HR",
    medium: "100K/HR",
    slow: "10K/HR",
  };

  const qualityMap: Record<string, string> = {
    ultra: "ULTRA",
    premium: "PREMIUM",
    high: "HIGH",
    standard: "REAL",
    low: "LOW",
  };

  const stats = [
    { 
      icon: Clock, 
      label: "Start Time", 
      value: service.start_time || (service.speed === "instant" ? "INSTANT" : "0-1 HR"), 
      color: "text-cyan" 
    },
    { 
      icon: Zap, 
      label: "Speed", 
      value: speedMap[service.speed] || "100K/HR", 
      color: "text-warning" 
    },
    { 
      icon: RefreshCw, 
      label: "Refill", 
      value: service.refill || "No Refill", 
      color: "text-success" 
    },
    { 
      icon: XCircle, 
      label: "Cancel", 
      value: service.cancel_allowed || "No", 
      color: "text-blue" 
    },
    { 
      icon: TrendingDown, 
      label: "Drop", 
      value: service.drop_type || "Non-Drop", 
      color: "text-purple" 
    },
    { 
      icon: Star, 
      label: "Quality", 
      value: qualityMap[service.quality] || "REAL", 
      color: "text-warning" 
    },
  ];

  return (
    <div className="rounded-xl border-2 border-primary/15 bg-gradient-to-br from-card via-card to-primary/5 p-3 sm:p-4 space-y-3 overflow-hidden">
      <h3 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary to-accent shrink-0" />
        <span className="truncate">Description</span>
      </h3>

      {/* Stats Grid - Always 3 columns but more compact on mobile */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        {stats.map((stat) => (
          <div 
            key={stat.label} 
            className="flex flex-col items-center text-center p-1.5 sm:p-2.5 rounded-lg bg-background/80 border border-border/50"
          >
            <div className={`w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mb-1`}>
              <stat.icon className={`w-3 h-3 sm:w-4 sm:h-4 ${stat.color}`} />
            </div>
            <span className="text-[8px] sm:text-[10px] text-muted-foreground font-medium leading-tight">{stat.label}</span>
            <p className="text-[9px] sm:text-xs font-bold text-foreground mt-0.5 uppercase">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Read before you order */}
      <div className="pt-2 border-t border-border/50">
        <div className="flex items-start gap-2 p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-warning/5 border border-warning/20">
          <AlertCircle className="w-4 h-4 text-warning mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1 overflow-hidden">
            <p className="text-[10px] sm:text-xs font-bold text-foreground mb-1">Read before you order:</p>
            {service.description ? (
              <p className="text-[10px] sm:text-xs text-muted-foreground whitespace-pre-line leading-relaxed break-words">{service.description}</p>
            ) : (
              <ul className="text-[10px] sm:text-xs text-muted-foreground space-y-0.5 sm:space-y-1">
                <li className="flex items-start gap-1.5"><span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-warning shrink-0 mt-1" />Real Reel Views.</li>
                <li className="flex items-start gap-1.5"><span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-warning shrink-0 mt-1" />Use reels link.</li>
                <li className="flex items-start gap-1.5"><span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-destructive shrink-0 mt-1" />Wrong links non refundable.</li>
                <li className="flex items-start gap-1.5"><span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-destructive shrink-0 mt-1" />Private accounts not accepted.</li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetails;