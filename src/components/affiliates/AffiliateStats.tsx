import { Card, CardContent } from "@/components/ui/card";
import { 
  Percent, 
  DollarSign, 
  MousePointerClick, 
  UserPlus, 
  Users, 
  TrendingUp,
  Wallet,
  PiggyBank 
} from "lucide-react";

interface AffiliateStatsProps {
  commissionRate: number;
  minimumPayout: number;
  visits: number;
  registrations: number;
  activeReferrals: number;
  conversionRate: number;
  totalEarnings: number;
  availableEarnings: number;
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subtext?: string;
}

const StatCard = ({ icon, label, value, subtext }: StatCardProps) => (
  <Card className="bg-card/50 border-border/50 hover:border-primary/30 transition-all duration-300">
    <CardContent className="p-3 sm:p-4 md:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1 min-w-0 flex-1">
          <p className="text-[10px] sm:text-xs text-muted-foreground font-medium truncate">{label}</p>
          <p className="text-base sm:text-lg md:text-xl font-display font-bold text-foreground">{value}</p>
          {subtext && (
            <p className="text-[9px] sm:text-xs text-muted-foreground hidden sm:block">{subtext}</p>
          )}
        </div>
        <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-primary/10 text-primary flex-shrink-0">
          {icon}
        </div>
      </div>
    </CardContent>
  </Card>
);

const AffiliateStats = ({
  commissionRate,
  minimumPayout,
  visits,
  registrations,
  activeReferrals,
  conversionRate,
  totalEarnings,
  availableEarnings,
}: AffiliateStatsProps) => {
  return (
    <div className="space-y-3 md:space-y-4">
      {/* Top Row - responsive grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3 md:gap-4">
        <StatCard
          icon={<Percent className="w-4 h-4 sm:w-5 sm:h-5" />}
          label="Commission Rate"
          value={`${commissionRate}%`}
        />
        <StatCard
          icon={<DollarSign className="w-4 h-4 sm:w-5 sm:h-5" />}
          label="Minimum Payout"
          value={`$${minimumPayout.toFixed(2)}`}
        />
        <StatCard
          icon={<MousePointerClick className="w-4 h-4 sm:w-5 sm:h-5" />}
          label="Visits"
          value={visits.toLocaleString()}
        />
        <StatCard
          icon={<UserPlus className="w-4 h-4 sm:w-5 sm:h-5" />}
          label="Registrations"
          value={registrations.toLocaleString()}
        />
        <StatCard
          icon={<Users className="w-4 h-4 sm:w-5 sm:h-5" />}
          label="Referrals"
          value={activeReferrals.toLocaleString()}
          subtext="Active users"
        />
      </div>

      {/* Bottom Row - responsive grid */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-4">
        <StatCard
          icon={<TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />}
          label="Conversion"
          value={`${conversionRate.toFixed(1)}%`}
        />
        <StatCard
          icon={<PiggyBank className="w-4 h-4 sm:w-5 sm:h-5" />}
          label="Total Earned"
          value={`$${totalEarnings.toFixed(2)}`}
        />
        <StatCard
          icon={<Wallet className="w-4 h-4 sm:w-5 sm:h-5" />}
          label="Available"
          value={`$${availableEarnings.toFixed(2)}`}
        />
      </div>
    </div>
  );
};

export default AffiliateStats;
