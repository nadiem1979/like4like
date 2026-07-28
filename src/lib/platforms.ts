import {
  Facebook,
  Instagram,
  Youtube,
  Twitter,
  Music2,
  Headphones,
  Globe,
  Heart,
  Users,
  UserPlus,
  Eye,
  Share2,
  Repeat2,
  MousePointerClick,
  type LucideIcon,
} from 'lucide-react';
import type { ActionType, PagePlatform } from '@/lib/supabase';

export type PlatformMeta = {
  id: PagePlatform;
  labelKey: string;
  icon: LucideIcon;
  color: string;
  actions: ActionType[];
};

export const PLATFORMS: PlatformMeta[] = [
  {
    id: 'facebook',
    labelKey: 'platform.facebook',
    icon: Facebook,
    color: '#1877F2',
    actions: ['likes', 'followers', 'shares'],
  },
  {
    id: 'instagram',
    labelKey: 'platform.instagram',
    icon: Instagram,
    color: '#E4405F',
    actions: ['likes', 'followers'],
  },
  {
    id: 'youtube',
    labelKey: 'platform.youtube',
    icon: Youtube,
    color: '#FF0000',
    actions: ['likes', 'subscribers', 'views'],
  },
  {
    id: 'twitter',
    labelKey: 'platform.twitter',
    icon: Twitter,
    color: '#1DA1F2',
    actions: ['followers', 'retweets'],
  },
  {
    id: 'tiktok',
    labelKey: 'platform.tiktok',
    icon: Music2,
    color: '#000000',
    actions: ['followers', 'views', 'likes'],
  },
  {
    id: 'soundcloud',
    labelKey: 'platform.soundcloud',
    icon: Headphones,
    color: '#FF5500',
    actions: ['followers', 'views'],
  },
  {
    id: 'website',
    labelKey: 'platform.website',
    icon: Globe,
    color: '#10B981',
    actions: ['hits'],
  },
];

export const ACTION_META: Record<ActionType, { labelKey: string; icon: LucideIcon; reward: number }> = {
  likes: { labelKey: 'action.likes', icon: Heart, reward: 4 },
  followers: { labelKey: 'action.followers', icon: UserPlus, reward: 6 },
  subscribers: { labelKey: 'action.subscribers', icon: Users, reward: 8 },
  views: { labelKey: 'action.views', icon: Eye, reward: 2 },
  shares: { labelKey: 'action.shares', icon: Share2, reward: 5 },
  retweets: { labelKey: 'action.retweets', icon: Repeat2, reward: 5 },
  hits: { labelKey: 'action.hits', icon: MousePointerClick, reward: 1 },
};

export function getPlatform(id: PagePlatform): PlatformMeta {
  return PLATFORMS.find((p) => p.id === id) ?? PLATFORMS[0];
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}
