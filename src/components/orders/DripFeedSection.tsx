import { useState, useMemo } from "react";
import { Clock, Info, Zap, TrendingUp, Shield, Timer, Droplets, Rocket, Sparkles, User, Pencil, ArrowRight, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUserSpeedTemplates, UserSpeedTemplate } from "@/hooks/useUserSpeedTemplates";
import EditSpeedTemplateDialog from "./EditSpeedTemplateDialog";
import { cn } from "@/lib/utils";

interface DripFeedSectionProps {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  quantityPerInterval: string;
  onQuantityPerIntervalChange: (quantity: string) => void;
  interval: string;
  onIntervalChange: (interval: string) => void;
  intervalUnit: "minutes" | "hours" | "days";
  onIntervalUnitChange: (unit: "minutes" | "hours" | "days") => void;
  quantity: number;
  minQuantity: number;
  serviceId?: string;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  zap: Zap,
  rocket: Rocket,
  trending: TrendingUp,
  shield: Shield,
  clock: Clock,
  timer: Timer,
  sparkles: Sparkles,
};

const colorMap: Record<string, { bgColor: string; borderColor: string; textColor: string; iconBg: string }> = {
  warning: { bgColor: "bg-warning/10", borderColor: "border-warning/30", textColor: "text-warning", iconBg: "bg-warning/20" },
  success: { bgColor: "bg-success/10", borderColor: "border-success/30", textColor: "text-success", iconBg: "bg-success/20" },
  primary: { bgColor: "bg-primary/10", borderColor: "border-primary/30", textColor: "text-primary", iconBg: "bg-primary/20" },
  accent: { bgColor: "bg-accent/10", borderColor: "border-accent/30", textColor: "text-accent", iconBg: "bg-accent/20" },
  destructive: { bgColor: "bg-destructive/10", borderColor: "border-destructive/30", textColor: "text-destructive", iconBg: "bg-destructive/20" },
};

const defaultPresets = [
  { 
    id: "default-fast",
    name: "Fast", 
    icon: Zap, 
    iconKey: "zap",
    quantityPerInterval: 200, 
    interval: 30, 
    unit: "minutes" as const,
    bgColor: "bg-warning/10",
    borderColor: "border-warning/30",
    textColor: "text-warning",
    iconBg: "bg-warning/20",
    isUserTemplate: false,
  },
  { 
    id: "default-natural",
    name: "Natural", 
    icon: TrendingUp, 
    iconKey: "trending",
    quantityPerInterval: 100, 
    interval: 1, 
    unit: "hours" as const,
    bgColor: "bg-success/10",
    borderColor: "border-success/30",
    textColor: "text-success",
    iconBg: "bg-success/20",
    isUserTemplate: false,
  },
  { 
    id: "default-safe",
    name: "Safe", 
    icon: Shield, 
    iconKey: "shield",
    quantityPerInterval: 50, 
    interval: 2, 
    unit: "hours" as const,
    bgColor: "bg-primary/10",
    borderColor: "border-primary/30",
    textColor: "text-primary",
    iconBg: "bg-primary/20",
    isUserTemplate: false,
  },
];

const DripFeedSection = ({
  enabled,
  onEnabledChange,
  quantityPerInterval,
  onQuantityPerIntervalChange,
  interval,
  onIntervalChange,
  intervalUnit,
  onIntervalUnitChange,
  quantity,
  minQuantity,
  serviceId,
}: DripFeedSectionProps) => {
  const { data: userTemplates = [] } = useUserSpeedTemplates(serviceId);
  const [editingTemplate, setEditingTemplate] = useState<UserSpeedTemplate | null>(null);
  
  const parsedQuantityPerInterval = parseInt(quantityPerInterval) || 0;
  const parsedInterval = parseInt(interval) || 0;

  // Calculate runs from total quantity and quantity per interval (round DOWN)
  const calculatedRuns = parsedQuantityPerInterval > 0 ? Math.floor(quantity / parsedQuantityPerInterval) : 0;

  // Filter user templates that match this service or are global
  const filteredUserTemplates = userTemplates.filter((t: UserSpeedTemplate) => 
    !t.service_id || t.service_id === serviceId
  );

  // Convert user templates to preset format
  const userPresets = filteredUserTemplates.map((t: UserSpeedTemplate) => {
    const colors = colorMap[t.color] || colorMap.primary;
    return {
      id: t.id,
      name: t.name,
      icon: iconMap[t.icon] || Zap,
      iconKey: t.icon,
      quantityPerInterval: t.quantity_per_interval || 100,
      interval: t.interval_value,
      unit: t.interval_unit as "minutes" | "hours" | "days",
      ...colors,
      isUserTemplate: true,
      templateData: t,
    };
  });

  // Calculate delivery preview with rounded time (round DOWN for runs)
  const deliveryPreview = useMemo(() => {
    if (!parsedQuantityPerInterval || parsedQuantityPerInterval <= 0 || !parsedInterval || quantity <= 0) {
      return null;
    }

    // Round DOWN to avoid overdelivery
    const runs = Math.floor(quantity / parsedQuantityPerInterval);
    if (runs < 1) return null;
    
    const actualQuantity = runs * parsedQuantityPerInterval;
    
    // Calculate total time in minutes
    let totalMinutes = parsedInterval * (runs - 1);
    if (intervalUnit === "hours") totalMinutes = parsedInterval * 60 * (runs - 1);
    if (intervalUnit === "days") totalMinutes = parsedInterval * 1440 * (runs - 1);
    
    // Format time nicely
    let timeString = "";
    if (totalMinutes < 60) {
      timeString = `~${Math.round(totalMinutes)} min`;
    } else if (totalMinutes < 1440) {
      const hours = Math.round(totalMinutes / 60);
      timeString = `~${hours} ${hours === 1 ? 'hour' : 'hours'}`;
    } else {
      const days = Math.round(totalMinutes / 1440 * 10) / 10;
      timeString = `~${days} ${days === 1 ? 'day' : 'days'}`;
    }

    return {
      runs,
      perRun: parsedQuantityPerInterval,
      interval: parsedInterval,
      unit: intervalUnit,
      totalTime: timeString,
      actualQuantity,
      isRounded: actualQuantity !== quantity,
      skippedQuantity: quantity - actualQuantity,
    };
  }, [quantity, parsedQuantityPerInterval, parsedInterval, intervalUnit]);

  const getTotalTime = () => {
    if (!calculatedRuns || !parsedInterval) return null;
    const totalMinutes = parsedInterval * (calculatedRuns - 1);
    
    let displayValue = 0;
    let displayUnit = "";
    
    if (intervalUnit === "minutes") {
      if (totalMinutes >= 1440) {
        displayValue = +(totalMinutes / 1440).toFixed(1);
        displayUnit = displayValue === 1 ? "day" : "days";
      } else if (totalMinutes >= 60) {
        displayValue = +(totalMinutes / 60).toFixed(1);
        displayUnit = displayValue === 1 ? "hr" : "hrs";
      } else {
        displayValue = totalMinutes;
        displayUnit = "min";
      }
    } else if (intervalUnit === "hours") {
      const hours = parsedInterval * (calculatedRuns - 1);
      if (hours >= 24) {
        displayValue = +(hours / 24).toFixed(1);
        displayUnit = displayValue === 1 ? "day" : "days";
      } else {
        displayValue = hours;
        displayUnit = displayValue === 1 ? "hr" : "hrs";
      }
    } else {
      const days = parsedInterval * (calculatedRuns - 1);
      displayValue = days;
      displayUnit = days === 1 ? "day" : "days";
    }
    
    return `${displayValue} ${displayUnit}`;
  };

  const applyPreset = (preset: typeof defaultPresets[0] | typeof userPresets[0]) => {
    onQuantityPerIntervalChange(preset.quantityPerInterval.toString());
    onIntervalChange(preset.interval.toString());
    onIntervalUnitChange(preset.unit);
  };

  const handleEditTemplate = (preset: typeof userPresets[0], e: React.MouseEvent) => {
    e.stopPropagation();
    if ('templateData' in preset) {
      setEditingTemplate(preset.templateData);
    }
  };

  const isValidDripFeed = parsedQuantityPerInterval >= 1 && parsedInterval >= 1 && parsedQuantityPerInterval <= quantity;
  const totalTime = getTotalTime();

  return (
    <>
      <div className="rounded-xl bg-gradient-to-br from-card to-card/80 border-2 border-primary/15 shadow-sm overflow-hidden">
        {/* Header Toggle */}
        <div 
          className={`flex items-center justify-between p-3 cursor-pointer transition-all touch-manipulation ${
            enabled 
              ? 'bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10' 
              : 'hover:bg-muted/30 active:bg-muted/40'
          }`}
          onClick={() => onEnabledChange(!enabled)}
        >
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
            <div className={`p-2 rounded-lg sm:rounded-xl transition-all shrink-0 ${
              enabled 
                ? 'bg-gradient-to-br from-primary to-accent text-white shadow-md' 
                : 'bg-muted text-muted-foreground'
            }`}>
              <Droplets className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h3 className="font-bold text-foreground text-sm truncate">Drip-Feed</h3>
                {enabled && totalTime && (
                  <span className="text-[9px] sm:text-[10px] bg-gradient-to-r from-primary to-accent text-white px-1.5 sm:px-2 py-0.5 rounded-full font-bold shadow-sm whitespace-nowrap">
                    {totalTime}
                  </span>
                )}
              </div>
              <p className="text-[9px] sm:text-[10px] text-muted-foreground font-medium truncate">
                {enabled ? '✨ Natural delivery' : 'Gradual delivery'}
              </p>
            </div>
          </div>
          <Switch 
            checked={enabled} 
            onCheckedChange={onEnabledChange}
            onClick={(e) => e.stopPropagation()}
            className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-primary data-[state=checked]:to-accent shrink-0 ml-2"
          />
        </div>

        {/* Expandable Content */}
        {enabled && (
          <div className="px-3 pb-3 space-y-3 border-t border-primary/10 pt-3">
            {/* Quick Presets */}
            <div className="space-y-1.5">
              <Label className="text-[9px] sm:text-[10px] text-primary uppercase tracking-wider font-bold flex items-center gap-1">
                <Zap className="w-3 h-3" />
                Quick Presets
              </Label>
              <div className="grid grid-cols-3 gap-1.5">
                {/* Default Presets */}
                {defaultPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={cn(
                      "relative flex flex-col items-center justify-center p-2 rounded-lg border-2 transition-shadow touch-manipulation min-h-[60px]",
                      preset.bgColor, preset.borderColor, "hover:shadow-md active:scale-[0.98]"
                    )}
                    onClick={() => applyPreset(preset)}
                  >
                    <div className={cn("w-6 h-6 rounded-md flex items-center justify-center mb-0.5", preset.iconBg)}>
                      <preset.icon className={cn("w-3 h-3", preset.textColor)} />
                    </div>
                    <span className={cn("font-semibold text-[9px] sm:text-[10px] truncate max-w-full", preset.textColor)}>{preset.name}</span>
                    <span className={cn("text-[7px] sm:text-[8px] opacity-70 font-medium", preset.textColor)}>
                      {preset.quantityPerInterval}/{preset.interval}{preset.unit.slice(0, 1)}
                    </span>
                  </button>
                ))}
                
                {/* User Templates - merged in same grid */}
                {userPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={cn(
                      "group relative flex flex-col items-center justify-center p-2 rounded-lg border-2 transition-shadow touch-manipulation min-h-[60px]",
                      preset.bgColor, preset.borderColor, "hover:shadow-md active:scale-[0.98]"
                    )}
                    onClick={() => applyPreset(preset)}
                  >
                    {/* Edit Button */}
                    <button
                      type="button"
                      onClick={(e) => handleEditTemplate(preset, e)}
                      className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent hover:bg-accent/80 flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity touch-manipulation"
                    >
                      <Pencil className="w-2 h-2 text-accent-foreground" />
                    </button>
                    
                    {/* User badge */}
                    <div className="absolute -top-0.5 -left-0.5 w-3 h-3 rounded-full bg-accent/20 flex items-center justify-center">
                      <User className="w-2 h-2 text-accent" />
                    </div>
                    
                    <div className={cn("w-6 h-6 rounded-md flex items-center justify-center mb-0.5", preset.iconBg)}>
                      <preset.icon className={cn("w-3 h-3", preset.textColor)} />
                    </div>
                    <span className={cn("font-semibold text-[9px] sm:text-[10px] truncate max-w-full", preset.textColor)}>{preset.name}</span>
                    <span className={cn("text-[7px] sm:text-[8px] opacity-70 font-medium", preset.textColor)}>
                      {preset.quantityPerInterval}/{preset.interval}{preset.unit.slice(0, 1)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Settings */}
            <div className="space-y-1.5">
              <Label className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider font-bold flex items-center gap-1">
                <Timer className="w-3 h-3" />
                Custom Settings
              </Label>
              
              <div className="grid grid-cols-2 gap-2">
                {/* Quantity per Interval */}
                <div className="space-y-0.5">
                  <Label htmlFor="quantity-per-interval" className="text-[9px] sm:text-[10px] font-bold text-foreground">
                    Qty/Interval
                  </Label>
                  <Input
                    id="quantity-per-interval"
                    type="number"
                    placeholder="100"
                    value={quantityPerInterval}
                    onChange={(e) => onQuantityPerIntervalChange(e.target.value)}
                    min={1}
                    max={quantity}
                    className="h-9 sm:h-10 border-2 border-primary/20 focus:border-primary/50 font-medium text-sm touch-manipulation"
                  />
                </div>

                {/* Interval */}
                <div className="space-y-0.5">
                  <Label htmlFor="interval" className="text-[9px] sm:text-[10px] font-bold text-foreground">
                    Interval
                  </Label>
                  <div className="flex gap-1">
                    <Input
                      id="interval"
                      type="number"
                      placeholder="30"
                      value={interval}
                      onChange={(e) => onIntervalChange(e.target.value)}
                      min={1}
                      className="h-9 sm:h-10 flex-1 min-w-0 border-2 border-primary/20 focus:border-primary/50 font-medium text-sm touch-manipulation"
                    />
                    <Select value={intervalUnit} onValueChange={onIntervalUnitChange}>
                      <SelectTrigger className="w-16 sm:w-20 h-9 sm:h-10 border-2 border-primary/20 font-medium text-[10px] sm:text-xs px-1.5 touch-manipulation">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="minutes">Min</SelectItem>
                        <SelectItem value="hours">Hr</SelectItem>
                        <SelectItem value="days">Day</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Delivery Preview Card */}
              {deliveryPreview && quantity > 0 && (
                <div className="rounded-lg bg-gradient-to-br from-primary/10 via-accent/5 to-success/10 border border-primary/20 p-2 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-md bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                      <Timer className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-white" />
                    </div>
                    <div>
                      <h4 className="text-[10px] sm:text-xs font-semibold text-foreground">Preview</h4>
                    </div>
                  </div>

                  {/* Delivery Flow - Compact */}
                  <div className="flex items-center justify-between gap-1 p-1.5 sm:p-2 rounded-md bg-card/80 border border-border">
                    <div className="text-center flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-primary">{deliveryPreview.perRun}</p>
                      <p className="text-[7px] sm:text-[9px] text-muted-foreground">per run</p>
                    </div>
                    <ArrowRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-muted-foreground shrink-0" />
                    <div className="text-center flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-accent">{deliveryPreview.runs}×</p>
                      <p className="text-[7px] sm:text-[9px] text-muted-foreground">runs</p>
                    </div>
                    <ArrowRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-muted-foreground shrink-0" />
                    <div className="text-center flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-success">{deliveryPreview.totalTime}</p>
                      <p className="text-[7px] sm:text-[9px] text-muted-foreground">total</p>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="flex items-start gap-1 text-[9px] sm:text-[10px]">
                    <CheckCircle2 className="w-3 h-3 text-success shrink-0 mt-0.5" />
                    <span className="text-muted-foreground leading-tight">
                      <span className="font-semibold text-foreground">{deliveryPreview.perRun.toLocaleString()}</span> every{" "}
                      <span className="font-semibold text-foreground">{deliveryPreview.interval} {deliveryPreview.unit.slice(0, 3)}</span>
                      {deliveryPreview.isRounded && (
                        <span className="text-warning ml-1">
                          (Actual: {deliveryPreview.actualQuantity.toLocaleString()}, {deliveryPreview.skippedQuantity} skipped)
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              )}

              {!isValidDripFeed && parsedQuantityPerInterval > quantity && quantity > 0 && (
                <p className="text-[9px] sm:text-[10px] text-warning flex items-center gap-1 font-bold bg-warning/10 rounded-md px-2 py-1">
                  <Info className="w-3 h-3 shrink-0" />
                  Qty/interval can't exceed total
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Edit Template Dialog */}
      <EditSpeedTemplateDialog
        template={editingTemplate}
        open={!!editingTemplate}
        onOpenChange={(open) => !open && setEditingTemplate(null)}
      />
    </>
  );
};

export default DripFeedSection;