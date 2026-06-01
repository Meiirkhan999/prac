import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    role: 'instructor',
    specialty: '',
    university: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await register(form)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Тіркелу қатесі')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <div className="card">
        <h1 className="text-2xl font-bold">Тіркелу</h1>
        {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium">Username</label>
            <input className="input-field" value={form.username} onChange={set('username')} required />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input type="email" className="input-field" value={form.email} onChange={set('email')} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Аты</label>
            <input className="input-field" value={form.first_name} onChange={set('first_name')} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Тегі</label>
            <input className="input-field" value={form.last_name} onChange={set('last_name')} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Рөл</label>
            <select className="input-field" value={form.role} onChange={set('role')}>
              <option value="student">Студент</option>
              <option value="instructor">Оқытушы</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Мамандық</label>
            <input className="input-field" value={form.specialty} onChange={set('specialty')} />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium">Университет</label>
            <input className="input-field" value={form.university} onChange={set('university')} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Құпия сөз</label>
            <input type="password" className="input-field" value={form.password} onChange={set('password')} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Қайталау</label>
            <input type="password" className="input-field" value={form.password_confirm} onChange={set('password_confirm')} required />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Тіркелуде...' : 'Тіркелу'}
            </button>
          </div>
        </form>
        <p className="mt-4 text-center text-sm">
          <Link to="/login" className="text-brand-600">Кіру</Link>
        </p>
      </div>
    </div>
  )
}
