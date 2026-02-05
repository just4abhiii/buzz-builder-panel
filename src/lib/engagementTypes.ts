// Engagement type configuration for combo templates

export type EngagementType = 
  | 'views' 
  | 'likes' 
  | 'comments' 
  | 'saves' 
  | 'shares' 
  | 'reposts' 
  | 'followers' 
  | 'subscribers' 
  | 'retweets' 
  | 'replies' 
  | 'bookmarks';

export interface EngagementConfig {
  type: EngagementType;
  label: string;
  icon: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
}

export const ENGAGEMENT_TYPES: Record<EngagementType, EngagementConfig> = {
  views: {
    type: 'views',
    label: 'Views',
    icon: '👁️',
    bgColor: 'bg-blue-500/15',
    textColor: 'text-blue-600 dark:text-blue-400',
    borderColor: 'border-l-blue-500',
  },
  likes: {
    type: 'likes',
    label: 'Likes',
    icon: '❤️',
    bgColor: 'bg-red-500/15',
    textColor: 'text-red-600 dark:text-red-400',
    borderColor: 'border-l-red-500',
  },
  comments: {
    type: 'comments',
    label: 'Comments',
    icon: '💬',
    bgColor: 'bg-green-500/15',
    textColor: 'text-green-600 dark:text-green-400',
    borderColor: 'border-l-green-500',
  },
  saves: {
    type: 'saves',
    label: 'Saves',
    icon: '📥',
    bgColor: 'bg-purple-500/15',
    textColor: 'text-purple-600 dark:text-purple-400',
    borderColor: 'border-l-purple-500',
  },
  shares: {
    type: 'shares',
    label: 'Shares',
    icon: '🔄',
    bgColor: 'bg-cyan-500/15',
    textColor: 'text-cyan-600 dark:text-cyan-400',
    borderColor: 'border-l-cyan-500',
  },
  reposts: {
    type: 'reposts',
    label: 'Reposts',
    icon: '🔁',
    bgColor: 'bg-orange-500/15',
    textColor: 'text-orange-600 dark:text-orange-400',
    borderColor: 'border-l-orange-500',
  },
  followers: {
    type: 'followers',
    label: 'Followers',
    icon: '👤',
    bgColor: 'bg-pink-500/15',
    textColor: 'text-pink-600 dark:text-pink-400',
    borderColor: 'border-l-pink-500',
  },
  subscribers: {
    type: 'subscribers',
    label: 'Subscribers',
    icon: '🔔',
    bgColor: 'bg-amber-500/15',
    textColor: 'text-amber-600 dark:text-amber-400',
    borderColor: 'border-l-amber-500',
  },
  retweets: {
    type: 'retweets',
    label: 'Retweets',
    icon: '🔁',
    bgColor: 'bg-sky-500/15',
    textColor: 'text-sky-600 dark:text-sky-400',
    borderColor: 'border-l-sky-500',
  },
  replies: {
    type: 'replies',
    label: 'Replies',
    icon: '💬',
    bgColor: 'bg-emerald-500/15',
    textColor: 'text-emerald-600 dark:text-emerald-400',
    borderColor: 'border-l-emerald-500',
  },
  bookmarks: {
    type: 'bookmarks',
    label: 'Bookmarks',
    icon: '🔖',
    bgColor: 'bg-indigo-500/15',
    textColor: 'text-indigo-600 dark:text-indigo-400',
    borderColor: 'border-l-indigo-500',
  },
};

export const getEngagementConfig = (type: string): EngagementConfig => {
  return ENGAGEMENT_TYPES[type as EngagementType] || ENGAGEMENT_TYPES.views;
};

export type Platform = 'tiktok' | 'instagram' | 'youtube' | 'twitter';
export type FacebookPlatform = 'facebook';
export type SpotifyPlatform = 'spotify';
export type AllPlatform = Platform | FacebookPlatform | SpotifyPlatform;

export interface PlatformConfig {
  id: AllPlatform;
  name: string;
  icon: string;
  color: string;
  engagementTypes: EngagementType[];
}

export const PLATFORMS: Record<AllPlatform, PlatformConfig> = {
  tiktok: {
    id: 'tiktok',
    name: 'TikTok',
    icon: '🎵',
    color: 'from-pink-500 to-cyan-500',
    engagementTypes: ['views', 'likes', 'comments', 'saves', 'shares'],
  },
  instagram: {
    id: 'instagram',
    name: 'Instagram',
    icon: '📸',
    color: 'from-purple-500 to-pink-500',
    engagementTypes: ['views', 'likes', 'comments', 'saves', 'shares', 'reposts', 'followers'],
  },
  youtube: {
    id: 'youtube',
    name: 'YouTube',
    icon: '🎬',
    color: 'from-red-500 to-red-600',
    engagementTypes: ['views', 'likes', 'comments', 'subscribers', 'shares'],
  },
  twitter: {
    id: 'twitter',
    name: 'Twitter/X',
    icon: '𝕏',
    color: 'from-gray-700 to-gray-900',
    engagementTypes: ['views', 'likes', 'retweets', 'replies', 'bookmarks'],
  },
  facebook: {
    id: 'facebook',
    name: 'Facebook',
    icon: '📘',
    color: 'from-blue-600 to-blue-700',
    engagementTypes: ['views', 'likes', 'comments', 'shares', 'followers'],
  },
  spotify: {
    id: 'spotify',
    name: 'Spotify',
    icon: '🎧',
    color: 'from-green-500 to-green-600',
    engagementTypes: ['views', 'followers', 'saves'],
  },
};

// Calculate drip settings based on quantity and per-run amount
export const calculateDripSettings = (
  totalQuantity: number,
  qtyPerRun: number,
  minQty: number
) => {
  const actualQtyPerRun = Math.max(qtyPerRun, minQty);
  const runs = Math.max(1, Math.floor(totalQuantity / actualQtyPerRun));
  const effectiveTotal = runs * actualQtyPerRun;

  return {
    drip_quantity_per_run: actualQtyPerRun,
    drip_runs: runs,
    effective_quantity: effectiveTotal,
  };
};

// Calculate quantity based on ratio and base quantity
export const calculateQuantityFromRatio = (
  baseQuantity: number,
  ratioPercent: number,
  minQty: number
): number => {
  const calculated = Math.floor(baseQuantity * (ratioPercent / 100));
  return Math.max(calculated, minQty);
};
