import * as React from "react";
import { cn } from "@/lib/utils";
import { DripPreset } from "@/hooks/useDripPresets";
import { 
  Shield, 
  TrendingUp, 
  Zap, 
  Rocket, 
  Timer, 
  Heart, 
  ThumbsUp, 
  Users, 
  MessageCircle, 
  MessageSquare,
  Sparkles
} from "lucide-react";

interface PresetCardProps {
  preset: DripPreset;
  isSelected: boolean;
  onClick: () => void;
  pricePerUnit?: number;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  shield: Shield,
  "trending-up": TrendingUp,
  zap: Zap,
  rocket: Rocket,
  timer: Timer,
  heart: Heart,
  "thumbs-up": ThumbsUp,
  users: Users,
  "message-circle": MessageCircle,
  "message-square": MessageSquare,
  sparkles: Sparkles,
};

const colorMap: Record<string, { bg: string; border: string; text: string; selectedBg: string }> = {
  blue: {
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    text: "text-blue-500",
    selectedBg: "bg-blue-500",
  },
  green: {
    bg: "bg-green-500/10",
    border: "border-green-500/30",
    text: "text-green-500",
    selectedBg: "bg-green-500",
  },
  orange: {
    bg: "bg-orange-500/10",
    border: "border-orange-500/30",
    text: "text-orange-500",
    selectedBg: "bg-orange-500",
  },
  red: {
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    text: "text-red-500",
    selectedBg: "bg-red-500",
  },
  purple: {
    bg: "bg-purple-500/10",
    border: "border-purple-500/30",
    text: "text-purple-500",
    selectedBg: "bg-purple-500",
  },
  pink: {
    bg: "bg-pink-500/10",
    border: "border-pink-500/30",
    text: "text-pink-500",
    selectedBg: "bg-pink-500",
  },
};

export const PresetCard = React.forwardRef<
  HTMLButtonElement,
  PresetCardProps
>(({ preset, isSelected, onClick, pricePerUnit = 0 }, ref) => {
  const Icon = iconMap[preset.icon] || Zap;
  const colors = colorMap[preset.color] || colorMap.blue;
  
  // Calculate price for this preset's quantity
  const presetPrice = (preset.quantity * pricePerUnit).toFixed(4);

  return (
    <button
      ref={ref}
      onClick={onClick}
      className={cn(
        "relative flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl border-2 transition-all duration-200 touch-manipulation",
        "hover:scale-105 active:scale-95 hover:shadow-lg min-w-[100px] sm:min-w-[120px]",
        isSelected
          ? `${colors.selectedBg} border-transparent text-white shadow-lg`
          : `${colors.bg} ${colors.border} ${colors.text}`
      )}
    >
      <Icon className={cn("h-5 w-5 sm:h-6 sm:w-6 mb-1.5 sm:mb-2", isSelected ? "text-white" : colors.text)} />
      
      <div className={cn("text-xl sm:text-2xl font-bold", isSelected ? "text-white" : "text-foreground")}>
        {preset.quantity}
      </div>
      
      <div className={cn("text-[10px] sm:text-xs opacity-80", isSelected ? "text-white/80" : "text-muted-foreground")}>
        /{preset.interval_value} {preset.interval_unit === "minutes" ? "min" : preset.interval_unit}
      </div>
      
      <div className={cn("text-[10px] sm:text-xs font-medium mt-0.5 sm:mt-1", isSelected ? "text-white/90" : colors.text)}>
        {preset.name}
      </div>

      {pricePerUnit > 0 && (
        <div className={cn(
          "text-[9px] sm:text-[10px] mt-1 px-1.5 sm:px-2 py-0.5 rounded-full",
          isSelected ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
        )}>
          ₹{presetPrice}
        </div>
      )}

      {isSelected && (
        <div className="absolute -top-1 -right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 bg-white rounded-full flex items-center justify-center">
          <div className={cn("w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full", colors.selectedBg)} />
        </div>
      )}
    </button>
  );
});

PresetCard.displayName = "PresetCard";
