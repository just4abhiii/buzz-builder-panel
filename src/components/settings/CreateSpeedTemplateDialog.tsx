import { useState, useEffect } from "react";
import { Zap, Rocket, TrendingUp, Shield, Clock, Timer, Sparkles, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
import { UserSpeedTemplate, CreateTemplateInput } from "@/hooks/useUserSpeedTemplates";
import { useServices } from "@/hooks/useServices";

const icons = [
  { value: "zap", label: "Zap", Icon: Zap },
  { value: "rocket", label: "Rocket", Icon: Rocket },
  { value: "trending", label: "Trending", Icon: TrendingUp },
  { value: "shield", label: "Shield", Icon: Shield },
  { value: "clock", label: "Clock", Icon: Clock },
  { value: "timer", label: "Timer", Icon: Timer },
  { value: "sparkles", label: "Sparkles", Icon: Sparkles },
];

const colors = [
  { value: "warning", label: "Yellow", class: "bg-warning" },
  { value: "success", label: "Green", class: "bg-success" },
  { value: "primary", label: "Blue", class: "bg-primary" },
  { value: "accent", label: "Cyan", class: "bg-accent" },
  { value: "destructive", label: "Red", class: "bg-destructive" },
];

interface CreateSpeedTemplateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateTemplateInput) => void;
  isLoading?: boolean;
  editingTemplate?: UserSpeedTemplate | null;
}

const CreateSpeedTemplateDialog = ({
  open,
  onOpenChange,
  onSubmit,
  isLoading,
  editingTemplate,
}: CreateSpeedTemplateDialogProps) => {
  const [name, setName] = useState("");
  const [quantityPerInterval, setQuantityPerInterval] = useState("100");
  const [intervalValue, setIntervalValue] = useState("30");
  const [intervalUnit, setIntervalUnit] = useState<"minutes" | "hours" | "days">("minutes");
  const [icon, setIcon] = useState("zap");
  const [color, setColor] = useState("primary");
  const [serviceId, setServiceId] = useState<string>("all");

  const { data: services = [], isLoading: servicesLoading } = useServices();

  // Filter drip-feed enabled services
  const dripFeedServices = services.filter(s => s.drip_feed_enabled && s.is_active);

  useEffect(() => {
    if (editingTemplate) {
      setName(editingTemplate.name);
      setQuantityPerInterval(editingTemplate.quantity_per_interval?.toString() || "100");
      setIntervalValue(editingTemplate.interval_value.toString());
      setIntervalUnit(editingTemplate.interval_unit);
      setIcon(editingTemplate.icon);
      setColor(editingTemplate.color);
      setServiceId(editingTemplate.service_id || "all");
    } else {
      setName("");
      setQuantityPerInterval("100");
      setIntervalValue("30");
      setIntervalUnit("minutes");
      setIcon("zap");
      setColor("primary");
      setServiceId("all");
    }
  }, [editingTemplate, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedQuantity = parseInt(quantityPerInterval);
    const parsedInterval = parseInt(intervalValue);

    if (!name.trim() || parsedQuantity < 1 || parsedInterval < 1) return;

    onSubmit({
      name: name.trim(),
      quantity_per_interval: parsedQuantity,
      interval_value: parsedInterval,
      interval_unit: intervalUnit,
      icon,
      color,
      service_id: serviceId === "all" ? null : serviceId,
    });
  };

  const selectedService = dripFeedServices.find(s => s.id === serviceId);

  const SelectedIcon = icons.find((i) => i.value === icon)?.Icon || Zap;
  const selectedColor = colors.find((c) => c.value === color)?.class || "bg-primary";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <SelectedIcon className="w-5 h-5 text-primary" />
            {editingTemplate ? "Edit Template" : "Create Speed Template"}
          </DialogTitle>
          <DialogDescription>
            {editingTemplate
              ? "Update your delivery speed template"
              : "Create a custom delivery speed for your orders"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Service Selection */}
          <div className="space-y-2">
            <Label htmlFor="service">Service (Optional)</Label>
            <Select value={serviceId} onValueChange={setServiceId}>
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Select a service..." />
              </SelectTrigger>
              <SelectContent className="max-h-[200px]">
                <SelectItem value="all">All Services (Global)</SelectItem>
                {servicesLoading ? (
                  <SelectItem value="loading" disabled>Loading...</SelectItem>
                ) : (
                  dripFeedServices.map((service) => (
                    <SelectItem key={service.id} value={service.id}>
                      <span className="truncate">{service.name}</span>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <p className="text-[10px] text-muted-foreground">
              {serviceId === "all" 
                ? "Template will appear for all drip-feed services" 
                : `Template only for: ${selectedService?.name || "Selected service"}`}
            </p>
          </div>

          {/* Template Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Template Name</Label>
            <Input
              id="name"
              placeholder="e.g., Ultra Fast Boost"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-11"
              maxLength={30}
            />
          </div>

          {/* Quantity per Interval & Interval */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity / Interval</Label>
              <Input
                id="quantity"
                type="number"
                min={1}
                max={10000}
                placeholder="100"
                value={quantityPerInterval}
                onChange={(e) => setQuantityPerInterval(e.target.value)}
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="interval">Interval</Label>
              <div className="flex gap-1.5">
                <Input
                  id="interval"
                  type="number"
                  min={1}
                  placeholder="30"
                  value={intervalValue}
                  onChange={(e) => setIntervalValue(e.target.value)}
                  className="h-11 flex-1"
                />
                <Select value={intervalUnit} onValueChange={(v: typeof intervalUnit) => setIntervalUnit(v)}>
                  <SelectTrigger className="w-20 h-11">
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
          <div className="space-y-2">
            <Label>Icon</Label>
            <div className="flex flex-wrap gap-2">
              {icons.map(({ value, Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setIcon(value)}
                  className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center transition-all touch-manipulation ${
                    icon === value
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${icon === value ? "text-primary" : "text-muted-foreground"}`} />
                </button>
              ))}
            </div>
          </div>

          {/* Color Selection */}
          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {colors.map(({ value, class: bgClass }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setColor(value)}
                  className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center transition-all touch-manipulation ${
                    color === value ? "border-foreground ring-2 ring-offset-2 ring-foreground" : "border-transparent"
                  }`}
                >
                  <div className={`w-6 h-6 rounded-md ${bgClass}`} />
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="rounded-xl bg-muted/50 p-3 border border-border">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Preview</Label>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg ${selectedColor}/20 flex items-center justify-center`}>
                <SelectedIcon className={`w-5 h-5 ${selectedColor.replace("bg-", "text-")}`} />
              </div>
              <div>
                <p className="font-bold text-sm">{name || "Template Name"}</p>
                <p className="text-xs text-muted-foreground">
                  {quantityPerInterval || 0} per {intervalValue || 0} {intervalUnit}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 h-11"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 h-11"
              disabled={isLoading || !name.trim() || parseInt(quantityPerInterval) < 1 || parseInt(intervalValue) < 1}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : editingTemplate ? (
                "Update Template"
              ) : (
                "Create Template"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateSpeedTemplateDialog;