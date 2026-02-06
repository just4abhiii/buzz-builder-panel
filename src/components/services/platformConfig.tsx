import { Globe } from "lucide-react";
import type { ReactNode } from "react";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  SpotifyIcon,
  TelegramIcon,
  TikTokIcon,
  TwitchIcon,
  TwitterXIcon,
  YouTubeIcon,
} from "./platformIcons";

export interface PlatformConfig {
  id: string;
  name: string;
  icon: ReactNode;
  keywords: string[];
  color: string; // gradient classes for active tab background
  iconColor: string; // semantic text color class (uses tokens)
}

export const platformConfigs: PlatformConfig[] = [
  {
    id: "all",
    name: "All",
    icon: <Globe className="w-4 h-4" />,
    keywords: [],
    color: "from-primary to-accent",
    iconColor: "text-foreground",
  },
  {
    id: "instagram",
    name: "Instagram",
    icon: <InstagramIcon className="w-4 h-4" />,
    keywords: ["instagram", "ig", "insta"],
    color: "from-pink via-purple to-orange",
    iconColor: "text-pink",
  },
  {
    id: "youtube",
    name: "YouTube",
    icon: <YouTubeIcon className="w-4 h-4" />,
    keywords: ["youtube", "yt"],
    color: "from-destructive to-pink",
    iconColor: "text-destructive",
  },
  {
    id: "tiktok",
    name: "TikTok",
    icon: <TikTokIcon className="w-4 h-4" />,
    keywords: ["tiktok", "tik tok", "tt"],
    color: "from-cyan via-foreground to-pink",
    iconColor: "text-cyan",
  },
  {
    id: "twitter",
    name: "Twitter/X",
    icon: <TwitterXIcon className="w-4 h-4" />,
    keywords: ["twitter", "x.com", "tweet"],
    color: "from-foreground to-muted-foreground",
    iconColor: "text-foreground",
  },
  {
    id: "telegram",
    name: "Telegram",
    icon: <TelegramIcon className="w-4 h-4" />,
    keywords: ["telegram", "tg"],
    color: "from-blue to-cyan",
    iconColor: "text-blue",
  },
  {
    id: "facebook",
    name: "Facebook",
    icon: <FacebookIcon className="w-4 h-4" />,
    keywords: ["facebook", "fb"],
    color: "from-blue via-purple to-pink",
    iconColor: "text-blue",
  },
  {
    id: "twitch",
    name: "Twitch",
    icon: <TwitchIcon className="w-4 h-4" />,
    keywords: ["twitch"],
    color: "from-purple to-pink",
    iconColor: "text-purple",
  },
  {
    id: "spotify",
    name: "Spotify",
    icon: <SpotifyIcon className="w-4 h-4" />,
    keywords: ["spotify"],
    color: "from-lime to-cyan",
    iconColor: "text-lime",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: <LinkedInIcon className="w-4 h-4" />,
    keywords: ["linkedin"],
    color: "from-blue to-cyan",
    iconColor: "text-blue",
  },
];
