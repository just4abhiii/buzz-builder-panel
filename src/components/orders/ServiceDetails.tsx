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
    { icon: Clock, label: "Start Time", value: service.speed === "instant" ? "INSTANT" : "0-1 HR" },
    { icon: Zap, label: "Speed", value: speedMap[service.speed] || "FAST" },
    { icon: RefreshCw, label: "Refill", value: "LIFETIME" },
    { icon: XCircle, label: "Cancel", value: "YES" },
    { icon: Shield, label: "Drop", value: "NON-DROP" },
    { icon: Star, label: "Quality", value: "REAL" },
  ];

  return (
    <div className="rounded-xl border border-border bg-card p-3 sm:p-4 space-y-3 sm:space-y-4">
      <h3 className="text-xs sm:text-sm font-medium text-foreground">Description</h3>

      {/* Stats Grid - 3 columns on mobile, 6 on larger screens */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:items-start gap-1 sm:gap-2">
            <stat.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary shrink-0" />
            <div className="min-w-0">
              <span className="text-[9px] sm:text-xs text-muted-foreground block">{stat.label}</span>
              <p className="text-[10px] sm:text-sm font-semibold text-foreground truncate">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Read before you order */}
      <div className="pt-2 sm:pt-3 border-t border-border">
        <div className="flex items-start gap-2">
          <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-medium text-foreground mb-1 sm:mb-2">Read before you order :</p>
            {service.description ? (
              <p className="text-[10px] sm:text-sm text-muted-foreground whitespace-pre-line leading-relaxed">{service.description}</p>
            ) : (
              <ul className="text-[10px] sm:text-sm text-muted-foreground space-y-0.5 sm:space-y-1 list-disc list-inside">
                <li>Real Reel Views.</li>
                <li>Use reels link.</li>
                <li>Wrong links are non refundable.</li>
                <li>Private accounts not accepted.</li>
                <li>Start and speed can be slow sometimes.</li>
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetails;