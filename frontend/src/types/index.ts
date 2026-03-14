export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url: string;
  role: 'user' | 'admin';
  tier: 'free' | 'pro' | 'enterprise';
  is_approved: boolean;
  created_at?: string;
}

export interface Subscription {
  id: string;
  status: 'active' | 'canceled' | 'past_due' | 'incomplete';
  current_period_end: string | null;
}

export interface ApprovedEmail {
  id: string;
  email: string;
  created_at: string;
}

export type Tier = 'free' | 'pro' | 'enterprise';
