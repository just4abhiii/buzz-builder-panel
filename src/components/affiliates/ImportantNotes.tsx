import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, DollarSign, Clock, ShieldAlert } from "lucide-react";

const ImportantNotes = () => {
  return (
    <Card className="bg-card/50 border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-display">
          <AlertCircle className="w-5 h-5 text-primary" />
          Important Notes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          <li className="flex items-start gap-3">
            <DollarSign className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
            <span className="text-sm text-muted-foreground">
              All payments are processed in USD. Currency conversion rates may apply for non-USD payment methods.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
            <span className="text-sm text-muted-foreground">
              Allow 3-5 business days for payment processing. You'll receive a confirmation email once your payment is sent.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
            <span className="text-sm text-muted-foreground">
              Fraudulent activity, including self-referrals or fake signups, will result in immediate account suspension and forfeiture of all earnings.
            </span>
          </li>
        </ul>
      </CardContent>
    </Card>
  );
};

export default ImportantNotes;
