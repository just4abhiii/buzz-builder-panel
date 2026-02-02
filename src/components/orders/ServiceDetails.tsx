import { Service } from "@/hooks/useServices";
import { Clock, Zap, RefreshCw, XCircle, Star, AlertTriangle, CheckCircle2 } from "lucide-react";

interface ServiceDetailsProps {
  service: Service;
}

const ServiceDetails = ({ service }: ServiceDetailsProps) => {
  const speedLabels = {
    instant: "INSTANT",
    fast: "FAST",
    medium: "MEDIUM",
    slow: "SLOW",
  };

  const qualityLabels = {
    ultra: "ULTRA",
    premium: "PREMIUM",
    standard: "STANDARD",
  };

  const speedColors = {
    instant: "from-green-500 to-emerald-600",
    fast: "from-blue-500 to-cyan-600",
    medium: "from-yellow-500 to-orange-500",
    slow: "from-gray-500 to-gray-600",
  };

  const qualityColors = {
    ultra: "from-violet-500 to-purple-600",
    premium: "from-amber-500 to-orange-500",
    standard: "from-slate-500 to-gray-600",
  };

  return (
    <div className="rounded-2xl border border-border bg-gradient-to-br from-card to-muted/30 p-5 space-y-4">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
        Service Details
      </h3>

      {/* Service Stats Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        <StatItem
          icon={<Clock className="w-4 h-4" />}
          label="Start Time"
          value={service.speed === "instant" ? "INSTANT" : "0-1 HR"}
          gradient="from-blue-500 to-indigo-600"
        />
        <StatItem
          icon={<Zap className="w-4 h-4" />}
          label="Speed"
          value={speedLabels[service.speed as keyof typeof speedLabels] || "FAST"}
          gradient={speedColors[service.speed as keyof typeof speedColors] || "from-blue-500 to-cyan-600"}
        />
        <StatItem
          icon={<RefreshCw className="w-4 h-4" />}
          label="Refill"
          value={service.drip_feed_enabled ? "YES" : "NO"}
          gradient={service.drip_feed_enabled ? "from-green-500 to-emerald-600" : "from-gray-500 to-gray-600"}
        />
        <StatItem
          icon={<XCircle className="w-4 h-4" />}
          label="Cancel"
          value="YES"
          gradient="from-green-500 to-emerald-600"
        />
        <StatItem
          icon={<Star className="w-4 h-4" />}
          label="Quality"
          value={qualityLabels[service.quality as keyof typeof qualityLabels] || "REAL"}
          gradient={qualityColors[service.quality as keyof typeof qualityColors] || "from-amber-500 to-orange-500"}
        />
      </div>

      {/* Description */}
      <div className="pt-4 border-t border-border/50">
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-sm text-amber-700 dark:text-amber-400">
                Read before you order
              </p>
              {service.description ? (
                <p className="text-xs text-amber-700/80 dark:text-amber-400/80 leading-relaxed whitespace-pre-line">
                  {service.description}
                </p>
              ) : (
                <ul className="text-xs text-amber-700/80 dark:text-amber-400/80 space-y-1">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3 h-3 text-amber-600" />
                    Use correct link format
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3 h-3 text-amber-600" />
                    Account must be public
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3 h-3 text-amber-600" />
                    Wrong links are non-refundable
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3 h-3 text-amber-600" />
                    Start time may vary based on queue
                  </li>
                </ul>
              )}
            </div>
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
  gradient,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  gradient: string;
}) => (
  <div className="flex flex-col items-center text-center p-3 rounded-xl bg-card border border-border/50 hover:border-border transition-colors">
    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center mb-2 text-white shadow-sm`}>
      {icon}
    </div>
    <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">{label}</span>
    <span className="text-xs font-bold text-foreground mt-0.5">{value}</span>
  </div>
);

export default ServiceDetails;
