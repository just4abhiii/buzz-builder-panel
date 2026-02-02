import { Copy, Gift, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { BRAND_URL } from "@/lib/brand";

interface ShareBannerProps {
  referralCode: string;
  commissionRate: number;
}

const ShareBanner = ({ referralCode, commissionRate }: ShareBannerProps) => {
  const referralLink = `${BRAND_URL}/ref/${referralCode}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    toast.success("Referral link copied to clipboard!");
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-primary/90 to-accent p-6 md:p-8">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent" />
      <div className="absolute top-4 right-4 opacity-20">
        <Gift className="w-24 h-24 md:w-32 md:h-32" />
      </div>
      
      <div className="relative z-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
              <h2 className="text-xl md:text-2xl font-display font-bold text-primary-foreground">
                Share and Earn
              </h2>
            </div>
            <p className="text-primary-foreground/80 text-sm md:text-base max-w-md">
              Invite your friends and earn {commissionRate}% commission on every order they place. Forever!
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="px-4 py-2 rounded-full bg-primary-foreground/20 border border-primary-foreground/30">
              <span className="text-primary-foreground font-bold text-lg md:text-xl">
                {commissionRate}% Lifetime Commission
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="flex-1 bg-background/10 backdrop-blur-sm rounded-xl border border-primary-foreground/20 px-4 py-3 flex items-center">
            <input
              type="text"
              value={referralLink}
              readOnly
              className="flex-1 bg-transparent text-primary-foreground placeholder:text-primary-foreground/50 text-sm outline-none"
            />
          </div>
          <Button
            onClick={copyToClipboard}
            className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 font-semibold px-6"
          >
            <Copy className="w-4 h-4 mr-2" />
            Copy your link
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ShareBanner;
