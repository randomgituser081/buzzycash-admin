// Shapes of the PluserGames admin API (buzzycash backend, /admin/*). Amounts are whole naira.

export type Page<K extends string, T> = { [key in K]: T[] } & { total: number; page: number; limit: number };

export type Customer = {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  is_active: boolean;
  is_verified: boolean;
  is_kyc_verified: boolean;
  is_email_verified: boolean;
  is_banned: boolean;
  gender: string;
  date_of_birth: string;
  country_of_residence: string;
  profile_picture: string;
  referral_code: string;
  created_at: string;
  last_login: string;
};

export type CustomerDetail = Customer & {
  wallet_balance?: {
    "wallet Balance"?: number;
    balances?: { bonus_balance?: number; playing_balance?: number; winning_balance?: number };
  };
  deposits_total: number;
  payouts_total: number;
  transaction_count: number;
};

export type CustomerList = { customers: Customer[]; total: number; page: number; limit: number };

export type Transaction = {
  id: string;
  user_id?: string;
  user_full_name?: string;
  user_phone?: string;
  amount: number;
  transaction_reference: string;
  reference: string;
  customer_email: string;
  payment_status: string;
  payment_type: string;
  currency: string;
  transaction_type: string;
  payment_method: string;
  category: string;
  paid_at: string;
  created_at: string;
};

export type GameRound = {
  id: string;
  user_id?: string;
  user_full_name?: string;
  user_phone?: string;
  game_category: string;
  metadata: string;
  played_at: string;
};

export type Payout = {
  id: string;
  user_id: string;
  user_full_name: string;
  user_phone: string;
  amount: number;
  transaction_reference: string;
  reference: string;
  payment_status: string;
  payment_method: string;
  currency: string;
  paid_at: string;
  created_at: string;
};

export type LoginActivity = {
  id: string;
  user_id?: string;
  user_full_name?: string;
  user_phone?: string;
  ip_address: string;
  user_agent: string;
  device_type: string;
  country: string;
  city: string;
  status: string;
  created_at: string;
};

export type NotificationItem = {
  id: string;
  user_full_name?: string;
  user_phone?: string;
  title: string;
  message: string;
  type: string;
  amount: number;
  currency: string;
  status: string;
  is_read: boolean;
  created_at: string;
};

export type ReferralItem = {
  id: string;
  referred_id: string;
  referred_full_name: string;
  referred_phone: string;
  points: number;
  created_at: string;
};

export type DashboardStats = {
  total_users: number;
  active_users: number;
  inactive_users: number;
  tickets_sold: number;
  amount_sold: number;
  realized_profit: number;
  pending_payments: number;
  rejected_payments: number;
  total_withdrawal: number;
  pending_withdrawals: number;
  rejected_withdrawals: number;
  paid_bonus: number;
  total_payout: number;
  total_deposits: number;
  deposit_count: number;
  withdrawal_count: number;
  new_users_7d: number;
  banned_users: number;
  verified_users: number;
};

export type GameSummaryItem = {
  game: string;
  rounds: number;
  wins: number;
  players: number;
  staked: number;
  paid_out: number;
  last_played?: string;
};

export type GameSummary = { days: number; from: string; games: GameSummaryItem[]; totals: GameSummaryItem };

export type ReferralSettings = {
  id: string;
  points_per_referral: number;
  min_withdrawal_points: number;
  points_expiry_days: number;
  max_referrals_per_user: number;
  is_active: boolean;
  updated_at: string;
};

export type ReferralLevel = {
  id: string;
  level_name: string;
  min_referrals: number;
  max_referrals: number;
  bonus_percentage: number;
  bonus_amount: number;
  is_active: boolean;
};

export type WelcomeBonus = {
  id: string;
  bonus_amount: number;
  bonus_type: string;
  is_active: boolean;
  min_deposit: number;
  expires_after_days: number;
  updated_at: string;
};

export type ReferralStatistics = {
  stats: { total_referrals: number; active_referrers: number; total_rewards_paid: number | string | null };
  top_referrers: { id: string; full_name: string; email: string; phone_number: string; referral_count: number; total_rewards: number | string | null }[];
};
