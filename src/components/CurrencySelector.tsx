import { useState } from "react";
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

export const CurrencySelector = () => {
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
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2 px-3">
          <span className="text-base">{selectedCurrency?.symbol || "$"}</span>
          <span className="hidden sm:inline text-sm font-medium">{selectedCode}</span>
          <ChevronDown className="w-3 h-3 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 max-h-80 overflow-auto">
        {currencies.map((currency) => (
          <DropdownMenuItem
            key={currency.code}
            onClick={() => handleSelect(currency.code)}
            className={cn(
              "flex items-center justify-between cursor-pointer",
              currency.code === selectedCode && "bg-primary/10"
            )}
          >
            <div className="flex items-center gap-3">
              <span className="text-lg w-6">{currency.symbol}</span>
              <div>
                <p className="font-medium">{currency.code}</p>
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
  );
};
