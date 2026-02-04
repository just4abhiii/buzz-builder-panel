import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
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
import { Check, X, Zap, TrendingUp, Shield, Settings2, ChevronDown, ChevronUp } from "lucide-react";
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

type SpeedPreset = "fast" | "natural" | "safe" | "custom";

const SPEED_PRESETS: Record<SpeedPreset, { label: string; icon: React.ReactNode; multiplier: number }> = {
  fast: { label: "Fast", icon: <Zap className="h-3 w-3" />, multiplier: 2 },
  natural: { label: "Natural", icon: <TrendingUp className="h-3 w-3" />, multiplier: 1 },
  safe: { label: "Safe", icon: <Shield className="h-3 w-3" />, multiplier: 0.5 },
  custom: { label: "Custom", icon: <Settings2 className="h-3 w-3" />, multiplier: 1 },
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
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Calculate initial quantity based on ratio
  const calculateQuantity = () => {
    if (isBase) return baseQuantity;
    const calculated = Math.floor(baseQuantity * (ratioPercent / 100));
    return Math.max(calculated, service?.min_quantity || 1);
  };

  const [quantity, setQuantity] = useState(calculateQuantity());
  const [dripQtyPerRun, setDripQtyPerRun] = useState(defaultDripQtyPerRun);
  const [dripInterval, setDripInterval] = useState(defaultDripInterval);
  const [dripIntervalUnit, setDripIntervalUnit] = useState(defaultDripIntervalUnit);
  const [speedPreset, setSpeedPreset] = useState<SpeedPreset>("natural");

  // Recalculate quantity when base quantity changes
  useEffect(() => {
    const newQty = calculateQuantity();
    setQuantity(newQty);
  }, [baseQuantity, ratioPercent, isBase]);

  // Calculate drip settings and price
  const minQty = service?.min_quantity || 1;
  const dripSettings = calculateDripSettings(quantity, dripQtyPerRun, minQty);
  const price = service ? (quantity / 1000) * service.price : 0;
  const meetsMinimum = quantity >= minQty;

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
    setSpeedPreset(preset);
    if (preset === "custom") return;

    const baseQtyPerRun = Math.max(Math.floor(quantity / 10), minQty);
    const multiplier = SPEED_PRESETS[preset].multiplier;
    setDripQtyPerRun(Math.max(Math.floor(baseQtyPerRun * multiplier), minQty));
    
    if (preset === "fast") {
      setDripInterval(30);
      setDripIntervalUnit("minutes");
    } else if (preset === "natural") {
      setDripInterval(1);
      setDripIntervalUnit("hours");
    } else if (preset === "safe") {
      setDripInterval(2);
      setDripIntervalUnit("hours");
    }
  };

  if (!service) {
    return (
      <Card className="border-destructive/50 bg-destructive/5">
        <CardContent className="p-3">
          <p className="text-sm text-destructive">Service not found for {config.label}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn(
      "overflow-hidden transition-all duration-200 border-2",
      isBase ? "border-primary/30 bg-primary/5" : "border-border hover:border-primary/20"
    )}>
      <CardContent className="p-0">
        {/* Compact Header - Always Visible */}
        <div 
          className="flex items-center justify-between p-3 cursor-pointer active:bg-muted/50 transition-colors"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className={cn(
              "flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-lg",
              config.bgColor
            )}>
              {config.icon}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={cn("font-semibold text-sm", config.textColor)}>
                  {config.label}
                </span>
                {isBase && (
                  <Badge className="text-[10px] h-4 px-1.5 bg-primary/20 text-primary border-0">
                    BASE
                  </Badge>
                )}
                {meetsMinimum ? (
                  <Check className="h-3.5 w-3.5 text-green-500 flex-shrink-0" />
                ) : (
                  <X className="h-3.5 w-3.5 text-destructive flex-shrink-0" />
                )}
              </div>
              <p className="text-[11px] text-muted-foreground truncate">
                {quantity.toLocaleString()} qty • {dripSettings.drip_runs} runs
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="text-right">
              <p className="font-bold text-sm text-primary">${price.toFixed(4)}</p>
              <p className="text-[10px] text-muted-foreground">{ratioPercent}%</p>
            </div>
            {isExpanded ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
        </div>

        {/* Expandable Details */}
        <div className={cn(
          "grid transition-all duration-200 ease-in-out",
          isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}>
          <div className="overflow-hidden">
            <div className="p-3 pt-0 space-y-3 border-t border-border/50">
              {/* Service Info */}
              <p className="text-[11px] text-muted-foreground bg-muted/50 px-2 py-1 rounded">
                ID: {service.provider_service_id} • Min: {minQty}
              </p>

              {/* Quantity Input */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">
                  Quantity {!isBase && <span className="text-muted-foreground">({ratioPercent}% of views)</span>}
                </Label>
                <Input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(minQty, parseInt(e.target.value) || minQty))}
                  min={minQty}
                  max={service.max_quantity}
                  className="h-10 text-base font-medium"
                />
              </div>

              {/* Speed Presets - Mobile Friendly */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Speed</Label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(Object.keys(SPEED_PRESETS) as SpeedPreset[]).map((preset) => (
                    <Button
                      key={preset}
                      variant={speedPreset === preset ? "default" : "outline"}
                      size="sm"
                      className={cn(
                        "h-9 text-xs px-1.5 gap-0.5",
                        speedPreset === preset && "shadow-md"
                      )}
                      onClick={() => applySpeedPreset(preset)}
                    >
                      {SPEED_PRESETS[preset].icon}
                      <span className="hidden xs:inline ml-0.5">{SPEED_PRESETS[preset].label}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Drip Settings - Compact Grid */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Drip Settings</Label>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-1">Per Run</p>
                    <Input
                      type="number"
                      value={dripQtyPerRun}
                      onChange={(e) => {
                        setDripQtyPerRun(parseInt(e.target.value) || minQty);
                        setSpeedPreset("custom");
                      }}
                      min={minQty}
                      className="h-9 text-sm"
                    />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-1">Every</p>
                    <Input
                      type="number"
                      value={dripInterval}
                      onChange={(e) => {
                        setDripInterval(parseInt(e.target.value) || 1);
                        setSpeedPreset("custom");
                      }}
                      min={1}
                      className="h-9 text-sm"
                    />
                  </div>
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-1">Unit</p>
                    <Select
                      value={dripIntervalUnit}
                      onValueChange={(v) => {
                        setDripIntervalUnit(v);
                        setSpeedPreset("custom");
                      }}
                    >
                      <SelectTrigger className="h-9 text-sm">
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
                
                {/* Runs Summary */}
                <div className="flex items-center justify-between bg-muted/50 rounded-lg px-3 py-2 mt-2">
                  <span className="text-xs text-muted-foreground">Total Delivery:</span>
                  <span className="text-xs font-semibold">
                    {dripSettings.drip_runs} runs × {dripSettings.drip_quantity_per_run} = {dripSettings.effective_quantity.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
