import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wallet, Clock, CheckCircle, XCircle, Hourglass, CreditCard, Building2, Bitcoin } from "lucide-react";
import { format } from "date-fns";

interface Payout {
  id: string;
  amount: number;
  status: string;
  payment_method: string | null;
  created_at: string;
  processed_at: string | null;
}

interface PayoutHistoryProps {
  payouts: Payout[];
  isLoading?: boolean;
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case "completed":
      return (
        <Badge className="bg-accent/20 text-accent border-accent/30 text-[10px] sm:text-xs gap-1">
          <CheckCircle className="w-3 h-3" />
          Completed
        </Badge>
      );
    case "processing":
      return (
        <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px] sm:text-xs gap-1">
          <Clock className="w-3 h-3" />
          Processing
        </Badge>
      );
    case "pending":
      return (
        <Badge className="bg-warning/20 text-warning border-warning/30 text-[10px] sm:text-xs gap-1">
          <Hourglass className="w-3 h-3" />
          Pending
        </Badge>
      );
    case "failed":
      return (
        <Badge className="bg-destructive/20 text-destructive border-destructive/30 text-[10px] sm:text-xs gap-1">
          <XCircle className="w-3 h-3" />
          Failed
        </Badge>
      );
    default:
      return <Badge variant="outline" className="text-[10px] sm:text-xs">{status}</Badge>;
  }
};

const getPaymentMethodIcon = (method: string | null) => {
  switch (method) {
    case "upi":
      return <CreditCard className="w-4 h-4 text-primary" />;
    case "bank":
      return <Building2 className="w-4 h-4 text-primary" />;
    case "crypto":
      return <Bitcoin className="w-4 h-4 text-warning" />;
    default:
      return <Wallet className="w-4 h-4 text-muted-foreground" />;
  }
};

const getPaymentMethodLabel = (method: string | null) => {
  switch (method) {
    case "upi":
      return "UPI";
    case "bank":
      return "Bank";
    case "crypto":
      return "USDT";
    default:
      return "—";
  }
};

const PayoutHistory = ({ payouts, isLoading }: PayoutHistoryProps) => {
  if (isLoading) {
    return (
      <Card className="bg-card/50 border-border/50">
        <CardHeader className="p-3 sm:p-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg font-display">
            <Wallet className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            Payout History
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-6 pt-0">
          <div className="flex items-center justify-center py-8">
            <Clock className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader className="p-3 sm:p-6">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg font-display">
          <Wallet className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          Payout History
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3 sm:p-6 pt-0">
        {payouts.length === 0 ? (
          <div className="text-center py-6 sm:py-8 px-4">
            <Wallet className="w-10 h-10 sm:w-12 sm:h-12 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-xs sm:text-sm text-muted-foreground">
              No payout history yet. Request your first withdrawal to see it here.
            </p>
          </div>
        ) : (
          <div className="space-y-2 sm:space-y-3">
            {payouts.map((payout) => (
              <div 
                key={payout.id} 
                className="flex items-center justify-between p-3 sm:p-4 rounded-xl bg-muted/30 border border-border/50"
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-background flex items-center justify-center border border-border shrink-0">
                    {getPaymentMethodIcon(payout.payment_method)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm sm:text-base">{getPaymentMethodLabel(payout.payment_method)}</p>
                      {getStatusBadge(payout.status)}
                    </div>
                    <p className="text-[10px] sm:text-xs text-muted-foreground">
                      {format(new Date(payout.created_at), "MMM dd, yyyy 'at' h:mm a")}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-base sm:text-lg text-primary">
                    ${Number(payout.amount).toFixed(2)}
                  </p>
                  {payout.processed_at && payout.status === "completed" && (
                    <p className="text-[10px] sm:text-xs text-muted-foreground">
                      Paid {format(new Date(payout.processed_at), "MMM dd")}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PayoutHistory;