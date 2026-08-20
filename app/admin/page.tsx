import { createClient } from '@/lib/supabase/server'
import { grantVip, revokeVip } from './actions'

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('profiles')
    .select('id, email, role, subscription_status, trial_ends_at, created_at')
    .order('created_at', { ascending: false })

  if (q) {
    query = query.ilike('email', `%${q}%`)
  }

  const { data: users, error } = await query

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Entrepreneurs</h1>
        <p className="text-sm text-slate-500">{users?.length ?? 0} accounts</p>
      </div>

      <form className="flex gap-2">
        <input
          name="q"
          defaultValue={q ?? ''}
          placeholder="Search by email"
          className="w-64 rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <button className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white">
          Search
        </button>
      </form>

      {error && <p className="text-sm text-red-600">{error.message}</p>}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Trial ends</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users?.map((u) => (
              <tr key={u.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3 capitalize">{u.role}</td>
                <td className="px-4 py-3 capitalize">
                  {u.subscription_status.replace('_', ' ')}
                </td>
                <td className="px-4 py-3">
                  {new Date(u.trial_ends_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <form action={grantVip}>
                      <input type="hidden" name="userId" value={u.id} />
                      <button
                        disabled={u.subscription_status === 'active_vip'}
                        className="rounded-md bg-emerald-600 px-3 py-1 text-white disabled:opacity-40"
                      >
                        Grant VIP
                      </button>
                    </form>
                    <form action={revokeVip}>
                      <input type="hidden" name="userId" value={u.id} />
                      <button
                        disabled={u.subscription_status !== 'active_vip'}
                        className="rounded-md bg-slate-200 px-3 py-1 disabled:opacity-40"
                      >
                        Revoke
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
