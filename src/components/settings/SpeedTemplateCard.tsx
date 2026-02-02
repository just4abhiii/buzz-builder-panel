import { Zap, Rocket, TrendingUp, Shield, Clock, Timer, Sparkles, Trash2, Edit2, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserSpeedTemplate } from "@/hooks/useUserSpeedTemplates";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  zap: Zap,
  rocket: Rocket,
  trending: TrendingUp,
  shield: Shield,
  clock: Clock,
  timer: Timer,
  sparkles: Sparkles,
};

const colorMap: Record<string, { bg: string; border: string; text: string; iconBg: string }> = {
  warning: {
    bg: "bg-warning/10",
    border: "border-warning/30",
    text: "text-warning",
    iconBg: "bg-warning/20",
  },
  success: {
    bg: "bg-success/10",
    border: "border-success/30",
    text: "text-success",
    iconBg: "bg-success/20",
  },
  primary: {
    bg: "bg-primary/10",
    border: "border-primary/30",
    text: "text-primary",
    iconBg: "bg-primary/20",
  },
  accent: {
    bg: "bg-accent/10",
    border: "border-accent/30",
    text: "text-accent",
    iconBg: "bg-accent/20",
  },
  destructive: {
    bg: "bg-destructive/10",
    border: "border-destructive/30",
    text: "text-destructive",
    iconBg: "bg-destructive/20",
  },
};

interface SpeedTemplateCardProps {
  template: UserSpeedTemplate;
  onEdit: (template: UserSpeedTemplate) => void;
  onDelete: (id: string) => void;
}

const SpeedTemplateCard = ({ template, onEdit, onDelete }: SpeedTemplateCardProps) => {
  const IconComponent = iconMap[template.icon] || Zap;
  const colors = colorMap[template.color] || colorMap.primary;

  return (
    <div
      className={`relative flex flex-col p-3 sm:p-4 rounded-xl border-2 transition-all ${colors.bg} ${colors.border}`}
    >
      {/* Icon & Name */}
      <div className="flex items-start gap-3 mb-2">
        <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg ${colors.iconBg} flex items-center justify-center shrink-0`}>
          <IconComponent className={`w-4 h-4 sm:w-5 sm:h-5 ${colors.text}`} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className={`font-bold text-sm sm:text-base ${colors.text} truncate`}>{template.name}</h4>
          <p className="text-[10px] sm:text-xs text-muted-foreground">
            {template.quantity_per_interval || 100} per {template.interval_value} {template.interval_unit.slice(0, 3)}
          </p>
          {template.services ? (
            <Badge variant="outline" className="mt-1 text-[9px] px-1.5 py-0 gap-1 bg-muted/50">
              <Target className="w-2.5 h-2.5" />
              {template.services.name.length > 25 
                ? template.services.name.slice(0, 25) + "..." 
                : template.services.name}
            </Badge>
          ) : (
            <Badge variant="secondary" className="mt-1 text-[9px] px-1.5 py-0">
              All Services
            </Badge>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 text-[10px] sm:text-xs mb-3">
        <div className="bg-background/60 rounded-lg px-2 py-1.5 border border-border/50">
          <span className="text-muted-foreground">Quantity:</span>
          <span className={`ml-1 font-bold ${colors.text}`}>{template.quantity_per_interval || 100}</span>
        </div>
        <div className="bg-background/60 rounded-lg px-2 py-1.5 border border-border/50">
          <span className="text-muted-foreground">Every:</span>
          <span className={`ml-1 font-bold ${colors.text}`}>
            {template.interval_value} {template.interval_unit.slice(0, 3)}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 mt-auto">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(template)}
          className="flex-1 h-9 text-xs font-medium touch-manipulation"
        >
          <Edit2 className="w-3.5 h-3.5 mr-1.5" />
          Edit
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onDelete(template.id)}
          className="h-9 px-2.5 text-destructive hover:bg-destructive hover:text-destructive-foreground touch-manipulation"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
};

export default SpeedTemplateCard;