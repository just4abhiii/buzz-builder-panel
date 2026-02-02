import { cn } from "@/lib/utils";
import { 
  Instagram, 
  Youtube, 
  Facebook, 
  MessageCircle,
  Globe,
  Sparkles,
  Music2,
  Twitter
} from "lucide-react";

interface CategoryChipsProps {
  categories: string[];
  selectedCategory: string;
  onSelect: (category: string) => void;
}

const getCategoryConfig = (category: string) => {
  const lower = category.toLowerCase();
  if (lower.includes("instagram")) return { 
    icon: <Instagram className="w-4 h-4" />, 
    gradient: "from-pink-500 via-purple-500 to-orange-400",
    bg: "bg-gradient-to-r from-pink-500/10 to-purple-500/10 border-pink-500/30"
  };
  if (lower.includes("youtube")) return { 
    icon: <Youtube className="w-4 h-4" />, 
    gradient: "from-red-500 to-red-600",
    bg: "bg-red-500/10 border-red-500/30"
  };
  if (lower.includes("facebook")) return { 
    icon: <Facebook className="w-4 h-4" />, 
    gradient: "from-blue-600 to-blue-700",
    bg: "bg-blue-600/10 border-blue-600/30"
  };
  if (lower.includes("telegram")) return { 
    icon: <MessageCircle className="w-4 h-4" />, 
    gradient: "from-sky-400 to-blue-500",
    bg: "bg-sky-500/10 border-sky-500/30"
  };
  if (lower.includes("twitter") || lower.includes("x ")) return { 
    icon: <Twitter className="w-4 h-4" />, 
    gradient: "from-gray-800 to-gray-900",
    bg: "bg-gray-800/10 border-gray-800/30"
  };
  if (lower.includes("tiktok")) return { 
    icon: <Music2 className="w-4 h-4" />, 
    gradient: "from-pink-500 via-gray-900 to-cyan-400",
    bg: "bg-gradient-to-r from-pink-500/10 to-cyan-400/10 border-pink-500/30"
  };
  if (lower.includes("spotify")) return { 
    icon: <Music2 className="w-4 h-4" />, 
    gradient: "from-green-500 to-green-600",
    bg: "bg-green-500/10 border-green-500/30"
  };
  return { 
    icon: <Globe className="w-4 h-4" />, 
    gradient: "from-primary to-primary/80",
    bg: "bg-primary/10 border-primary/30"
  };
};

const CategoryChips = ({ categories, selectedCategory, onSelect }: CategoryChipsProps) => {
  return (
    <div className="overflow-x-auto pb-2 -mx-3 px-3 sm:mx-0 sm:px-0">
      <div className="flex gap-2 min-w-max sm:flex-wrap sm:min-w-0">
        {/* All Chip */}
        <ChipButton
          isSelected={selectedCategory === "all"}
          onClick={() => onSelect("all")}
          icon={<Sparkles className="w-4 h-4" />}
          label="All"
          gradient="from-violet-500 via-purple-500 to-fuchsia-500"
          bgClass="bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border-violet-500/30"
        />
        
        {categories.slice(0, 8).map((cat) => {
          const config = getCategoryConfig(cat);
          return (
            <ChipButton
              key={cat}
              isSelected={selectedCategory === cat}
              onClick={() => onSelect(cat)}
              icon={config.icon}
              label={cat.length > 18 ? cat.slice(0, 16) + "..." : cat}
              gradient={config.gradient}
              bgClass={config.bg}
            />
          );
        })}
      </div>
    </div>
  );
};

const ChipButton = ({
  isSelected,
  onClick,
  icon,
  label,
  gradient,
  bgClass,
}: {
  isSelected: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  gradient: string;
  bgClass: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-300",
      "border focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary/50",
      "whitespace-nowrap shrink-0",
      isSelected
        ? `bg-gradient-to-r ${gradient} text-white border-transparent shadow-lg`
        : `${bgClass} text-foreground hover:shadow-md hover:scale-[1.02]`
    )}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export default CategoryChips;
