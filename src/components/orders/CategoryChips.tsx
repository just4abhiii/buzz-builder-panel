import { cn } from "@/lib/utils";
import { 
  Instagram, 
  Youtube, 
  Facebook, 
  Globe,
  CheckCircle,
  Send
} from "lucide-react";

interface CategoryChipsProps {
  categories: string[];
  selectedCategory: string;
  onSelect: (category: string) => void;
}

// Custom TikTok icon
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

// Custom X (Twitter) icon
const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const getCategoryIcon = (category: string) => {
  const lower = category.toLowerCase();
  if (lower.includes("instagram")) return <Instagram className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  if (lower.includes("youtube")) return <Youtube className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  if (lower.includes("facebook")) return <Facebook className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  if (lower.includes("telegram")) return <Send className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  if (lower.includes("tiktok")) return <TikTokIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  if (lower.includes("twitter") || lower.includes("x service") || lower.includes("x ")) return <XIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
  return <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" />;
};

const getCategoryColor = (category: string) => {
  const lower = category.toLowerCase();
  if (lower.includes("instagram")) return "bg-gradient-to-br from-[#f09433] via-[#e6683c] to-[#bc1888]";
  if (lower.includes("youtube")) return "bg-[#FF0000]";
  if (lower.includes("facebook")) return "bg-[#1877F2]";
  if (lower.includes("telegram")) return "bg-[#0088cc]";
  if (lower.includes("tiktok")) return "bg-black";
  if (lower.includes("twitter") || lower.includes("x service") || lower.includes("x ")) return "bg-black";
  return "bg-primary";
};

const CategoryChips = ({ categories, selectedCategory, onSelect }: CategoryChipsProps) => {
  return (
    <div className="relative -mx-3 sm:mx-0">
      {/* Gradient fade on edges for mobile */}
      <div className="absolute left-0 top-0 bottom-0 w-4 z-10 pointer-events-none sm:hidden" 
           style={{ background: "linear-gradient(to right, hsl(var(--background)), transparent)" }} />
      <div className="absolute right-0 top-0 bottom-0 w-4 z-10 pointer-events-none sm:hidden" 
           style={{ background: "linear-gradient(to left, hsl(var(--background)), transparent)" }} />
      
      <div 
        className="rounded-full p-1.5 overflow-x-auto scrollbar-hide mx-3 sm:mx-0"
        style={{
          background: "linear-gradient(135deg, #1e3a5c 0%, #0f2744 100%)"
        }}
      >
        <div className="flex gap-1.5 min-w-max">
          {/* All Chip */}
          <button
            type="button"
            onClick={() => onSelect("all")}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap",
              selectedCategory === "all"
                ? "bg-[#3B82F6] text-white shadow-lg"
                : "text-white/80 hover:text-white hover:bg-white/10"
            )}
          >
            {selectedCategory === "all" && <CheckCircle className="w-4 h-4" />}
            All
          </button>
          
          {categories.slice(0, 10).map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelect(cat)}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap",
                  isSelected
                    ? cn(getCategoryColor(cat), "text-white shadow-lg")
                    : "text-white/80 hover:text-white hover:bg-white/10"
                )}
              >
                <span className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center shrink-0",
                  isSelected ? "bg-white/20" : getCategoryColor(cat),
                  "text-white"
                )}>
                  {getCategoryIcon(cat)}
                </span>
                <span className="truncate max-w-[100px]">
                  {cat.length > 15 ? cat.slice(0, 12) + "..." : cat}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryChips;