import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'

const TEMPLATES = [
  { value: 'nu', label: 'Назарбаев Университеті' },
  { value: 'kz_standard', label: 'Қазақстан ЖОО стандарты' },
  { value: 'ects', label: 'ECTS стандарты' },
  { value: 'custom', label: 'Custom Template' },
]

export default function CreateSyllabus() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    course_name: '',
    specialty: '',
    course_year: 3,
    credits: 3,
    semester: 'Күз',
    language: 'kk',
    description: '',
    template_type: 'kz_standard',
  })
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'number' ? +e.target.value : e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const created = await api.createSyllabus(form)
      setGenerating(true)
      const generated = await api.generateSyllabus(created.id)
      navigate(`/syllabus/${generated.id}`)
    } catch (err) {
      alert(err.message)
    } finally {
      setLoading(false)
      setGenerating(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Жаңа силлабус жасау</h1>
      <p className="mt-1 text-gray-600">Мәліметтерді енгізіңіз — AI толық силлабусты генерациялайды</p>

      <form onSubmit={handleSubmit} className="card mt-6 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Пән атауы *</label>
          <input className="input-field" value={form.course_name} onChange={set('course_name')} required placeholder="Мысалы: Деректер базасы" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Мамандық</label>
          <input className="input-field" value={form.specialty} onChange={set('specialty')} placeholder="Ақпараттық технологиялар" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium">Курс</label>
            <input type="number" min={1} max={6} className="input-field" value={form.course_year} onChange={set('course_year')} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Кредит саны</label>
            <input type="number" min={1} max={30} className="input-field" value={form.credits} onChange={set('credits')} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Семестр</label>
            <select className="input-field" value={form.semester} onChange={set('semester')}>
              <option>Күз</option>
              <option>Көктем</option>
              <option>Жаз</option>
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Оқыту тілі</label>
          <select className="input-field" value={form.language} onChange={set('language')}>
            <option value="kk">Қазақша</option>
            <option value="ru">Орысша</option>
            <option value="en">Ағылшынша</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Шаблон</label>
          <select className="input-field" value={form.template_type} onChange={set('template_type')}>
            {TEMPLATES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Пән сипаттамасы</label>
          <textarea className="input-field min-h-[100px]" value={form.description} onChange={set('description')} placeholder="Пән мазмұны, мақсаттары..." />
        </div>
        <button type="submit" disabled={loading || generating} className="btn-primary w-full">
          {generating ? 'AI генерациялауда...' : loading ? 'Сақталуда...' : 'Силлабус жасау'}
        </button>
      </form>
    </div>
  )
}
