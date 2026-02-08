import { cn } from "@/lib/utils";
import { Smartphone, Bitcoin } from "lucide-react";

export type PaymentMethod = "cashfree" | "usdt";

interface PaymentMethodTabsProps {
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
}

export default function PaymentMethodTabs({ value, onChange }: PaymentMethodTabsProps) {
  return (
    <div className="flex w-full p-1.5 bg-muted/50 rounded-2xl border-2 border-border">
      <button
        onClick={() => onChange("cashfree")}
        className={cn(
          "flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200",
          value === "cashfree"
            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
            : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
        )}
      >
        <Smartphone className="w-4 h-4" />
        <span>UPI / Cards</span>
      </button>
      
      <button
        onClick={() => onChange("usdt")}
        className={cn(
          "flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-sm font-semibold transition-all duration-200",
          value === "usdt"
            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
            : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
        )}
      >
        <Bitcoin className="w-4 h-4" />
        <span>USDT Crypto</span>
      </button>
    </div>
  );
}
