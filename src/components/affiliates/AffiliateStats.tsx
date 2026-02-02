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
    <CardContent className="p-4 md:p-6">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-xs md:text-sm text-muted-foreground font-medium">{label}</p>
          <p className="text-xl md:text-2xl font-display font-bold text-foreground">{value}</p>
          {subtext && (
            <p className="text-xs text-muted-foreground">{subtext}</p>
          )}
        </div>
        <div className="p-2 md:p-3 rounded-xl bg-primary/10 text-primary">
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
    <div className="space-y-4">
      {/* Top Row - 5 cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
        <StatCard
          icon={<Percent className="w-5 h-5" />}
          label="Commission Rate"
          value={`${commissionRate}%`}
        />
        <StatCard
          icon={<DollarSign className="w-5 h-5" />}
          label="Minimum Payout"
          value={`$${minimumPayout.toFixed(2)}`}
        />
        <StatCard
          icon={<MousePointerClick className="w-5 h-5" />}
          label="Visits"
          value={visits.toLocaleString()}
        />
        <StatCard
          icon={<UserPlus className="w-5 h-5" />}
          label="Registrations"
          value={registrations.toLocaleString()}
        />
        <StatCard
          icon={<Users className="w-5 h-5" />}
          label="Referrals"
          value={activeReferrals.toLocaleString()}
          subtext="Active users"
        />
      </div>

      {/* Bottom Row - 3 cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
        <StatCard
          icon={<TrendingUp className="w-5 h-5" />}
          label="Conversion Rate"
          value={`${conversionRate.toFixed(2)}%`}
        />
        <StatCard
          icon={<PiggyBank className="w-5 h-5" />}
          label="Total Earnings"
          value={`$${totalEarnings.toFixed(2)}`}
        />
        <StatCard
          icon={<Wallet className="w-5 h-5" />}
          label="Available Earnings"
          value={`$${availableEarnings.toFixed(2)}`}
          subtext="Ready for withdrawal"
        />
      </div>
    </div>
  );
};

export default AffiliateStats;
