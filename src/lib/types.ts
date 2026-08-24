export type BillingCycle = "monthly" | "yearly";

export interface Subscription {
  id: number;
  name: string;
  price: number;
  currency: string;
  billing_cycle: BillingCycle;
  category: string | null;
  next_billing_date: string | null;
  memo: string | null;
  cancel_url: string | null;
  created_at: string;
}

export interface SubscriptionInput {
  name: string;
  price: number;
  currency: string;
  billing_cycle: BillingCycle;
  category: string | null;
  next_billing_date: string | null;
  memo: string | null;
  cancel_url: string | null;
}

export interface Recommendation {
  id: number;
  subscription_id: number;
  content: string;
  created_at: string;
}

export type PurchaseKind = "subscription" | "one_time";

export interface Purchase {
  id: number;
  subscription_id: number | null;
  name: string;
  category: string | null;
  amount: number;
  currency: string;
  purchased_date: string;
  kind: PurchaseKind;
  memo: string | null;
  created_at: string;
}

export interface PurchaseInput {
  name: string;
  category: string | null;
  amount: number;
  currency: string;
  purchased_date: string;
  memo: string | null;
}

export interface ImportCandidate {
  name: string;
  price: number;
  currency: string;
  billing_cycle: BillingCycle;
  category: string | null;
  next_billing_date: string | null;
  occurrences: number;
  confidence: "high" | "medium";
  source_dates: string[];
}
