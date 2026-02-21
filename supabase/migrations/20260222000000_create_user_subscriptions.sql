-- user_subscriptions: Tracks premium subscription status per user
-- Updated by RevenueCat webhook events

CREATE TABLE public.user_subscriptions (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  is_premium boolean NOT NULL DEFAULT false,
  product_id text,
  expires_at timestamptz,
  revenuecat_app_user_id text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;

-- Users can only read their own subscription
CREATE POLICY "Users can read own subscription"
  ON public.user_subscriptions
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- Index for RevenueCat webhook lookups
CREATE INDEX idx_user_subscriptions_revenuecat
  ON public.user_subscriptions(revenuecat_app_user_id)
  WHERE revenuecat_app_user_id IS NOT NULL;
