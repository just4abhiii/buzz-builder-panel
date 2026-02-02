import { cn } from "@/lib/utils";
import { 
  Instagram, 
  Youtube, 
  Facebook, 
  MessageCircle,
  Globe,
  Sparkles
} from "lucide-react";

interface CategoryChipsProps {
  categories: string[];
  selectedCategory: string;
  onSelect: (category: string) => void;
}

const getCategoryIcon = (category: string) => {
  const lower = category.toLowerCase();
  if (lower.includes("instagram")) return <Instagram className="w-4 h-4" />;
  if (lower.includes("youtube")) return <Youtube className="w-4 h-4" />;
  if (lower.includes("facebook")) return <Facebook className="w-4 h-4" />;
  if (lower.includes("telegram")) return <MessageCircle className="w-4 h-4" />;
  if (lower.includes("twitter") || lower.includes("x ")) return <Globe className="w-4 h-4" />;
  return <Sparkles className="w-4 h-4" />;
};

const CategoryChips = ({ categories, selectedCategory, onSelect }: CategoryChipsProps) => {
  return (
    <div className="flex flex-wrap gap-2">
      <ChipButton
        isSelected={selectedCategory === "all"}
        onClick={() => onSelect("all")}
        icon={<Sparkles className="w-4 h-4" />}
        label="All"
      />
      {categories.slice(0, 6).map((cat) => (
        <ChipButton
          key={cat}
          isSelected={selectedCategory === cat}
          onClick={() => onSelect(cat)}
          icon={getCategoryIcon(cat)}
          label={cat.length > 20 ? cat.slice(0, 18) + "..." : cat}
        />
      ))}
    </div>
  );
};

const ChipButton = ({
  isSelected,
  onClick,
  icon,
  label,
}: {
  isSelected: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={cn(
      "inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
      "border focus:outline-none focus:ring-2 focus:ring-primary/20",
      isSelected
        ? "bg-primary text-primary-foreground border-primary shadow-sm"
        : "bg-card text-foreground border-border hover:border-primary/50 hover:bg-muted/50"
    )}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export default CategoryChips;
