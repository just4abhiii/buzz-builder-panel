import { cn } from "@/lib/utils";
import { 
  Instagram, 
  Youtube, 
  Facebook, 
  MessageCircle,
  Globe,
  CheckCircle,
  Music2,
  Twitter,
  Linkedin,
  Twitch,
  Send
} from "lucide-react";

interface CategoryChipsProps {
  categories: string[];
  selectedCategory: string;
  onSelect: (category: string) => void;
}

const getCategoryIcon = (category: string) => {
  const lower = category.toLowerCase();
  if (lower.includes("instagram")) return <Instagram className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  if (lower.includes("youtube")) return <Youtube className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  if (lower.includes("facebook")) return <Facebook className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  if (lower.includes("telegram")) return <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  if (lower.includes("tiktok")) return <Music2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  if (lower.includes("twitter") || lower.includes("x ")) return <Twitter className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  if (lower.includes("linkedin")) return <Linkedin className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  if (lower.includes("twitch")) return <Twitch className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  if (lower.includes("discord")) return <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  if (lower.includes("spotify")) return <Music2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  return <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
};

const getCategoryColor = (category: string) => {
  const lower = category.toLowerCase();
  if (lower.includes("instagram")) return "bg-gradient-to-br from-[#f09433] via-[#e6683c] to-[#bc1888]";
  if (lower.includes("youtube")) return "bg-[#FF0000]";
  if (lower.includes("facebook")) return "bg-[#1877F2]";
  if (lower.includes("telegram")) return "bg-[#0088cc]";
  if (lower.includes("tiktok")) return "bg-gradient-to-br from-[#00f2ea] to-[#ff0050]";
  if (lower.includes("twitter") || lower.includes("x ")) return "bg-black";
  if (lower.includes("linkedin")) return "bg-[#0A66C2]";
  if (lower.includes("twitch")) return "bg-[#9146FF]";
  if (lower.includes("discord")) return "bg-[#5865F2]";
  if (lower.includes("spotify")) return "bg-[#1DB954]";
  return "bg-primary";
};

const CategoryChips = ({ categories, selectedCategory, onSelect }: CategoryChipsProps) => {
  return (
    <div className="relative -mx-3 sm:mx-0">
      {/* Gradient fade on edges for mobile */}
      <div className="absolute left-0 top-0 bottom-0 w-4 z-10 pointer-events-none sm:hidden" 
           style={{ background: "linear-gradient(to right, #0f2744, transparent)" }} />
      <div className="absolute right-0 top-0 bottom-0 w-4 z-10 pointer-events-none sm:hidden" 
           style={{ background: "linear-gradient(to left, #0f2744, transparent)" }} />
      
      <div 
        className="rounded-xl sm:rounded-full p-1 sm:p-1.5 overflow-x-auto scrollbar-hide mx-3 sm:mx-0"
        style={{
          background: "linear-gradient(135deg, #0f2744 0%, #1a3a5c 100%)"
        }}
      >
        <div className="flex gap-1 min-w-max px-1 sm:px-0">
          {/* All Chip */}
          <button
            type="button"
            onClick={() => onSelect("all")}
            className={cn(
              "flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap touch-manipulation",
              selectedCategory === "all"
                ? "bg-blue-500 text-white"
                : "text-white/70 hover:text-white hover:bg-white/10"
            )}
          >
            {selectedCategory === "all" && <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />}
            All
          </button>
          
          {categories.slice(0, 8).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onSelect(cat)}
              className={cn(
                "flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap touch-manipulation",
                selectedCategory === cat
                  ? "bg-blue-500 text-white"
                  : "text-white/70 hover:text-white hover:bg-white/10"
              )}
            >
              <span className={cn(
                "w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-white shrink-0",
                getCategoryColor(cat)
              )}>
                {getCategoryIcon(cat)}
              </span>
              <span className="truncate max-w-[80px] sm:max-w-none">
                {cat.length > 15 ? cat.slice(0, 12) + "..." : cat}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryChips;