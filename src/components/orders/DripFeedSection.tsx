import { motion, AnimatePresence } from "framer-motion";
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
    color: "bg-amber-500/10 text-amber-600 border-amber-500/20"
  },
  { 
    name: "Natural", 
    icon: TrendingUp, 
    runs: 10, 
    interval: 2, 
    unit: "hours" as const,
    desc: "~20 hrs",
    color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
  },
  { 
    name: "Safe", 
    icon: Shield, 
    runs: 7, 
    interval: 1, 
    unit: "days" as const,
    desc: "~7 days",
    color: "bg-blue-500/10 text-blue-600 border-blue-500/20"
  },
  { 
    name: "Slow", 
    icon: Timer, 
    runs: 14, 
    interval: 12, 
    unit: "hours" as const,
    desc: "~1 week",
    color: "bg-purple-500/10 text-purple-600 border-purple-500/20"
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
    <div className="rounded-xl bg-card border border-border shadow-sm overflow-hidden">
      {/* Header Toggle */}
      <div 
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/30 transition-colors"
        onClick={() => onEnabledChange(!enabled)}
      >
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg transition-colors ${enabled ? 'bg-primary/15' : 'bg-muted'}`}>
            <Droplets className={`w-5 h-5 transition-colors ${enabled ? 'text-primary' : 'text-muted-foreground'}`} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-foreground text-sm sm:text-base">Drip-Feed Delivery</h3>
              {enabled && totalTime && (
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium hidden sm:inline">
                  {totalTime}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {enabled ? 'Gradual, natural delivery enabled' : 'Split order into multiple batches'}
            </p>
          </div>
        </div>
        <Switch 
          checked={enabled} 
          onCheckedChange={onEnabledChange}
          onClick={(e) => e.stopPropagation()}
        />
      </div>

      <AnimatePresence>
        {enabled && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-4 border-t border-border pt-4">
              {/* Quick Presets - Horizontal scroll on mobile */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground uppercase tracking-wide">Quick Presets</Label>
                <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
                  {presets.map((preset) => (
                    <Button
                      key={preset.name}
                      type="button"
                      variant="outline"
                      className={`flex-shrink-0 h-auto py-2 px-3 flex items-center gap-2 border transition-all ${preset.color} hover:scale-105`}
                      onClick={() => applyPreset(preset)}
                    >
                      <preset.icon className="w-4 h-4" />
                      <div className="text-left">
                        <div className="font-medium text-xs">{preset.name}</div>
                        <div className="text-[10px] opacity-75">{preset.desc}</div>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Custom Settings - Stack on mobile */}
              <div className="space-y-3">
                <Label className="text-xs text-muted-foreground uppercase tracking-wide">Custom Settings</Label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Batches */}
                  <div className="space-y-1.5">
                    <Label htmlFor="runs" className="text-xs font-medium">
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
                      className="h-10"
                    />
                  </div>

                  {/* Interval */}
                  <div className="space-y-1.5">
                    <Label htmlFor="interval" className="text-xs font-medium">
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
                        className="h-10 flex-1"
                      />
                      <Select value={intervalUnit} onValueChange={onIntervalUnitChange}>
                        <SelectTrigger className="w-24 h-10">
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
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-lg p-3 ${
                    isValidDripFeed 
                      ? "bg-emerald-500/5 border border-emerald-500/20" 
                      : "bg-amber-500/5 border border-amber-500/20"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className={`w-4 h-4 ${isValidDripFeed ? "text-emerald-600" : "text-amber-600"}`} />
                    <span className="text-xs font-semibold text-foreground">Delivery Preview</span>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="bg-background/50 rounded px-2 py-1.5">
                      <div className="text-muted-foreground">Per batch</div>
                      <div className="font-semibold text-foreground">~{perBatch.toLocaleString()}</div>
                    </div>
                    <div className="bg-background/50 rounded px-2 py-1.5">
                      <div className="text-muted-foreground">Batches</div>
                      <div className="font-semibold text-foreground">{parsedRuns}</div>
                    </div>
                    <div className="bg-background/50 rounded px-2 py-1.5">
                      <div className="text-muted-foreground">Every</div>
                      <div className="font-semibold text-foreground">{interval} {intervalUnit.slice(0, 3)}</div>
                    </div>
                    <div className="bg-background/50 rounded px-2 py-1.5">
                      <div className="text-muted-foreground">Total</div>
                      <div className="font-semibold text-foreground">{totalTime || '-'}</div>
                    </div>
                  </div>
                  
                  {!isValidDripFeed && perBatch < minQuantity && (
                    <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                      <Info className="w-3 h-3" />
                      Min {minQuantity}/batch required
                    </p>
                  )}
                </motion.div>
              )}

              {/* Info Tip */}
              <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/30 rounded-lg p-2.5">
                <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-primary" />
                <span>Drip-feed mimics organic growth and reduces detection risk.</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DripFeedSection;
