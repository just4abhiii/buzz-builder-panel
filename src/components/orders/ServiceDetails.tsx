import { Service } from "@/hooks/useServices";
import { Clock, Zap, RefreshCw, XCircle, Shield, Star, AlertCircle } from "lucide-react";

interface ServiceDetailsProps {
  service: Service;
}

const ServiceDetails = ({ service }: ServiceDetailsProps) => {
  const speedMap: Record<string, string> = {
    instant: "INSTANT",
    fast: "500K/HR",
    medium: "100K/HR",
    slow: "10K/HR",
  };

  const stats = [
    { icon: Clock, label: "Start Time", value: service.speed === "instant" ? "INSTANT" : "0-1 HR", color: "text-primary" },
    { icon: Zap, label: "Speed", value: speedMap[service.speed] || "FAST", color: "text-warning" },
    { icon: RefreshCw, label: "Refill", value: "LIFETIME", color: "text-success" },
    { icon: XCircle, label: "Cancel", value: "YES", color: "text-accent" },
    { icon: Shield, label: "Drop", value: "NON-DROP", color: "text-primary" },
    { icon: Star, label: "Quality", value: "REAL", color: "text-warning" },
  ];

  return (
    <div className="rounded-xl border-2 border-primary/15 bg-gradient-to-br from-card via-card to-primary/5 p-3 sm:p-4 space-y-3 sm:space-y-4 shadow-sm overflow-hidden">
      <h3 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary to-accent" />
        Description
      </h3>

      {/* Stats Grid - 2 columns on mobile, 3 on larger screens */}
      <div className="grid grid-cols-2 xs:grid-cols-3 gap-1.5 sm:gap-3">
        {stats.map((stat) => (
          <div 
            key={stat.label} 
            className="flex flex-col items-center text-center p-2 sm:p-3 rounded-lg sm:rounded-xl bg-background/80 border border-border/50"
          >
            <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mb-1 sm:mb-2`}>
              <stat.icon className={`w-3.5 h-3.5 sm:w-5 sm:h-5 ${stat.color}`} />
            </div>
            <span className="text-[9px] sm:text-xs text-muted-foreground font-medium leading-tight truncate w-full">{stat.label}</span>
            <p className="text-[10px] sm:text-sm font-bold text-foreground mt-0.5 truncate w-full">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Read before you order */}
      <div className="pt-2 sm:pt-3 border-t border-border/50">
        <div className="flex items-start gap-2 sm:gap-3 p-3 sm:p-4 rounded-xl bg-warning/5 border border-warning/20">
          <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-warning mt-0.5 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm font-bold text-foreground mb-1.5 sm:mb-2">Read before you order :</p>
            {service.description ? (
              <p className="text-[11px] sm:text-sm text-muted-foreground whitespace-pre-line leading-relaxed">{service.description}</p>
            ) : (
              <ul className="text-[11px] sm:text-sm text-muted-foreground space-y-1 sm:space-y-1.5">
                <li className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-warning shrink-0" />Real Reel Views.</li>
                <li className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-warning shrink-0" />Use reels link.</li>
                <li className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />Wrong links are non refundable.</li>
                <li className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-destructive shrink-0" />Private accounts not accepted.</li>
                <li className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-warning shrink-0" />Start and speed can be slow sometimes.</li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetails;