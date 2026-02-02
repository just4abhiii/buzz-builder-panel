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
    <div className="rounded-xl border-2 border-primary/15 bg-gradient-to-br from-card via-card to-primary/5 p-3 sm:p-4 space-y-3 sm:space-y-4 shadow-sm">
      <h3 className="text-xs sm:text-sm font-bold text-foreground flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-gradient-to-r from-primary to-accent" />
        Description
      </h3>

      {/* Stats Grid - 3 columns on mobile, 6 on larger screens */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-4">
        {stats.map((stat) => (
          <div 
            key={stat.label} 
            className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:items-start gap-1 sm:gap-2 p-2 rounded-lg bg-background/50 border border-border/50 hover:border-primary/30 transition-colors"
          >
            <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center shrink-0`}>
              <stat.icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${stat.color}`} />
            </div>
            <div className="min-w-0">
              <span className="text-[9px] sm:text-xs text-muted-foreground block font-medium">{stat.label}</span>
              <p className="text-[10px] sm:text-sm font-bold text-foreground truncate">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Read before you order */}
      <div className="pt-2 sm:pt-3 border-t border-border/50">
        <div className="flex items-start gap-2 p-3 rounded-lg bg-warning/5 border border-warning/20">
          <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-warning mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-foreground mb-1 sm:mb-2">Read before you order :</p>
            {service.description ? (
              <p className="text-[10px] sm:text-sm text-muted-foreground whitespace-pre-line leading-relaxed">{service.description}</p>
            ) : (
              <ul className="text-[10px] sm:text-sm text-muted-foreground space-y-0.5 sm:space-y-1">
                <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-warning" />Real Reel Views.</li>
                <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-warning" />Use reels link.</li>
                <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-destructive" />Wrong links are non refundable.</li>
                <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-destructive" />Private accounts not accepted.</li>
                <li className="flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-warning" />Start and speed can be slow sometimes.</li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetails;