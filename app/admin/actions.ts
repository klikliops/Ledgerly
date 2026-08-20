'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { SubscriptionStatus } from '@/types/database.types'

async function setSubscriptionStatus(userId: string, status: SubscriptionStatus) {
  const supabase = await createClient()

  // Goes through the admin_set_subscription_status() RPC rather than a raw
  // UPDATE — it re-verifies the caller is an admin server-side and is the
  // one path allowed to change this column (see trg_protect_profile_privileged_columns).
  const { error } = await supabase.rpc('admin_set_subscription_status', {
    p_user_id: userId,
    p_status: status,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/admin')
}

export async function grantVip(formData: FormData) {
  await setSubscriptionStatus(String(formData.get('userId')), 'active_vip')
}

export async function revokeVip(formData: FormData) {
  await setSubscriptionStatus(String(formData.get('userId')), 'expired')
}
