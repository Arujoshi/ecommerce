import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import api, { errMsg } from '../../api/client'
import { PageHeader, Spinner, EmptyState, StatusBadge } from '../../components/ui/Ui.jsx'

const ROLE_ICONS = { BUYER: '🛍️', SHOP_OWNER: '🏪', ADMIN: '👑' }

export default function AdminUsers() {
  const [users, setUsers] = useState(null)
  const [roleFilter, setRoleFilter] = useState('')

  const load = () => {
    api.get('/api/admin/users', { params: roleFilter ? { role: roleFilter } : {} })
      .then(({ data }) => setUsers(data))
      .catch(() => setUsers([]))
  }

  useEffect(load, [roleFilter])

  const toggle = async (u) => {
    try {
      await api.put(`/api/admin/users/${u.id}/toggle-active`)
      toast.success(u.status === 'ACTIVE' ? `${u.fullName} disabled` : `${u.fullName} re-enabled`)
      load()
    } catch (err) {
      toast.error(errMsg(err))
    }
  }

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle="Every account on the marketplace"
        action={
          <select className="input-glass !w-48" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All roles</option>
            <option value="BUYER">Buyers</option>
            <option value="SHOP_OWNER">Shop owners</option>
            <option value="ADMIN">Admins</option>
          </select>
        }
      />

      {users === null ? (
        <Spinner />
      ) : users.length === 0 ? (
        <EmptyState icon="🫧" title="No users match" />
      ) : (
        <div className="glass overflow-x-auto !p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/60 text-xs uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-white/40 transition hover:bg-white/40">
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-slate-700">{u.fullName}</div>
                    <div className="text-xs text-slate-400">{u.email}</div>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-slate-600">
                    {ROLE_ICONS[u.role]} {u.role.replace('_', ' ')}
                  </td>
                  <td className="px-5 py-3.5"><StatusBadge status={u.status} /></td>
                  <td className="px-5 py-3.5 text-slate-400">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {u.role !== 'ADMIN' && (u.status === 'ACTIVE' || u.status === 'DISABLED') && (
                      <button onClick={() => toggle(u)} className="btn-ghost !px-3 !py-1.5 text-xs">
                        {u.status === 'ACTIVE' ? 'Disable' : 'Enable'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
