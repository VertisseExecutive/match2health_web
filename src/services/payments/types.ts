/**
 * Payment and Subscription Service Type Definitions
 */

export interface CreateCheckoutSessionPayload {
  plan_id: string;
  plan_name: string;
  plan: "monthly" | "yearly";
  billing_cycle: "monthly" | "yearly";
  price: number;
  currency: string;
  trial_days: number;
}

export interface CheckoutSessionResponse {
  success: boolean;
  message?: string;
  data?: {
    checkout_url?: string;
    session_id?: string;
    reason?: string;
  };
}

export interface SubscriptionStatusResponse {
  success: boolean;
  message?: string;
  data?: {
    status?: string;
    is_active?: boolean;
    plan?: string;
    cancel_at_period_end?: boolean;
    current_period_end?: string;
  };
}
