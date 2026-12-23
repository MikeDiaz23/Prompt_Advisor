-- No raw prompts, conversations, or payment-card data are stored by this schema.
CREATE TABLE IF NOT EXISTS usage_months (
  user_id TEXT NOT NULL,
  month TEXT NOT NULL,
  reviews_used INTEGER NOT NULL DEFAULT 0 CHECK(reviews_used >= 0),
  PRIMARY KEY(user_id, month)
);

-- Reserved for the billing phase. Never grant paid access from a client flag.
CREATE TABLE IF NOT EXISTS subscriptions (
  user_id TEXT PRIMARY KEY,
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'inactive',
  current_period_end INTEGER,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS billing_events (
  event_id TEXT PRIMARY KEY,
  processed_at INTEGER NOT NULL
);
