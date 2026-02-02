import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Wallet, Clock } from "lucide-react";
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
      return <Badge className="bg-accent/20 text-accent border-accent/30">Completed</Badge>;
    case "processing":
      return <Badge className="bg-primary/20 text-primary border-primary/30">Processing</Badge>;
    case "pending":
      return <Badge className="bg-muted text-muted-foreground border-border">Pending</Badge>;
    case "failed":
      return <Badge className="bg-destructive/20 text-destructive border-destructive/30">Failed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const PayoutHistory = ({ payouts, isLoading }: PayoutHistoryProps) => {
  if (isLoading) {
    return (
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-display">
            <Wallet className="w-5 h-5 text-primary" />
            Payout History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Clock className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-display">
          <Wallet className="w-5 h-5 text-primary" />
          Payout History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {payouts.length === 0 ? (
          <div className="text-center py-8 px-4">
            <Wallet className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-muted-foreground">
              No payout details available yet. Your payout history will appear here once you start earning.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payouts.map((payout) => (
                  <TableRow key={payout.id}>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(payout.created_at), "MMM dd, yyyy")}
                    </TableCell>
                    <TableCell className="font-semibold">
                      ${Number(payout.amount).toFixed(2)}
                    </TableCell>
                    <TableCell className="capitalize">
                      {payout.payment_method || "—"}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(payout.status)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PayoutHistory;
