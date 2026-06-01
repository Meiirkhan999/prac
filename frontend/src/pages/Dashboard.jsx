import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'

export default function Dashboard() {
  const [syllabi, setSyllabi] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      const data = await api.syllabi(params.toString())
      setSyllabi(data.results || data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    load()
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Менің силлабустарым</h1>
          <p className="text-gray-600">Барлық сақталған силлабустар</p>
        </div>
        <Link to="/create" className="btn-primary">+ Жаңа силлабус</Link>
      </div>

      <form onSubmit={handleSearch} className="mt-6 flex gap-2">
        <input
          className="input-field max-w-md"
          placeholder="Пән, мамандық бойынша іздеу..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn-secondary">Іздеу</button>
      </form>

      {loading ? (
        <p className="mt-8 text-gray-500">Жүктелуде...</p>
      ) : syllabi.length === 0 ? (
        <div className="card mt-8 text-center">
          <p className="text-gray-600">Силлабус жоқ</p>
          <Link to="/create" className="btn-primary mt-4 inline-flex">Бірінші силлабусты жасау</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {syllabi.map((s) => (
            <Link key={s.id} to={`/syllabus/${s.id}`} className="card transition hover:border-brand-300 hover:shadow-md">
              <div className="flex items-start justify-between">
                <span className="rounded bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700">{s.code || s.course_name?.slice(0, 20)}</span>
                {s.is_generated && (
                  <span className="rounded bg-green-100 px-2 py-0.5 text-xs text-green-700">AI ✓</span>
                )}
              </div>
              <h3 className="mt-2 font-bold text-gray-900">{s.course_name}</h3>
              <p className="text-sm text-gray-500">{s.specialty}</p>
              <div className="mt-3 flex gap-2 text-xs text-gray-400">
                <span>{s.credits} кредит</span>
                <span>·</span>
                <span>{s.semester}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
