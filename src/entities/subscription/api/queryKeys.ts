const SUBSCRIPTION_BASE = ['subscription'] as const;

export const subscriptionKeys = {
  all: SUBSCRIPTION_BASE,
  status: () => [...SUBSCRIPTION_BASE, 'status'] as const,
} as const;
