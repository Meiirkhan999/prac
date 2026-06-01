import { useEffect, useState } from 'react'
import { api } from '../api'

export default function AdminPanel() {
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [templates, setTemplates] = useState([])

  useEffect(() => {
    api.adminStats().then(setStats).catch(() => {})
    api.adminUsers().then((d) => setUsers(d.results || d)).catch(() => {})
    api.templates().then((d) => setTemplates(d.results || d)).catch(() => {})
  }, [])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
      <p className="text-gray-600">Пайдаланушылар, шаблондар, статистика</p>

      {stats && (
        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          <StatCard label="Пайдаланушылар" value={stats.users_total} />
          <StatCard label="Силлабустар" value={stats.syllabi_total} />
          <StatCard label="Шаблондар" value={stats.templates_total} />
          <StatCard label="Осы айда" value={stats.syllabi_this_month} />
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="font-bold">Пайдаланушылар</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="py-2">Username</th>
                  <th>Email</th>
                  <th>Рөл</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b">
                    <td className="py-2 font-medium">{u.username}</td>
                    <td>{u.email}</td>
                    <td><span className="rounded bg-gray-100 px-2 py-0.5 text-xs">{u.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2 className="font-bold">Шаблондар</h2>
          <ul className="mt-4 space-y-2">
            {templates.map((t) => (
              <li key={t.id} className="flex justify-between rounded-lg border p-3">
                <span className="font-medium">{t.name}</span>
                <span className="text-xs text-gray-500">{t.template_type}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <div className="card text-center">
      <div className="text-3xl font-bold text-brand-600">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  )
}
