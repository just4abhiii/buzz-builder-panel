import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Globe } from "lucide-react";
import { useMemo } from "react";

// Custom platform SVG icons for proper branding
const InstagramIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"/>
  </svg>
);

const YouTubeIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
);

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
  </svg>
);

const TwitterXIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const TelegramIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
  </svg>
);

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
);

const TwitchIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z"/>
  </svg>
);

const SpotifyIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
  </svg>
);

const LinkedInIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
  </svg>
);

interface CategoryConfig {
  id: string;
  name: string;
  icon: React.ReactNode;
  keywords: string[]; // Keywords to match in service category
  color: string;
}

// Platform configurations with brand colors and matching keywords
const platformConfigs: CategoryConfig[] = [
  { 
    id: "all", 
    name: "All", 
    icon: <Globe className="w-4 h-4" />, 
    keywords: [],
    color: "from-primary to-accent"
  },
  { 
    id: "instagram", 
    name: "Instagram", 
    icon: <InstagramIcon className="w-4 h-4" />, 
    keywords: ["instagram", "ig", "insta"],
    color: "from-pink-500 via-purple-500 to-orange-400"
  },
  { 
    id: "youtube", 
    name: "YouTube", 
    icon: <YouTubeIcon className="w-4 h-4" />, 
    keywords: ["youtube", "yt"],
    color: "from-red-600 to-red-500"
  },
  { 
    id: "tiktok", 
    name: "TikTok", 
    icon: <TikTokIcon className="w-4 h-4" />, 
    keywords: ["tiktok", "tik tok", "tt"],
    color: "from-cyan-400 via-black to-pink-500"
  },
  { 
    id: "twitter", 
    name: "Twitter/X", 
    icon: <TwitterXIcon className="w-4 h-4" />, 
    keywords: ["twitter", "x.com", "tweet"],
    color: "from-slate-900 to-slate-800"
  },
  { 
    id: "telegram", 
    name: "Telegram", 
    icon: <TelegramIcon className="w-4 h-4" />, 
    keywords: ["telegram", "tg"],
    color: "from-blue-500 to-blue-400"
  },
  { 
    id: "facebook", 
    name: "Facebook", 
    icon: <FacebookIcon className="w-4 h-4" />, 
    keywords: ["facebook", "fb"],
    color: "from-blue-600 to-blue-500"
  },
  { 
    id: "twitch", 
    name: "Twitch", 
    icon: <TwitchIcon className="w-4 h-4" />, 
    keywords: ["twitch"],
    color: "from-purple-600 to-purple-500"
  },
  { 
    id: "spotify", 
    name: "Spotify", 
    icon: <SpotifyIcon className="w-4 h-4" />, 
    keywords: ["spotify"],
    color: "from-green-600 to-green-500"
  },
  { 
    id: "linkedin", 
    name: "LinkedIn", 
    icon: <LinkedInIcon className="w-4 h-4" />, 
    keywords: ["linkedin"],
    color: "from-blue-700 to-blue-600"
  },
];

interface CategoryTabsProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  serviceCounts?: Record<string, number>;
}

const CategoryTabs = ({ activeCategory, onCategoryChange, serviceCounts }: CategoryTabsProps) => {
  // Filter to only show platforms that have services
  const visibleCategories = useMemo(() => {
    if (!serviceCounts) return platformConfigs;
    
    return platformConfigs.filter(config => {
      if (config.id === "all") return true;
      const count = serviceCounts[config.id] || 0;
      return count > 0;
    });
  }, [serviceCounts]);

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 -mx-3 px-3 sm:mx-0 sm:px-0 sm:flex-wrap sm:overflow-visible scrollbar-hide">
      {visibleCategories.map((category) => {
        const isActive = activeCategory === category.id;
        const count = serviceCounts?.[category.id] || 0;
        
        return (
          <button
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className={cn(
              "relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300 shrink-0 touch-manipulation",
              isActive
                ? "text-white border-transparent shadow-lg"
                : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground active:scale-[0.97] border-2 border-border/40 bg-card/80 backdrop-blur-sm"
            )}
          >
            {isActive && (
              <motion.div
                layoutId="activeCategory"
                className={cn(
                  "absolute inset-0 bg-gradient-to-r rounded-xl shadow-lg",
                  category.color
                )}
                style={{
                  boxShadow: `0 8px 24px hsl(var(--primary) / 0.3)`,
                }}
                transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5 sm:gap-2">
              {!isActive && (
                <span className={cn(
                  "w-7 h-7 rounded-lg flex items-center justify-center bg-gradient-to-r shadow-md",
                  category.color
                )}>
                  <span className="text-white">{category.icon}</span>
                </span>
              )}
              {isActive && (
                <span className="w-5 h-5 flex items-center justify-center">
                  {category.icon}
                </span>
              )}
              <span>{category.name}</span>
              {serviceCounts && category.id !== "all" && count > 0 && (
                <span className={cn(
                  "text-[10px] px-2 py-0.5 rounded-full font-bold",
                  isActive ? "bg-white/25" : "bg-muted/80"
                )}>
                  {count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
};

// Helper function to match service category to platform
export const matchServiceToPlatform = (serviceCategory: string): string => {
  const categoryLower = serviceCategory.toLowerCase();
  
  for (const platform of platformConfigs) {
    if (platform.id === "all") continue;
    
    for (const keyword of platform.keywords) {
      if (categoryLower.includes(keyword)) {
        return platform.id;
      }
    }
  }
  
  return "other";
};

export { platformConfigs };
export default CategoryTabs;
