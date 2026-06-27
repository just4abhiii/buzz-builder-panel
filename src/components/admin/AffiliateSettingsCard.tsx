import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Settings, Percent, DollarSign, Pencil } from "lucide-react";
import { useReferralSettingsAdmin, useUpdateReferralSettings } from "@/hooks/useAdminAffiliates";
import { Skeleton } from "@/components/ui/skeleton";

const AffiliateSettingsCard = () => {
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [commissionRate, setCommissionRate] = useState("");
  const [minimumPayout, setMinimumPayout] = useState("");

  const { data: settings, isLoading } = useReferralSettingsAdmin();
  const { mutate: updateSettings, isPending } = useUpdateReferralSettings();

  const handleEdit = () => {
    if (settings) {
      setCommissionRate(String(settings.commission_rate));
      setMinimumPayout(String(settings.minimum_payout));
    }
    setShowEditDialog(true);
  };

  const handleSave = () => {
    const rate = parseFloat(commissionRate);
    const payout = parseFloat(minimumPayout);

    if (isNaN(rate) || rate < 0 || rate > 100) {
      return;
    }
    if (isNaN(payout) || payout < 0) {
      return;
    }

    updateSettings(
      { commissionRate: rate, minimumPayout: payout },
      {
        onSuccess: () => {
          setShowEditDialog(false);
        },
      }
    );
  };

  if (isLoading) {
    return <Skeleton className="h-32 w-full" />;
  }

  return (
    <>
      <Card className="bg-card/50 border-border/50">
        <CardHeader className="p-3 sm:p-6 pb-2 sm:pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              Affiliate Settings
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              className="h-8 px-3"
            >
              <Pencil className="w-3.5 h-3.5 mr-1.5" />
              Edit
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-3 sm:p-6 pt-0 sm:pt-0">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="p-3 sm:p-4 rounded-xl bg-muted/30 border border-border/50">
              <div className="flex items-center gap-2 mb-1">
                <Percent className="w-4 h-4 text-primary" />
                <span className="text-xs sm:text-sm text-muted-foreground">Commission Rate</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold">{settings?.commission_rate || 10}%</p>
            </div>
            <div className="p-3 sm:p-4 rounded-xl bg-muted/30 border border-border/50">
              <div className="flex items-center gap-2 mb-1">
                <DollarSign className="w-4 h-4 text-primary" />
                <span className="text-xs sm:text-sm text-muted-foreground">Minimum Payout</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold">₹{(settings?.minimum_payout || 10).toFixed(2)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" />
              Edit Affiliate Settings
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="commission">Commission Rate (%)</Label>
              <div className="relative">
                <Input
                  id="commission"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(e.target.value)}
                  placeholder="10"
                  className="pr-8"
                />
                <Percent className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground">
                Percentage of order value given to affiliates
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="payout">Minimum Payout ($)</Label>
              <div className="relative">
                <Input
                  id="payout"
                  type="number"
                  min="0"
                  step="0.01"
                  value={minimumPayout}
                  onChange={(e) => setMinimumPayout(e.target.value)}
                  placeholder="10.00"
                  className="pl-7"
                />
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground">
                Minimum earnings required to request payout
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isPending}>
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AffiliateSettingsCard;
