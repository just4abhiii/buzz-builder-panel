import { cn } from "@/lib/utils";
import { 
  Instagram, 
  Youtube, 
  Facebook, 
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

// Platform configuration
const PLATFORMS = [
  {
    id: "instagram",
    name: "Instagram",
    icon: Instagram,
    bgColor: "bg-gradient-to-br from-[#f09433] via-[#e6683c] to-[#bc1888]",
    iconBg: "bg-gradient-to-br from-[#f09433] via-[#e6683c] to-[#bc1888]"
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: Youtube,
    bgColor: "bg-[#FF0000]",
    iconBg: "bg-[#FF0000]"
  },
  {
    id: "telegram",
    name: "Telegram",
    icon: Send,
    bgColor: "bg-[#0088cc]",
    iconBg: "bg-[#0088cc]"
  },
  {
    id: "facebook",
    name: "Facebook",
    icon: Facebook,
    bgColor: "bg-[#1877F2]",
    iconBg: "bg-[#1877F2]"
  },
  {
    id: "twitter",
    name: "X",
    icon: XIcon,
    bgColor: "bg-black",
    iconBg: "bg-black"
  },
  {
    id: "tiktok",
    name: "TikTok",
    icon: TikTokIcon,
    bgColor: "bg-black",
    iconBg: "bg-gradient-to-br from-[#00f2ea] to-[#ff0050]"
  }
];

const CategoryChips = ({ categories, selectedCategory, onSelect }: CategoryChipsProps) => {
  const availablePlatforms = PLATFORMS.filter(platform => 
    categories.some(cat => cat.toLowerCase().includes(platform.id))
  );

  const handlePlatformSelect = (platformId: string) => {
    if (platformId === "all") {
      onSelect("all");
      return;
    }
    
    const matchingCategory = categories.find(cat => 
      cat.toLowerCase().includes(platformId)
    );
    
    if (matchingCategory) {
      onSelect(matchingCategory);
    }
  };

  const isSelected = (platformId: string) => {
    if (platformId === "all") return selectedCategory === "all";
    return selectedCategory.toLowerCase().includes(platformId);
  };

  return (
    <div className="relative -mx-3 sm:mx-0">
      {/* Fade edges for scroll indication on mobile */}
      <div className="absolute left-0 top-0 bottom-0 w-4 z-10 pointer-events-none sm:hidden" 
           style={{ background: "linear-gradient(to right, hsl(var(--background)), transparent)" }} />
      <div className="absolute right-0 top-0 bottom-0 w-4 z-10 pointer-events-none sm:hidden" 
           style={{ background: "linear-gradient(to left, hsl(var(--background)), transparent)" }} />
      
      {/* Chip Container */}
      <div 
        className="rounded-2xl p-1.5 overflow-x-auto scrollbar-hide mx-3 sm:mx-0"
        style={{
          background: "linear-gradient(135deg, hsl(225, 55%, 12%) 0%, hsl(230, 60%, 8%) 100%)"
        }}
      >
        <div className="flex gap-1.5 min-w-max">
          {/* All Chip */}
          <button
            type="button"
            onClick={() => handlePlatformSelect("all")}
            className={cn(
              "flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap min-w-[52px]",
              isSelected("all")
                ? "bg-gradient-to-r from-primary to-accent text-white shadow-md"
                : "text-white/60 hover:text-white hover:bg-white/10"
            )}
          >
            All
          </button>
          
          {/* Platform Chips */}
          {availablePlatforms.map((platform) => {
            const Icon = platform.icon;
            const selected = isSelected(platform.id);
            
            return (
              <button
                key={platform.id}
                type="button"
                onClick={() => handlePlatformSelect(platform.id)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap",
                  selected
                    ? cn(platform.bgColor, "text-white shadow-md")
                    : "text-white/60 hover:text-white hover:bg-white/10"
                )}
              >
                <span className={cn(
                  "w-7 h-7 rounded-lg flex items-center justify-center shrink-0",
                  selected ? "bg-white/25" : platform.iconBg,
                  "text-white"
                )}>
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span>{platform.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryChips;