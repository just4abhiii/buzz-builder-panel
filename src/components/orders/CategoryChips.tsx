import { cn } from "@/lib/utils";
import { Instagram, Youtube, Facebook, Send } from "lucide-react";

interface CategoryChipsProps {
  categories: string[];
  selectedCategory: string;
  onSelect: (category: string) => void;
}

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

const XIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const PLATFORMS = [
  { id: "instagram", name: "Instagram", icon: Instagram, color: "text-pink-500" },
  { id: "youtube", name: "YouTube", icon: Youtube, color: "text-red-500" },
  { id: "telegram", name: "Telegram", icon: Send, color: "text-blue-400" },
  { id: "facebook", name: "Facebook", icon: Facebook, color: "text-blue-600" },
  { id: "twitter", name: "X", icon: XIcon, color: "text-foreground" },
  { id: "tiktok", name: "TikTok", icon: TikTokIcon, color: "text-foreground" }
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
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => handlePlatformSelect("all")}
        className={cn(
          "px-4 py-2 rounded-lg text-sm font-medium border",
          isSelected("all")
            ? "bg-primary text-primary-foreground border-primary"
            : "bg-card text-foreground border-border hover:border-primary/50"
        )}
      >
        All
      </button>
      
      {availablePlatforms.map((platform) => {
        const Icon = platform.icon;
        const selected = isSelected(platform.id);
        
        return (
          <button
            key={platform.id}
            type="button"
            onClick={() => handlePlatformSelect(platform.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border",
              selected
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-foreground border-border hover:border-primary/50"
            )}
          >
            <Icon className={cn("w-4 h-4", selected ? "text-primary-foreground" : platform.color)} />
            <span className="hidden sm:inline">{platform.name}</span>
          </button>
        );
      })}
    </div>
  );
};

export default CategoryChips;
