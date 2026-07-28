import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type Profile = {
  id: string;
  credits: number;
  created_at: string;
  referral_code: string | null;
  referred_by: string | null;
  is_admin: boolean;
};

export type AdminStats = {
  total_clicks: number;
  credits_collected: number;
  credits_distributed: number;
  total_users: number;
  total_pages: number;
  active_pages: number;
  pending_orders: number;
  total_hits: number;
};

export type AdminOrder = {
  id: string;
  user_id: string;
  buyer_email: string;
  package_credits: number;
  package_price: number;
  tx_hash: string;
  message: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
};

export type AdminPage = {
  id: string;
  user_id: string;
  owner_email: string;
  platform: PagePlatform;
  action_type: ActionType;
  title: string;
  url: string;
  cpc: number;
  hits: number;
  credits_spent: number;
  status: 'active' | 'paused';
  created_at: string;
};

export type AdminUser = {
  id: string;
  email: string;
  credits: number;
  is_admin: boolean;
  created_at: string;
};

export type PagePlatform =
  | 'facebook'
  | 'instagram'
  | 'youtube'
  | 'twitter'
  | 'tiktok'
  | 'soundcloud'
  | 'website';

export type ActionType =
  | 'likes'
  | 'followers'
  | 'subscribers'
  | 'views'
  | 'shares'
  | 'retweets'
  | 'hits';

export type PageRow = {
  id: string;
  user_id: string;
  platform: PagePlatform;
  action_type: ActionType;
  title: string;
  url: string;
  cpc: number;
  total_limit: number;
  daily_limit: number;
  credits_spent: number;
  hits: number;
  status: 'active' | 'paused';
  created_at: string;
};

export type CreditTransaction = {
  id: string;
  user_id: string;
  amount: number;
  reason: string;
  related_page_id: string | null;
  created_at: string;
};
