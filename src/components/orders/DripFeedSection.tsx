import { useState, useMemo } from "react";
import { Clock, Info, Zap, TrendingUp, Shield, Timer, Droplets } from "lucide-react";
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

const defaultPresets = [
  { id: "fast", name: "Fast", icon: Zap, quantityPerInterval: 200, interval: 30, unit: "minutes" as const },
  { id: "natural", name: "Natural", icon: TrendingUp, quantityPerInterval: 100, interval: 1, unit: "hours" as const },
  { id: "safe", name: "Safe", icon: Shield, quantityPerInterval: 50, interval: 2, unit: "hours" as const },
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
  const calculatedRuns = parsedQuantityPerInterval > 0 ? Math.floor(quantity / parsedQuantityPerInterval) : 0;

  const deliveryPreview = useMemo(() => {
    if (!parsedQuantityPerInterval || parsedQuantityPerInterval <= 0 || !parsedInterval || quantity <= 0) {
      return null;
    }

    const runs = Math.floor(quantity / parsedQuantityPerInterval);
    if (runs < 1) return null;
    
    const actualQuantity = runs * parsedQuantityPerInterval;
    
    let totalMinutes = parsedInterval * (runs - 1);
    if (intervalUnit === "hours") totalMinutes = parsedInterval * 60 * (runs - 1);
    if (intervalUnit === "days") totalMinutes = parsedInterval * 1440 * (runs - 1);
    
    let timeString = "";
    if (totalMinutes < 60) {
      timeString = `~${Math.round(totalMinutes)} min`;
    } else if (totalMinutes < 1440) {
      const hours = Math.round(totalMinutes / 60);
      timeString = `~${hours}h`;
    } else {
      const days = Math.round(totalMinutes / 1440 * 10) / 10;
      timeString = `~${days}d`;
    }

    return { runs, perRun: parsedQuantityPerInterval, totalTime: timeString, actualQuantity };
  }, [quantity, parsedQuantityPerInterval, parsedInterval, intervalUnit]);

  const applyPreset = (preset: typeof defaultPresets[0]) => {
    onQuantityPerIntervalChange(preset.quantityPerInterval.toString());
    onIntervalChange(preset.interval.toString());
    onIntervalUnitChange(preset.unit);
  };

  const isValidDripFeed = parsedQuantityPerInterval >= 1 && parsedInterval >= 1 && parsedQuantityPerInterval <= quantity;

  return (
    <>
      <div className="rounded-xl bg-card border border-border overflow-hidden">
        {/* Header */}
        <div 
          className={cn(
            "flex items-center justify-between p-4 cursor-pointer",
            enabled && "bg-primary/5"
          )}
          onClick={() => onEnabledChange(!enabled)}
        >
          <div className="flex items-center gap-3">
            <div className={cn(
              "p-2 rounded-lg",
              enabled ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            )}>
              <Droplets className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-medium text-foreground">Drip-Feed</h3>
              <p className="text-xs text-muted-foreground">Gradual delivery over time</p>
            </div>
          </div>
          <Switch 
            checked={enabled} 
            onCheckedChange={onEnabledChange}
            onClick={(e) => e.stopPropagation()}
          />
        </div>

        {/* Content */}
        {enabled && (
          <div className="p-4 border-t border-border space-y-4">
            {/* Presets */}
            <div>
              <Label className="text-xs text-muted-foreground mb-2 block">Quick Presets</Label>
              <div className="grid grid-cols-3 gap-2">
                {defaultPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="flex flex-col items-center p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5"
                    onClick={() => applyPreset(preset)}
                  >
                    <preset.icon className="w-4 h-4 text-primary mb-1" />
                    <span className="text-xs font-medium">{preset.name}</span>
                    <span className="text-[10px] text-muted-foreground">
                      {preset.quantityPerInterval}/{preset.interval}{preset.unit[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Settings */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1.5 block">Qty/Interval</Label>
                <Input
                  type="number"
                  placeholder="100"
                  value={quantityPerInterval}
                  onChange={(e) => onQuantityPerIntervalChange(e.target.value)}
                  min={1}
                  max={quantity}
                />
              </div>
              <div>
                <Label className="text-xs mb-1.5 block">Interval</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="30"
                    value={interval}
                    onChange={(e) => onIntervalChange(e.target.value)}
                    min={1}
                    className="flex-1"
                  />
                  <Select value={intervalUnit} onValueChange={onIntervalUnitChange}>
                    <SelectTrigger className="w-20">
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

            {/* Preview */}
            {deliveryPreview && (
              <div className="p-3 rounded-lg bg-secondary/50 border border-border">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Delivery:</span>
                  <span className="font-medium">
                    {deliveryPreview.perRun} × {deliveryPreview.runs} runs = {deliveryPreview.actualQuantity}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm mt-1">
                  <span className="text-muted-foreground">Total Time:</span>
                  <span className="font-medium text-primary">{deliveryPreview.totalTime}</span>
                </div>
              </div>
            )}

            {!isValidDripFeed && parsedQuantityPerInterval > quantity && quantity > 0 && (
              <p className="text-xs text-warning flex items-center gap-1">
                <Info className="w-3 h-3" />
                Qty/interval can't exceed total
              </p>
            )}
          </div>
        )}
      </div>

      <EditSpeedTemplateDialog
        template={editingTemplate}
        open={!!editingTemplate}
        onOpenChange={(open) => !open && setEditingTemplate(null)}
      />
    </>
  );
};

export default DripFeedSection;
