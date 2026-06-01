import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { api } from '../api'

const ROLE_LABELS = { admin: 'Әкімші', instructor: 'Оқытушы', student: 'Студент' }

export default function Profile() {
  const { user, refreshProfile } = useAuth()
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    specialty: user?.specialty || '',
    university: user?.university || '',
    phone: user?.phone || '',
  })
  const [saved, setSaved] = useState(false)

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    await api.updateProfile(form)
    await refreshProfile()
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="text-2xl font-bold">Профиль</h1>
      <div className="card mt-6">
        <p className="text-sm text-gray-500">Username: <strong>{user?.username}</strong></p>
        <p className="text-sm text-gray-500">Рөл: <strong>{ROLE_LABELS[user?.role] || user?.role}</strong></p>
        {saved && <p className="mt-2 text-sm text-green-600">Сақталды!</p>}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Аты</label>
              <input className="input-field" value={form.first_name} onChange={set('first_name')} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Тегі</label>
              <input className="input-field" value={form.last_name} onChange={set('last_name')} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input type="email" className="input-field" value={form.email} onChange={set('email')} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Мамандық</label>
            <input className="input-field" value={form.specialty} onChange={set('specialty')} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Университет</label>
            <input className="input-field" value={form.university} onChange={set('university')} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Телефон</label>
            <input className="input-field" value={form.phone} onChange={set('phone')} />
          </div>
          <button type="submit" className="btn-primary">Сақтау</button>
        </form>
      </div>
    </div>
  )
}
