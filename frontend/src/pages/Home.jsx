import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import SyllabusView from '../components/SyllabusView'

export default function Home() {
  const [demo, setDemo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    course_name: 'Корпоративтік бағдарламалық инженерия',
    specialty: 'Ақпараттық технологиялар',
    credits: 3,
    semester: 'Күз',
    language: 'kk',
    description: 'Docker, PostgreSQL, Redis, Celery технологиялары',
  })

  const runDemo = async () => {
    setLoading(true)
    try {
      const res = await api.demoGenerate(form)
      setDemo(res)
    } catch (e) {
      alert(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <section className="bg-gradient-to-br from-brand-900 via-brand-700 to-brand-600 px-4 py-20 text-white">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-brand-100">
            AI арқылы силлабус генераторы
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            AutoSyllabus
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-brand-100">
            Оқытушы 2–3 сағатта жасайтын силлабусты жүйе 1–2 минутта автоматты түрде құрастырады.
            Пән ақпаратын енгізіңіз — AI мақсаттар, апталық тақырыптар, бағалау және әдебиеттерді жасайды.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/register" className="rounded-lg bg-white px-6 py-3 font-semibold text-brand-700 shadow hover:bg-brand-50">
              Тегін бастау
            </Link>
            <button type="button" onClick={runDemo} disabled={loading} className="rounded-lg border-2 border-white px-6 py-3 font-semibold hover:bg-white/10 disabled:opacity-50">
              {loading ? 'Генерация...' : 'Демо көру'}
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="mb-8 text-center text-2xl font-bold text-gray-900">Негізгі мүмкіндіктер</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card">
              <div className="mb-3 text-2xl">{f.icon}</div>
              <h3 className="font-bold text-gray-900">{f.title}</h3>
              <p className="mt-2 text-sm text-gray-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {demo && (
        <section className="mx-auto max-w-4xl px-4 pb-16">
          <div className="card">
            <h2 className="mb-4 text-xl font-bold">Демо нәтиже — {form.course_name}</h2>
            <SyllabusView content={demo.generated_content} meta={demo} />
          </div>
        </section>
      )}

      <section className="border-t bg-white py-12">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="text-xl font-bold">Шаблондар</h2>
          <p className="mt-2 text-gray-600">NU · Қазақстан ЖОО · ECTS · Custom</p>
        </div>
      </section>
    </div>
  )
}

const FEATURES = [
  { icon: '🤖', title: 'AI генерациясы', desc: 'OpenAI: мақсаттар, нәтижелер, апталық тақырыптар, бағалау' },
  { icon: '📄', title: 'PDF & DOCX', desc: 'Дайын силлабусты экспорттау және басып шығару' },
  { icon: '🎓', title: 'ЖОО стандарттары', desc: 'NU, Қазақстан ЖОО, ECTS шаблондары' },
  { icon: '🔍', title: 'Іздеу', desc: 'Пән, оқытушы, мамандық бойынша іздеу' },
  { icon: '👥', title: 'Рөлдер', desc: 'Студент, оқытушы, әкімші' },
  { icon: '⚡', title: '1–2 минут', desc: 'Толық академиялық силлабус жылдам' },
]
