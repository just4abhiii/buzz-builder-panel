import { Clock, Info, Zap, TrendingUp, Shield, Timer, Droplets } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DripFeedSectionProps {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  runs: string;
  onRunsChange: (runs: string) => void;
  interval: string;
  onIntervalChange: (interval: string) => void;
  intervalUnit: "minutes" | "hours" | "days";
  onIntervalUnitChange: (unit: "minutes" | "hours" | "days") => void;
  quantity: number;
  minQuantity: number;
}

const presets = [
  { 
    name: "Fast", 
    icon: Zap, 
    runs: 5, 
    interval: 30, 
    unit: "minutes" as const,
    desc: "~2.5 hrs",
    color: "bg-warning/10 text-warning border-warning/20"
  },
  { 
    name: "Natural", 
    icon: TrendingUp, 
    runs: 10, 
    interval: 2, 
    unit: "hours" as const,
    desc: "~20 hrs",
    color: "bg-success/10 text-success border-success/20"
  },
  { 
    name: "Safe", 
    icon: Shield, 
    runs: 7, 
    interval: 1, 
    unit: "days" as const,
    desc: "~7 days",
    color: "bg-primary/10 text-primary border-primary/20"
  },
  { 
    name: "Slow", 
    icon: Timer, 
    runs: 14, 
    interval: 12, 
    unit: "hours" as const,
    desc: "~1 week",
    color: "bg-accent/10 text-accent border-accent/20"
  },
];

const DripFeedSection = ({
  enabled,
  onEnabledChange,
  runs,
  onRunsChange,
  interval,
  onIntervalChange,
  intervalUnit,
  onIntervalUnitChange,
  quantity,
  minQuantity,
}: DripFeedSectionProps) => {
  const parsedRuns = parseInt(runs) || 0;
  const parsedInterval = parseInt(interval) || 0;
  const perBatch = parsedRuns > 0 ? Math.floor(quantity / parsedRuns) : 0;

  const getTotalTime = () => {
    if (!parsedRuns || !parsedInterval) return null;
    const totalMinutes = parsedInterval * (parsedRuns - 1);
    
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
      const hours = parsedInterval * (parsedRuns - 1);
      if (hours >= 24) {
        displayValue = +(hours / 24).toFixed(1);
        displayUnit = displayValue === 1 ? "day" : "days";
      } else {
        displayValue = hours;
        displayUnit = displayValue === 1 ? "hr" : "hrs";
      }
    } else {
      const days = parsedInterval * (parsedRuns - 1);
      displayValue = days;
      displayUnit = days === 1 ? "day" : "days";
    }
    
    return `${displayValue} ${displayUnit}`;
  };

  const applyPreset = (preset: typeof presets[0]) => {
    onRunsChange(preset.runs.toString());
    onIntervalChange(preset.interval.toString());
    onIntervalUnitChange(preset.unit);
  };

  const isValidDripFeed = parsedRuns >= 2 && parsedInterval >= 1 && perBatch >= minQuantity;
  const totalTime = getTotalTime();

  return (
    <div className="rounded-xl bg-gradient-to-br from-card to-card/80 border-2 border-primary/15 shadow-lg overflow-hidden">
      {/* Header Toggle */}
      <div 
        className={`flex items-center justify-between p-4 cursor-pointer transition-all ${
          enabled 
            ? 'bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10' 
            : 'hover:bg-muted/30'
        }`}
        onClick={() => onEnabledChange(!enabled)}
      >
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl transition-all shadow-sm ${
            enabled 
              ? 'bg-gradient-to-br from-primary to-accent text-white shadow-lg' 
              : 'bg-muted text-muted-foreground'
          }`}>
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-foreground text-sm sm:text-base">Drip-Feed Delivery</h3>
              {enabled && totalTime && (
                <span className="text-xs bg-gradient-to-r from-primary to-accent text-white px-2.5 py-0.5 rounded-full font-bold hidden sm:inline shadow-sm">
                  {totalTime}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground font-medium">
              {enabled ? '✨ Gradual, natural delivery enabled' : 'Split order into multiple batches'}
            </p>
          </div>
        </div>
        <Switch 
          checked={enabled} 
          onCheckedChange={onEnabledChange}
          onClick={(e) => e.stopPropagation()}
          className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-primary data-[state=checked]:to-accent"
        />
      </div>

      {/* Expandable Content */}
      {enabled && (
        <div className="px-4 pb-4 space-y-4 border-t border-primary/10 pt-4">
          {/* Quick Presets - Horizontal scroll on mobile */}
          <div className="space-y-2.5">
            <Label className="text-xs text-primary uppercase tracking-wider font-bold flex items-center gap-2">
              <Zap className="w-3.5 h-3.5" />
              Quick Presets
            </Label>
            <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
              {presets.map((preset) => (
                <Button
                  key={preset.name}
                  type="button"
                  variant="outline"
                  className={`flex-shrink-0 h-auto py-2.5 px-4 flex items-center gap-2.5 border-2 transition-all hover:scale-[1.02] ${preset.color} hover:shadow-md`}
                  onClick={() => applyPreset(preset)}
                >
                  <div className="w-8 h-8 rounded-lg bg-current/10 flex items-center justify-center">
                    <preset.icon className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-sm">{preset.name}</div>
                    <div className="text-[10px] opacity-75 font-medium">{preset.desc}</div>
                  </div>
                </Button>
              ))}
            </div>
          </div>

          {/* Custom Settings - Stack on mobile */}
          <div className="space-y-3">
            <Label className="text-xs text-accent uppercase tracking-wider font-bold flex items-center gap-2">
              <TrendingUp className="w-3.5 h-3.5" />
              Custom Settings
            </Label>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Batches */}
              <div className="space-y-1.5">
                <Label htmlFor="runs" className="text-xs font-bold text-foreground">
                  Batches (runs)
                </Label>
                <Input
                  id="runs"
                  type="number"
                  placeholder="e.g., 10"
                  value={runs}
                  onChange={(e) => onRunsChange(e.target.value)}
                  min={2}
                  max={100}
                  className="h-11 border-2 border-primary/20 focus:border-primary/50 font-medium"
                />
              </div>

              {/* Interval */}
              <div className="space-y-1.5">
                <Label htmlFor="interval" className="text-xs font-bold text-foreground">
                  Interval
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="interval"
                    type="number"
                    placeholder="30"
                    value={interval}
                    onChange={(e) => onIntervalChange(e.target.value)}
                    min={1}
                    className="h-11 flex-1 border-2 border-primary/20 focus:border-primary/50 font-medium"
                  />
                  <Select value={intervalUnit} onValueChange={onIntervalUnitChange}>
                    <SelectTrigger className="w-24 h-11 border-2 border-primary/20 font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="minutes">Min</SelectItem>
                      <SelectItem value="hours">Hours</SelectItem>
                      <SelectItem value="days">Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {/* Live Preview */}
          {quantity > 0 && parsedRuns > 0 && parsedInterval > 0 && (
            <div
              className={`rounded-xl p-4 ${
                isValidDripFeed 
                  ? "bg-gradient-to-br from-success/10 to-success/5 border-2 border-success/30" 
                  : "bg-gradient-to-br from-warning/10 to-warning/5 border-2 border-warning/30"
              }`}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className={`p-1.5 rounded-lg ${isValidDripFeed ? "bg-success/20" : "bg-warning/20"}`}>
                  <Clock className={`w-4 h-4 ${isValidDripFeed ? "text-success" : "text-warning"}`} />
                </div>
                <span className="text-sm font-bold text-foreground">Delivery Preview</span>
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="bg-background/80 rounded-lg px-3 py-2.5 border border-border/50">
                  <div className="text-muted-foreground font-semibold uppercase text-[10px]">Per batch</div>
                  <div className="font-extrabold text-foreground text-sm">~{perBatch.toLocaleString()}</div>
                </div>
                <div className="bg-background/80 rounded-lg px-3 py-2.5 border border-border/50">
                  <div className="text-muted-foreground font-semibold uppercase text-[10px]">Batches</div>
                  <div className="font-extrabold text-foreground text-sm">{parsedRuns}</div>
                </div>
                <div className="bg-background/80 rounded-lg px-3 py-2.5 border border-border/50">
                  <div className="text-muted-foreground font-semibold uppercase text-[10px]">Every</div>
                  <div className="font-extrabold text-foreground text-sm">{interval} {intervalUnit.slice(0, 3)}</div>
                </div>
                <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg px-3 py-2.5 border border-primary/20">
                  <div className="text-primary font-semibold uppercase text-[10px]">Total</div>
                  <div className="font-extrabold text-primary text-sm">{totalTime || '-'}</div>
                </div>
              </div>
              
              {!isValidDripFeed && perBatch < minQuantity && (
                <p className="text-xs text-warning mt-3 flex items-center gap-1.5 font-bold bg-warning/10 rounded-lg px-3 py-2">
                  <Info className="w-4 h-4" />
                  Min {minQuantity}/batch required
                </p>
              )}
            </div>
          )}

          {/* Info Tip */}
          <div className="flex items-start gap-2.5 text-xs bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 rounded-xl p-3">
            <div className="p-1 rounded-md bg-primary/10">
              <Info className="w-3.5 h-3.5 text-primary" />
            </div>
            <span className="font-medium text-foreground/80">Drip-feed mimics organic growth and reduces detection risk for safer delivery.</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default DripFeedSection;
