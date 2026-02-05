import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Check, X, Zap, TrendingUp, Shield, Settings2, Ban, RefreshCw, ArrowRight } from "lucide-react";
import { getEngagementConfig, calculateDripSettings } from "@/lib/engagementTypes";
import { cn } from "@/lib/utils";

interface ServiceData {
  id: string;
  name: string;
  price: number;
  min_quantity: number;
  max_quantity: number;
  provider_service_id: string | null;
}

interface ComboServiceCardProps {
  itemId: string;
  engagementType: string;
  ratioPercent: number;
  isBase: boolean;
  service: ServiceData | null;
  baseQuantity: number;
  defaultDripQtyPerRun: number;
  defaultDripInterval: number;
  defaultDripIntervalUnit: string;
  onDripSettingsChange: (
    itemId: string,
    settings: {
      quantity: number;
      drip_qty_per_run: number;
      drip_interval: number;
      drip_interval_unit: string;
      price: number;
    }
  ) => void;
}

type SpeedPreset = "fast" | "natural" | "safe" | "custom" | "none";

const SPEED_PRESETS: Record<SpeedPreset, { label: string; icon: React.ReactNode; multiplier: number }> = {
  fast: { label: "Fast", icon: <Zap className="h-3.5 w-3.5" />, multiplier: 2 },
  natural: { label: "Natural", icon: <TrendingUp className="h-3.5 w-3.5" />, multiplier: 1 },
  safe: { label: "Safe", icon: <Shield className="h-3.5 w-3.5" />, multiplier: 0.5 },
  custom: { label: "Custom", icon: <Settings2 className="h-3.5 w-3.5" />, multiplier: 1 },
  none: { label: "None", icon: <Ban className="h-3.5 w-3.5" />, multiplier: 0 },
};

export const ComboServiceCard = ({
  itemId,
  engagementType,
  ratioPercent,
  isBase,
  service,
  baseQuantity,
  defaultDripQtyPerRun,
  defaultDripInterval,
  defaultDripIntervalUnit,
  onDripSettingsChange,
}: ComboServiceCardProps) => {
  const config = getEngagementConfig(engagementType);
  
  // Calculate initial quantity based on ratio
  const calculateQuantity = () => {
    if (isBase) return baseQuantity;
    const calculated = Math.floor(baseQuantity * (ratioPercent / 100));
    return Math.max(calculated, service?.min_quantity || 1);
  };

  const [quantity, setQuantity] = useState(calculateQuantity());
  const [quantityInput, setQuantityInput] = useState(String(calculateQuantity()));
  const [isUserEditing, setIsUserEditing] = useState(false);
  const [dripQtyPerRun, setDripQtyPerRun] = useState(defaultDripQtyPerRun);
  const [dripQtyPerRunInput, setDripQtyPerRunInput] = useState(String(defaultDripQtyPerRun));
  const [dripInterval, setDripInterval] = useState(defaultDripInterval);
  const [dripIntervalInput, setDripIntervalInput] = useState(String(defaultDripInterval));
  const [dripIntervalUnit, setDripIntervalUnit] = useState(defaultDripIntervalUnit);
  const [speedPreset, setSpeedPreset] = useState<SpeedPreset>("natural");

  // Recalculate quantity when base quantity changes (only if user not actively editing)
  useEffect(() => {
    if (!isUserEditing) {
      const newQty = calculateQuantity();
      setQuantity(newQty);
      setQuantityInput(String(newQty));
    }
  }, [baseQuantity, ratioPercent, isBase]);

  // Calculate drip settings and price
  const minQty = service?.min_quantity || 1;
  const dripSettings = calculateDripSettings(quantity, dripQtyPerRun, minQty);
  const price = service ? (quantity / 1000) * service.price : 0;
  const meetsMinimum = quantity >= minQty || quantity === 0;
  
  // Smart drip logic - determines if order will be drip-feed or direct
  const willBeDripFeed = quantity > minQty && dripQtyPerRun >= minQty && dripInterval > 0;

  // Notify parent of changes
  useEffect(() => {
    onDripSettingsChange(itemId, {
      quantity,
      drip_qty_per_run: dripSettings.drip_quantity_per_run,
      drip_interval: dripInterval,
      drip_interval_unit: dripIntervalUnit,
      price,
    });
  }, [quantity, dripQtyPerRun, dripInterval, dripIntervalUnit, price]);

  // Apply speed preset
  const applySpeedPreset = (preset: SpeedPreset) => {
    // None preset - disable this service
    if (preset === "none") {
      setSpeedPreset("none");
      setQuantity(0);
      setDripQtyPerRun(0);
      return;
    }
    
    // Re-enable: restore quantity first if it was 0
    const currentQty = quantity === 0 ? calculateQuantity() : quantity;
    if (quantity === 0) {
      setQuantity(currentQty);
    }
    
    setSpeedPreset(preset);
    
    if (preset === "custom") return;

    const baseQtyPerRun = Math.max(Math.floor(currentQty / 10), minQty);
    const multiplier = SPEED_PRESETS[preset].multiplier;
    setDripQtyPerRun(Math.max(Math.floor(baseQtyPerRun * multiplier), minQty));
    
    if (preset === "fast") {
      setDripInterval(30);
      setDripIntervalInput("30");
      setDripIntervalUnit("minutes");
    } else if (preset === "natural") {
      setDripInterval(1);
      setDripIntervalInput("1");
      setDripIntervalUnit("hours");
    } else if (preset === "safe") {
      setDripInterval(2);
      setDripIntervalInput("2");
      setDripIntervalUnit("hours");
    }
    
    // Update drip qty input
    const newDripQty = Math.max(Math.floor(baseQtyPerRun * multiplier), minQty);
    setDripQtyPerRunInput(String(newDripQty));
  };

  const isDisabled = speedPreset === "none";

  if (!service) {
    return (
      <Card className="border-destructive/50 bg-destructive/5">
        <CardContent className="p-4">
          <p className="text-sm text-destructive">Service not found for {config.label}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn(
      "overflow-hidden relative",
      isDisabled 
        ? "opacity-50 border-2 border-dashed border-muted-foreground/30 bg-muted/30" 
        : cn("border-2 border-border shadow-sm hover:shadow-md bg-violet-50 dark:bg-violet-500/10")
    )}>
      {/* Top gradient border - same as bottom bar */}
      {!isDisabled && (
        <div className="h-1 w-full bg-gradient-to-r from-primary via-purple-500 to-pink-500" />
      )}
      
      {/* Header */}
      <CardHeader className="pb-3 pt-4 px-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <span className={cn(
              "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-base",
              config.bgColor
            )}>
              {config.icon}
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={cn("font-semibold text-sm", isDisabled ? "text-muted-foreground" : config.textColor)}>
                {config.label}
              </span>
              {isBase && (
                <Badge className="text-[10px] h-4 px-1.5 bg-primary/20 text-primary border-0">
                  BASE
                </Badge>
              )}
              {isDisabled ? (
                <Badge variant="secondary" className="text-[10px] h-4 px-1.5">OFF</Badge>
              ) : meetsMinimum ? (
                <Check className="h-4 w-4 text-success flex-shrink-0" />
              ) : (
                <X className="h-4 w-4 text-destructive flex-shrink-0" />
              )}
            </div>
          </div>
          
          <div className="text-right flex-shrink-0">
            <p className={cn("font-bold text-sm", isDisabled ? "text-muted-foreground" : "text-primary")}>
              ${price.toFixed(4)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {quantity.toLocaleString()} qty • {dripSettings.drip_runs} runs
            </p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4 pt-0 px-4 pb-4">
        {/* Service Info with clear Min display */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span className="text-muted-foreground">ID: {service.provider_service_id}</span>
          <span className="text-muted-foreground">•</span>
          <Badge 
            variant="outline" 
            className={cn(
              "text-[10px] h-5 font-bold px-2",
              quantity > 0 && quantity < minQty 
                ? "border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400" 
                : "border-primary/30 bg-primary/5"
            )}
          >
            Min: {minQty.toLocaleString()}
          </Badge>
          {quantity > 0 && quantity < minQty && (
            <Badge variant="outline" className="text-[10px] h-5 border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400">
              ⚡ Direct Order
            </Badge>
          )}
        </div>

        {/* Quantity Input */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium flex items-center justify-between">
            <span>Quantity</span>
            {!meetsMinimum && !isDisabled && quantity > 0 && (
              <span className="text-destructive font-normal">Must be ≥ {minQty}</span>
            )}
          </Label>
          <Input
            type="text"
            inputMode="numeric"
            value={quantityInput}
            onFocus={() => setIsUserEditing(true)}
            onBlur={() => {
              setIsUserEditing(false);
              // On blur, ensure we have a valid number
              const val = parseInt(quantityInput) || 0;
              setQuantity(val);
              setQuantityInput(String(val));
            }}
            onChange={(e) => {
              const rawValue = e.target.value;
              // Allow empty string while typing
              if (rawValue === "" || /^\d*$/.test(rawValue)) {
                setQuantityInput(rawValue);
                const val = parseInt(rawValue) || 0;
                setQuantity(val);
                if (val > 0 && speedPreset === "none") {
                  setSpeedPreset("natural");
                }
              }
            }}
            className="h-10 text-base"
            disabled={isDisabled}
          />
        </div>

        {/* Speed Presets - 5 buttons in a row */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium">Speed</Label>
          <div className="grid grid-cols-5 gap-1.5">
            {(["fast", "natural", "safe", "custom", "none"] as SpeedPreset[]).map((preset) => (
              <Button
                key={preset}
                variant={speedPreset === preset ? (preset === "none" ? "destructive" : "default") : "outline"}
                size="sm"
                className={cn(
                  "h-9 text-xs gap-1 px-2",
                  speedPreset === preset && preset !== "none" && "shadow-md",
                  preset === "none" && speedPreset === preset && "bg-muted-foreground"
                )}
                onClick={() => applySpeedPreset(preset)}
              >
                {SPEED_PRESETS[preset].icon}
                <span className="hidden sm:inline">{SPEED_PRESETS[preset].label}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Drip Settings - only show when not disabled */}
        {!isDisabled && (
          <div className="space-y-1.5">
            <Label className="text-xs font-medium">Drip Settings</Label>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <p className="text-[11px] text-muted-foreground mb-1">Per Run</p>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={dripQtyPerRunInput}
                  onBlur={() => {
                    const val = parseInt(dripQtyPerRunInput) || 0;
                    setDripQtyPerRun(val);
                    setDripQtyPerRunInput(String(val));
                  }}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === "" || /^\d*$/.test(raw)) {
                      setDripQtyPerRunInput(raw);
                      setDripQtyPerRun(parseInt(raw) || 0);
                      setSpeedPreset("custom");
                    }
                  }}
                  className="h-10 text-sm"
                />
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground mb-1">Every</p>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={dripIntervalInput}
                  onBlur={() => {
                    const val = parseInt(dripIntervalInput) || 0;
                    setDripInterval(val);
                    setDripIntervalInput(String(val));
                  }}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === "" || /^\d*$/.test(raw)) {
                      setDripIntervalInput(raw);
                      setDripInterval(parseInt(raw) || 0);
                      setSpeedPreset("custom");
                    }
                  }}
                  className="h-10 text-sm"
                />
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground mb-1">Unit</p>
                <Select
                  value={dripIntervalUnit}
                  onValueChange={(v) => {
                    setDripIntervalUnit(v);
                    setSpeedPreset("custom");
                  }}
                >
                  <SelectTrigger className="h-10 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="minutes">min</SelectItem>
                    <SelectItem value="hours">hr</SelectItem>
                    <SelectItem value="days">day</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {/* Total Delivery Summary */}
        {!isDisabled && quantity > 0 && (
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-border flex-wrap">
            <Badge 
              variant="outline"
              className={cn(
                "text-[10px] h-5 font-semibold gap-1",
                willBeDripFeed 
                  ? "border-primary/50 bg-primary/10 text-primary" 
                  : "border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400"
              )}
            >
              {willBeDripFeed ? (
                <>
                  <RefreshCw className="h-3 w-3" />
                  Drip-Feed
                </>
              ) : (
                <>
                  <ArrowRight className="h-3 w-3" />
                  Direct Order
                </>
              )}
            </Badge>
            <span className="text-xs text-muted-foreground">
              {willBeDripFeed 
                ? `${dripSettings.drip_runs} runs × ${dripSettings.drip_quantity_per_run} = ${dripSettings.effective_quantity.toLocaleString()}`
                : `Single batch of ${quantity.toLocaleString()}`
              }
            </span>
          </div>
        )}
        
        {/* Disabled message */}
        {isDisabled && (
          <div className="text-center py-2 border-t border-dashed border-muted-foreground/20">
            <p className="text-xs text-muted-foreground">This service won't be ordered</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
