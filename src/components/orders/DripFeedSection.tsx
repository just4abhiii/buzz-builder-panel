import { motion } from "framer-motion";
import { Clock, Info, Zap, TrendingUp, Shield, Timer } from "lucide-react";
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
    name: "Quick Boost", 
    icon: Zap, 
    runs: 5, 
    interval: 30, 
    unit: "minutes" as const,
    description: "Fast delivery over 2.5 hours",
    color: "text-warning"
  },
  { 
    name: "Natural Growth", 
    icon: TrendingUp, 
    runs: 10, 
    interval: 2, 
    unit: "hours" as const,
    description: "Spread over 20 hours",
    color: "text-success"
  },
  { 
    name: "Safe & Steady", 
    icon: Shield, 
    runs: 7, 
    interval: 1, 
    unit: "days" as const,
    description: "Organic growth over a week",
    color: "text-primary"
  },
  { 
    name: "Extended", 
    icon: Timer, 
    runs: 14, 
    interval: 12, 
    unit: "hours" as const,
    description: "Slow delivery over 7 days",
    color: "text-accent"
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

  // Calculate total time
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
        displayUnit = displayValue === 1 ? "hour" : "hours";
      } else {
        displayValue = totalMinutes;
        displayUnit = "minutes";
      }
    } else if (intervalUnit === "hours") {
      const hours = parsedInterval * (parsedRuns - 1);
      if (hours >= 24) {
        displayValue = +(hours / 24).toFixed(1);
        displayUnit = displayValue === 1 ? "day" : "days";
      } else {
        displayValue = hours;
        displayUnit = displayValue === 1 ? "hour" : "hours";
      }
    } else {
      const days = parsedInterval * (parsedRuns - 1);
      displayValue = days;
      displayUnit = days === 1 ? "day" : "days";
    }
    
    return { value: displayValue, unit: displayUnit };
  };

  const applyPreset = (preset: typeof presets[0]) => {
    onRunsChange(preset.runs.toString());
    onIntervalChange(preset.interval.toString());
    onIntervalUnitChange(preset.unit);
  };

  const isValidDripFeed = parsedRuns >= 2 && parsedInterval >= 1 && perBatch >= minQuantity;
  const totalTime = getTotalTime();

  return (
    <div className="rounded-xl bg-card p-6 border border-border shadow-md space-y-4">
      {/* Header with Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Clock className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Drip-Feed Mode</h2>
            <p className="text-xs text-muted-foreground">
              Gradual, natural-looking delivery
            </p>
          </div>
        </div>
        <Switch checked={enabled} onCheckedChange={onEnabledChange} />
      </div>

      {enabled && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="space-y-5 pt-4 border-t border-border"
        >
          {/* Why Drip Feed */}
          <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              <div className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Why use Drip-Feed?</span>
                <br />
                Mimics organic growth patterns, reduces risk of detection, and creates 
                a more natural engagement pattern on your content.
              </div>
            </div>
          </div>

          {/* Quick Presets */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Quick Presets</Label>
            <div className="grid grid-cols-2 gap-2">
              {presets.map((preset) => (
                <Button
                  key={preset.name}
                  type="button"
                  variant="outline"
                  className="h-auto py-3 px-3 flex flex-col items-start gap-1 hover:bg-primary/5 hover:border-primary/30"
                  onClick={() => applyPreset(preset)}
                >
                  <div className="flex items-center gap-2">
                    <preset.icon className={`w-4 h-4 ${preset.color}`} />
                    <span className="font-medium text-sm">{preset.name}</span>
                  </div>
                  <span className="text-xs text-muted-foreground text-left">
                    {preset.description}
                  </span>
                </Button>
              ))}
            </div>
          </div>

          {/* Custom Settings */}
          <div className="space-y-4">
            <Label className="text-sm font-medium">Custom Settings</Label>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="runs" className="text-xs text-muted-foreground">
                  Number of Batches
                </Label>
                <Input
                  id="runs"
                  type="number"
                  placeholder="e.g., 10"
                  value={runs}
                  onChange={(e) => onRunsChange(e.target.value)}
                  min={2}
                  max={100}
                  className="h-11"
                />
                <p className="text-xs text-muted-foreground">
                  Min: 2 batches
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="interval" className="text-xs text-muted-foreground">
                  Time Between Batches
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="interval"
                    type="number"
                    placeholder="30"
                    value={interval}
                    onChange={(e) => onIntervalChange(e.target.value)}
                    min={1}
                    className="h-11 flex-1"
                  />
                  <Select value={intervalUnit} onValueChange={onIntervalUnitChange}>
                    <SelectTrigger className="w-28 h-11">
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

          {/* Live Summary */}
          {quantity > 0 && parsedRuns > 0 && parsedInterval > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`p-4 rounded-lg border ${
                isValidDripFeed 
                  ? "bg-success/5 border-success/20" 
                  : "bg-warning/5 border-warning/20"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-1.5 rounded ${isValidDripFeed ? "bg-success/10" : "bg-warning/10"}`}>
                  <Clock className={`w-4 h-4 ${isValidDripFeed ? "text-success" : "text-warning"}`} />
                </div>
                <div className="flex-1 space-y-2">
                  <p className="font-medium text-sm text-foreground">
                    Delivery Preview
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">Per Batch:</span>
                      <span className="ml-1 font-medium text-foreground">
                        ~{perBatch.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Batches:</span>
                      <span className="ml-1 font-medium text-foreground">{parsedRuns}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Interval:</span>
                      <span className="ml-1 font-medium text-foreground">
                        {interval} {intervalUnit}
                      </span>
                    </div>
                    {totalTime && (
                      <div>
                        <span className="text-muted-foreground">Total Time:</span>
                        <span className="ml-1 font-medium text-foreground">
                          ~{totalTime.value} {totalTime.unit}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {!isValidDripFeed && perBatch < minQuantity && (
                    <p className="text-xs text-warning">
                      ⚠️ Each batch must be at least {minQuantity} items. 
                      Reduce the number of batches.
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default DripFeedSection;
