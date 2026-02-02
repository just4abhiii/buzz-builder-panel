import { useState, useEffect } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogFooter 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Zap, Rocket, TrendingUp, Shield, Clock, Timer, Sparkles, Save, Trash2, Loader2 } from "lucide-react";
import { UserSpeedTemplate, useUpdateUserSpeedTemplate, useDeleteUserSpeedTemplate } from "@/hooks/useUserSpeedTemplates";
import { cn } from "@/lib/utils";

interface EditSpeedTemplateDialogProps {
  template: UserSpeedTemplate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const iconOptions = [
  { value: "zap", label: "Zap", icon: Zap },
  { value: "rocket", label: "Rocket", icon: Rocket },
  { value: "trending", label: "Trending", icon: TrendingUp },
  { value: "shield", label: "Shield", icon: Shield },
  { value: "clock", label: "Clock", icon: Clock },
  { value: "timer", label: "Timer", icon: Timer },
  { value: "sparkles", label: "Sparkles", icon: Sparkles },
];

const colorOptions = [
  { value: "primary", label: "Blue", class: "bg-primary" },
  { value: "success", label: "Green", class: "bg-success" },
  { value: "warning", label: "Orange", class: "bg-warning" },
  { value: "accent", label: "Cyan", class: "bg-accent" },
  { value: "destructive", label: "Red", class: "bg-destructive" },
];

const EditSpeedTemplateDialog = ({ template, open, onOpenChange }: EditSpeedTemplateDialogProps) => {
  const [name, setName] = useState("");
  const [quantityPerInterval, setQuantityPerInterval] = useState("100");
  const [intervalValue, setIntervalValue] = useState("30");
  const [intervalUnit, setIntervalUnit] = useState<"minutes" | "hours" | "days">("minutes");
  const [icon, setIcon] = useState("zap");
  const [color, setColor] = useState("primary");

  const updateMutation = useUpdateUserSpeedTemplate();
  const deleteMutation = useDeleteUserSpeedTemplate();

  // Populate form when template changes
  useEffect(() => {
    if (template) {
      setName(template.name);
      setQuantityPerInterval(template.quantity_per_interval?.toString() || "100");
      setIntervalValue(template.interval_value.toString());
      setIntervalUnit(template.interval_unit);
      setIcon(template.icon || "zap");
      setColor(template.color || "primary");
    }
  }, [template]);

  const handleSave = () => {
    if (!template || !name.trim()) return;

    updateMutation.mutate({
      id: template.id,
      name: name.trim(),
      quantity_per_interval: parseInt(quantityPerInterval) || 100,
      interval_value: parseInt(intervalValue) || 30,
      interval_unit: intervalUnit,
      icon,
      color,
    }, {
      onSuccess: () => onOpenChange(false)
    });
  };

  const handleDelete = () => {
    if (!template) return;
    
    if (confirm("Delete this template?")) {
      deleteMutation.mutate(template.id, {
        onSuccess: () => onOpenChange(false)
      });
    }
  };

  const isLoading = updateMutation.isPending || deleteMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">Edit Template</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Template Name */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Template Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., My Fast Preset"
              className="h-10"
            />
          </div>

          {/* Quantity & Interval */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Quantity / Interval</Label>
              <Input
                type="number"
                value={quantityPerInterval}
                onChange={(e) => setQuantityPerInterval(e.target.value)}
                min={1}
                max={10000}
                className="h-10"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Interval</Label>
              <div className="flex gap-1.5">
                <Input
                  type="number"
                  value={intervalValue}
                  onChange={(e) => setIntervalValue(e.target.value)}
                  min={1}
                  className="h-10 flex-1"
                />
                <Select value={intervalUnit} onValueChange={(v) => setIntervalUnit(v as typeof intervalUnit)}>
                  <SelectTrigger className="w-20 h-10 text-xs">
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

          {/* Icon Selection */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Icon</Label>
            <div className="flex gap-1.5 flex-wrap">
              {iconOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setIcon(opt.value)}
                  className={cn(
                    "w-9 h-9 rounded-lg flex items-center justify-center transition-all border-2",
                    icon === opt.value
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-muted/30 text-muted-foreground hover:border-primary/50"
                  )}
                >
                  <opt.icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Color Selection */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold">Color</Label>
            <div className="flex gap-1.5">
              {colorOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setColor(opt.value)}
                  className={cn(
                    "w-9 h-9 rounded-lg flex items-center justify-center transition-all border-2",
                    color === opt.value
                      ? "border-foreground ring-2 ring-offset-2 ring-primary"
                      : "border-transparent"
                  )}
                >
                  <div className={cn("w-6 h-6 rounded-md", opt.class)} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2 sm:gap-2">
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            disabled={isLoading}
            className="gap-1.5"
          >
            {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
            Delete
          </Button>
          <div className="flex-1" />
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={isLoading || !name.trim()}
            className="gap-1.5"
          >
            {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditSpeedTemplateDialog;