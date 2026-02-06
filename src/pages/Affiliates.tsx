import DashboardLayout from "@/components/layout/DashboardLayout";
import ShareBanner from "@/components/affiliates/ShareBanner";
import AffiliateStats from "@/components/affiliates/AffiliateStats";
import PayoutHistory from "@/components/affiliates/PayoutHistory";
import AffiliateFAQ from "@/components/affiliates/AffiliateFAQ";
import ImportantNotes from "@/components/affiliates/ImportantNotes";
import RequestPayoutDialog from "@/components/affiliates/RequestPayoutDialog";
import { useAffiliateStats, usePayoutHistory } from "@/hooks/useAffiliates";
import { Skeleton } from "@/components/ui/skeleton";

const Affiliates = () => {
  const { data: stats, isLoading: statsLoading } = useAffiliateStats();
  const { data: payouts, isLoading: payoutsLoading } = usePayoutHistory();

  return (
    <DashboardLayout>
      <div className="space-y-6 md:space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">
              Affiliate Program
            </h1>
            <p className="text-muted-foreground mt-1">
              Earn lifetime commissions by referring new customers
            </p>
          </div>
          {!statsLoading && stats && (
            <RequestPayoutDialog 
              availableEarnings={stats.availableEarnings} 
              minimumPayout={stats.minimumPayout}
            />
          )}
        </div>

        {/* Share Banner */}
        {statsLoading ? (
          <Skeleton className="h-48 w-full rounded-2xl" />
        ) : (
          <ShareBanner 
            referralCode={stats?.referralCode || ""} 
            commissionRate={stats?.commissionRate || 10} 
          />
        )}

        {/* Stats Grid */}
        {statsLoading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-xl" />
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-xl" />
              ))}
            </div>
          </div>
        ) : stats ? (
          <AffiliateStats {...stats} />
        ) : null}

        {/* Payout History */}
        <PayoutHistory payouts={payouts || []} isLoading={payoutsLoading} />

        {/* FAQ and Notes */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AffiliateFAQ 
            commissionRate={stats?.commissionRate} 
            minimumPayout={stats?.minimumPayout} 
          />
          <ImportantNotes />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Affiliates;
