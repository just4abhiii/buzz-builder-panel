import { Service } from "@/hooks/useServices";
import { Clock, Zap, RefreshCw, XCircle, Shield, Star, AlertCircle } from "lucide-react";

interface ServiceDetailsProps {
  service: Service;
}

const ServiceDetails = ({ service }: ServiceDetailsProps) => {
  const speedMap: Record<string, string> = {
    instant: "INSTANT",
    fast: "500K / HOUR",
    medium: "100K / HOUR",
    slow: "10K / HOUR",
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-4">
      <h3 className="text-sm font-medium text-foreground">Description</h3>

      {/* Stats Row */}
      <div className="flex flex-wrap gap-6 text-sm">
        <StatItem
          icon={<Clock className="w-4 h-4 text-primary" />}
          label="Start Time"
          value={service.speed === "instant" ? "INSTANT" : "0-1 HR"}
        />
        <StatItem
          icon={<Zap className="w-4 h-4 text-primary" />}
          label="Speed"
          value={speedMap[service.speed] || "FAST"}
        />
        <StatItem
          icon={<RefreshCw className="w-4 h-4 text-primary" />}
          label="Refill"
          value="LIFETIME"
        />
        <StatItem
          icon={<XCircle className="w-4 h-4 text-primary" />}
          label="Cancel"
          value="YES"
        />
        <StatItem
          icon={<Shield className="w-4 h-4 text-primary" />}
          label="Drop"
          value="NON-DROP"
        />
        <StatItem
          icon={<Star className="w-4 h-4 text-primary" />}
          label="Quality"
          value="REAL"
        />
      </div>

      {/* Read before you order */}
      <div className="pt-3 border-t border-border">
        <div className="flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-medium text-foreground mb-2">Read before you order :</p>
            {service.description ? (
              <p className="text-sm text-muted-foreground whitespace-pre-line">{service.description}</p>
            ) : (
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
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

const StatItem = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) => (
  <div className="flex items-center gap-2">
    {icon}
    <div>
      <span className="text-xs text-muted-foreground">{label}</span>
      <p className="text-sm font-semibold text-foreground">{value}</p>
    </div>
  </div>
);

export default ServiceDetails;
