import { useState } from "react";
import { Clock, Info, Zap, TrendingUp, Shield, Timer, Droplets, Rocket, Sparkles, User, Pencil, Plus } from "lucide-react";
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
import { useUserSpeedTemplates, UserSpeedTemplate } from "@/hooks/useUserSpeedTemplates";
import EditSpeedTemplateDialog from "./EditSpeedTemplateDialog";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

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
    runs: 5, 
    interval: 30, 
    unit: "minutes" as const,
    desc: "~2.5 hrs",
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
    runs: 10, 
    interval: 2, 
    unit: "hours" as const,
    desc: "~20 hrs",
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
    runs: 7, 
    interval: 1, 
    unit: "days" as const,
    desc: "~7 days",
    bgColor: "bg-primary/10",
    borderColor: "border-primary/30",
    textColor: "text-primary",
    iconBg: "bg-primary/20",
    isUserTemplate: false,
  },
];

const getTimeDesc = (runs: number, intervalValue: number, intervalUnit: string) => {
  const totalMinutes = intervalValue * (runs - 1);
  if (intervalUnit === "minutes") {
    if (totalMinutes >= 1440) return `~${(totalMinutes / 1440).toFixed(1)} days`;
    if (totalMinutes >= 60) return `~${(totalMinutes / 60).toFixed(1)} hrs`;
    return `~${totalMinutes} min`;
  } else if (intervalUnit === "hours") {
    const hours = intervalValue * (runs - 1);
    if (hours >= 24) return `~${(hours / 24).toFixed(1)} days`;
    return `~${hours} hrs`;
  } else {
    return `~${intervalValue * (runs - 1)} days`;
  }
};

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
  serviceId,
}: DripFeedSectionProps) => {
  const navigate = useNavigate();
  const { data: userTemplates = [] } = useUserSpeedTemplates(serviceId);
  const [editingTemplate, setEditingTemplate] = useState<UserSpeedTemplate | null>(null);
  
  const parsedRuns = parseInt(runs) || 0;
  const parsedInterval = parseInt(interval) || 0;
  const perBatch = parsedRuns > 0 ? Math.floor(quantity / parsedRuns) : 0;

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
      runs: t.runs,
      interval: t.interval_value,
      unit: t.interval_unit as "minutes" | "hours" | "days",
      desc: getTimeDesc(t.runs, t.interval_value, t.interval_unit),
      ...colors,
      isUserTemplate: true,
      templateData: t,
    };
  });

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

  const applyPreset = (preset: typeof defaultPresets[0] | typeof userPresets[0]) => {
    onRunsChange(preset.runs.toString());
    onIntervalChange(preset.interval.toString());
    onIntervalUnitChange(preset.unit);
  };

  const handleEditTemplate = (preset: typeof userPresets[0], e: React.MouseEvent) => {
    e.stopPropagation();
    if ('templateData' in preset) {
      setEditingTemplate(preset.templateData);
    }
  };

  const isValidDripFeed = parsedRuns >= 2 && parsedInterval >= 1 && perBatch >= minQuantity;
  const totalTime = getTotalTime();

  return (
    <>
      <div className="rounded-xl bg-gradient-to-br from-card to-card/80 border-2 border-primary/15 shadow-lg overflow-hidden">
        {/* Header Toggle */}
        <div 
          className={`flex items-center justify-between p-3 sm:p-4 cursor-pointer transition-all ${
            enabled 
              ? 'bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10' 
              : 'hover:bg-muted/30'
          }`}
          onClick={() => onEnabledChange(!enabled)}
        >
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className={`p-2 sm:p-2.5 rounded-xl transition-all shadow-sm ${
              enabled 
                ? 'bg-gradient-to-br from-primary to-accent text-white shadow-lg' 
                : 'bg-muted text-muted-foreground'
            }`}>
              <Droplets className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-foreground text-sm sm:text-base">Drip-Feed Delivery</h3>
                {enabled && totalTime && (
                  <span className="text-[10px] sm:text-xs bg-gradient-to-r from-primary to-accent text-white px-2 py-0.5 rounded-full font-bold shadow-sm">
                    {totalTime}
                  </span>
                )}
              </div>
              <p className="text-[10px] sm:text-xs text-muted-foreground font-medium">
                {enabled ? '✨ Natural delivery enabled' : 'Split into batches'}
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
          <div className="px-3 sm:px-4 pb-3 sm:pb-4 space-y-3 sm:space-y-4 border-t border-primary/10 pt-3 sm:pt-4">
            {/* Quick Presets */}
            <div className="space-y-2">
              <Label className="text-[10px] sm:text-xs text-primary uppercase tracking-wider font-bold flex items-center gap-1.5">
                <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                Quick Presets
              </Label>
              <div className="grid grid-cols-3 gap-2">
                {defaultPresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={cn(
                      "relative flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl border-2 transition-all hover:scale-[1.02] active:scale-[0.98]",
                      preset.bgColor, preset.borderColor, "hover:shadow-md"
                    )}
                    onClick={() => applyPreset(preset)}
                  >
                    <div className={cn("w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center mb-1.5", preset.iconBg)}>
                      <preset.icon className={cn("w-3.5 h-3.5 sm:w-4 sm:h-4", preset.textColor)} />
                    </div>
                    <span className={cn("font-bold text-xs sm:text-sm truncate max-w-full px-1", preset.textColor)}>{preset.name}</span>
                    <span className={cn("text-[9px] sm:text-[10px] opacity-70 font-medium", preset.textColor)}>{preset.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* User Templates Section */}
            {(userPresets.length > 0) && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] sm:text-xs text-accent uppercase tracking-wider font-bold flex items-center gap-1.5">
                    <User className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    My Templates
                  </Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 text-[10px] text-muted-foreground hover:text-primary gap-1"
                    onClick={() => navigate("/settings")}
                  >
                    <Plus className="w-3 h-3" />
                    New
                  </Button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {userPresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={cn(
                        "group relative flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-xl border-2 transition-all hover:scale-[1.02] active:scale-[0.98]",
                        preset.bgColor, preset.borderColor, "hover:shadow-md"
                      )}
                      onClick={() => applyPreset(preset)}
                    >
                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={(e) => handleEditTemplate(preset, e)}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-accent hover:bg-accent/80 flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Pencil className="w-2.5 h-2.5 text-accent-foreground" />
                      </button>
                      
                      <div className={cn("w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center mb-1.5", preset.iconBg)}>
                        <preset.icon className={cn("w-3.5 h-3.5 sm:w-4 sm:h-4", preset.textColor)} />
                      </div>
                      <span className={cn("font-bold text-xs sm:text-sm truncate max-w-full px-1", preset.textColor)}>{preset.name}</span>
                      <span className={cn("text-[9px] sm:text-[10px] opacity-70 font-medium", preset.textColor)}>{preset.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Settings */}
            <div className="space-y-2">
              <Label className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider font-bold flex items-center gap-1.5">
                <Timer className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                Custom Settings
              </Label>
              
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                {/* Batches */}
                <div className="space-y-1">
                  <Label htmlFor="runs" className="text-[10px] sm:text-xs font-bold text-foreground">
                    Batches
                  </Label>
                  <Input
                    id="runs"
                    type="number"
                    placeholder="e.g., 10"
                    value={runs}
                    onChange={(e) => onRunsChange(e.target.value)}
                    min={2}
                    max={100}
                    className="h-10 sm:h-11 border-2 border-primary/20 focus:border-primary/50 font-medium text-sm"
                  />
                </div>

                {/* Interval */}
                <div className="space-y-1">
                  <Label htmlFor="interval" className="text-[10px] sm:text-xs font-bold text-foreground">
                    Interval
                  </Label>
                  <div className="flex gap-1.5">
                    <Input
                      id="interval"
                      type="number"
                      placeholder="30"
                      value={interval}
                      onChange={(e) => onIntervalChange(e.target.value)}
                      min={1}
                      className="h-10 sm:h-11 flex-1 border-2 border-primary/20 focus:border-primary/50 font-medium text-sm"
                    />
                    <Select value={intervalUnit} onValueChange={onIntervalUnitChange}>
                      <SelectTrigger className="w-[70px] sm:w-24 h-10 sm:h-11 border-2 border-primary/20 font-medium text-xs sm:text-sm px-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="minutes">Min</SelectItem>
                        <SelectItem value="hours">Hrs</SelectItem>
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
                className={cn(
                  "rounded-xl p-3",
                  isValidDripFeed 
                    ? "bg-gradient-to-br from-success/10 to-success/5 border-2 border-success/30" 
                    : "bg-gradient-to-br from-warning/10 to-warning/5 border-2 border-warning/30"
                )}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={cn("p-1 rounded-lg", isValidDripFeed ? "bg-success/20" : "bg-warning/20")}>
                    <Clock className={cn("w-3.5 h-3.5", isValidDripFeed ? "text-success" : "text-warning")} />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-foreground">Delivery Preview</span>
                </div>
                
                <div className="grid grid-cols-4 gap-1.5 sm:gap-2.5 text-xs">
                  <div className="bg-background/80 rounded-lg px-2 sm:px-3 py-2 border border-border/50">
                    <div className="text-muted-foreground font-semibold uppercase text-[8px] sm:text-[10px]">Per batch</div>
                    <div className="font-extrabold text-foreground text-xs sm:text-sm">~{perBatch.toLocaleString()}</div>
                  </div>
                  <div className="bg-background/80 rounded-lg px-2 sm:px-3 py-2 border border-border/50">
                    <div className="text-muted-foreground font-semibold uppercase text-[8px] sm:text-[10px]">Batches</div>
                    <div className="font-extrabold text-foreground text-xs sm:text-sm">{parsedRuns}</div>
                  </div>
                  <div className="bg-background/80 rounded-lg px-2 sm:px-3 py-2 border border-border/50">
                    <div className="text-muted-foreground font-semibold uppercase text-[8px] sm:text-[10px]">Every</div>
                    <div className="font-extrabold text-foreground text-xs sm:text-sm">{interval} {intervalUnit.slice(0, 1)}</div>
                  </div>
                  <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg px-2 sm:px-3 py-2 border border-primary/20">
                    <div className="text-primary font-semibold uppercase text-[8px] sm:text-[10px]">Total</div>
                    <div className="font-extrabold text-primary text-xs sm:text-sm">{totalTime || '-'}</div>
                  </div>
                </div>
                
                {!isValidDripFeed && perBatch < minQuantity && (
                  <p className="text-[10px] sm:text-xs text-warning mt-2 flex items-center gap-1.5 font-bold bg-warning/10 rounded-lg px-2 sm:px-3 py-1.5">
                    <Info className="w-3 h-3 sm:w-4 sm:h-4 shrink-0" />
                    Min {minQuantity}/batch required
                  </p>
                )}
              </div>
            )}

            {/* Info Tip */}
            <div className="flex items-start gap-2 text-[10px] sm:text-xs bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 rounded-xl p-2.5 sm:p-3">
              <div className="p-0.5 sm:p-1 rounded-md bg-primary/10 shrink-0">
                <Info className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-primary" />
              </div>
              <span className="font-medium text-foreground/80 leading-relaxed">Drip-feed mimics organic growth and reduces detection risk for safer delivery.</span>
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
