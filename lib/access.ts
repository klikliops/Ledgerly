import type { AppRole, SubscriptionStatus } from '@/types/database.types'

export type AccessProfile = {
  role: AppRole
  subscription_status: SubscriptionStatus
  trial_ends_at: string
}

// Mirrors the has_active_access() SQL function — keep both in sync.
export function hasActiveAccess(
  profile: Pick<AccessProfile, 'subscription_status' | 'trial_ends_at'>
): boolean {
  return (
    new Date(profile.trial_ends_at).getTime() > Date.now() ||
    profile.subscription_status === 'active_vip'
  )
}

export function isAdmin(profile: Pick<AccessProfile, 'role'>): boolean {
  return profile.role === 'admin'
}

export function trialDaysRemaining(profile: Pick<AccessProfile, 'trial_ends_at'>): number {
  const msRemaining = new Date(profile.trial_ends_at).getTime() - Date.now()
  return Math.max(0, Math.ceil(msRemaining / 86_400_000))
}
