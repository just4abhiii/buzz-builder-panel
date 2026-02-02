import { cn } from "@/lib/utils";
import { 
  Instagram, 
  Youtube, 
  Facebook, 
  MessageCircle,
  Globe,
  CheckCircle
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
  return <Globe className="w-4 h-4" />;
};

const getCategoryColor = (category: string) => {
  const lower = category.toLowerCase();
  if (lower.includes("instagram")) return "bg-gradient-to-r from-pink-500 to-purple-500";
  if (lower.includes("youtube")) return "bg-red-500";
  if (lower.includes("facebook")) return "bg-blue-600";
  if (lower.includes("telegram")) return "bg-sky-500";
  return "bg-primary";
};

const CategoryChips = ({ categories, selectedCategory, onSelect }: CategoryChipsProps) => {
  return (
    <div 
      className="rounded-full p-1.5 overflow-x-auto"
      style={{
        background: "linear-gradient(135deg, #0f2744 0%, #1a3a5c 100%)"
      }}
    >
      <div className="flex gap-1 min-w-max">
        {/* All Chip */}
        <button
          type="button"
          onClick={() => onSelect("all")}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap",
            selectedCategory === "all"
              ? "bg-blue-500 text-white"
              : "text-white/70 hover:text-white hover:bg-white/10"
          )}
        >
          {selectedCategory === "all" && <CheckCircle className="w-4 h-4" />}
          All
        </button>
        
        {categories.slice(0, 6).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onSelect(cat)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap",
              selectedCategory === cat
                ? "bg-blue-500 text-white"
                : "text-white/70 hover:text-white hover:bg-white/10"
            )}
          >
            <span className={cn(
              "w-6 h-6 rounded-full flex items-center justify-center text-white",
              getCategoryColor(cat)
            )}>
              {getCategoryIcon(cat)}
            </span>
            {cat.length > 18 ? cat.slice(0, 16) + "..." : cat}
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryChips;
