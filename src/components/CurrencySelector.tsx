import { forwardRef } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCurrencies, useUpdateProfile, useProfile } from "@/hooks/useProfile";
import { cn } from "@/lib/utils";

export const CurrencySelector = forwardRef<HTMLDivElement>((_, ref) => {
  const { data: currencies = [], isLoading } = useCurrencies();
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  
  const selectedCode = profile?.currency || "USD";
  const selectedCurrency = currencies.find(c => c.code === selectedCode);

  const handleSelect = (code: string) => {
    updateProfile.mutate({ currency: code });
  };

  if (isLoading) {
    return (
      <Button variant="ghost" size="sm" className="gap-2" disabled>
        <Globe className="w-4 h-4" />
        <span className="hidden sm:inline">...</span>
      </Button>
    );
  }

  return (
    <div ref={ref}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-1 px-2 h-8 rounded-lg hover:bg-secondary/80 min-w-[36px]">
            <span className="text-xs font-bold text-foreground">{selectedCurrency?.symbol || "$"}</span>
            <ChevronDown className="w-3 h-3 opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60 max-h-80 overflow-auto p-2 rounded-xl shadow-xl border-2 border-border/50 bg-popover z-50">
          {currencies.map((currency) => (
            <DropdownMenuItem
              key={currency.code}
              onClick={() => handleSelect(currency.code)}
              className={cn(
                "flex items-center justify-between cursor-pointer rounded-lg py-2.5 px-3",
                currency.code === selectedCode && "bg-primary/10 border-l-2 border-primary"
              )}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg w-7 text-center">{currency.symbol}</span>
                <div>
                  <p className="font-semibold">{currency.code}</p>
                  <p className="text-xs text-muted-foreground">{currency.name}</p>
                </div>
              </div>
              {currency.code === selectedCode && (
                <Check className="w-4 h-4 text-primary" />
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
});

CurrencySelector.displayName = "CurrencySelector";
