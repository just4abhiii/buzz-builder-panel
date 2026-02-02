import { Service } from "@/hooks/useServices";
import { Clock, Zap, RefreshCw, XCircle, Shield, Star, AlertCircle } from "lucide-react";

interface ServiceDetailsProps {
  service: Service;
}

const ServiceDetails = ({ service }: ServiceDetailsProps) => {
  const speedLabels = {
    instant: "Instant",
    fast: "Fast",
    medium: "Medium",
    slow: "Slow",
  };

  const qualityLabels = {
    ultra: "Ultra Premium",
    premium: "Premium",
    standard: "Standard",
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-4">
      <h3 className="text-sm font-medium text-foreground">Description</h3>

      {/* Service Stats Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
        <StatItem
          icon={<Clock className="w-4 h-4" />}
          label="Start Time"
          value={service.speed === "instant" ? "INSTANT" : "0-1 HOUR"}
        />
        <StatItem
          icon={<Zap className="w-4 h-4" />}
          label="Speed"
          value={speedLabels[service.speed as keyof typeof speedLabels] || "Fast"}
        />
        <StatItem
          icon={<RefreshCw className="w-4 h-4" />}
          label="Refill"
          value={service.drip_feed_enabled ? "YES" : "NO"}
        />
        <StatItem
          icon={<XCircle className="w-4 h-4" />}
          label="Cancel"
          value="YES"
        />
        <StatItem
          icon={<Star className="w-4 h-4" />}
          label="Quality"
          value={qualityLabels[service.quality as keyof typeof qualityLabels] || "Real"}
        />
      </div>

      {/* Description Text */}
      {service.description && (
        <div className="pt-3 border-t border-border">
          <div className="flex items-start gap-2 text-sm">
            <AlertCircle className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
            <div className="text-muted-foreground space-y-1">
              <p className="font-medium text-foreground text-xs">Read before you order:</p>
              <p className="text-xs leading-relaxed whitespace-pre-line">{service.description}</p>
            </div>
          </div>
        </div>
      )}

      {/* Default Notes if no description */}
      {!service.description && (
        <div className="pt-3 border-t border-border">
          <div className="flex items-start gap-2 text-sm">
            <AlertCircle className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
            <div className="text-muted-foreground space-y-1">
              <p className="font-medium text-foreground text-xs">Read before you order:</p>
              <ul className="text-xs space-y-0.5 list-disc list-inside">
                <li>Use correct link format</li>
                <li>Account must be public</li>
                <li>Wrong links are non-refundable</li>
                <li>Start time may vary based on queue</li>
              </ul>
            </div>
          </div>
        </div>
      )}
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
  <div className="flex flex-col items-center text-center p-2 rounded-lg bg-muted/50">
    <div className="text-primary mb-1">{icon}</div>
    <span className="text-[10px] text-muted-foreground uppercase tracking-wide">{label}</span>
    <span className="text-xs font-semibold text-foreground uppercase">{value}</span>
  </div>
);

export default ServiceDetails;
