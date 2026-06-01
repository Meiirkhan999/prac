import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../api'
import SyllabusView from '../components/SyllabusView'

export default function SyllabusDetail() {
  const { id } = useParams()
  const [syllabus, setSyllabus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      setSyllabus(await api.syllabus(id))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id])

  const handleGenerate = async () => {
    setGenerating(true)
    try {
      const data = await api.generateSyllabus(id)
      setSyllabus(data)
    } finally {
      setGenerating(false)
    }
  }

  const handleExport = async (format) => {
    try {
      await api.downloadExport(id, format)
    } catch (e) {
      alert(e.message)
    }
  }

  if (loading) return <p className="p-8 text-center text-gray-500">Жүктелуде...</p>
  if (!syllabus) return <p className="p-8 text-center">Табылмады</p>

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="no-print mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{syllabus.course_name}</h1>
          <p className="text-gray-600">
            {syllabus.specialty} · {syllabus.course_year} курс · {syllabus.credits} кредит · {syllabus.semester}
          </p>
          {syllabus.template_name && (
            <span className="mt-2 inline-block rounded bg-brand-100 px-2 py-1 text-xs text-brand-700">
              {syllabus.template_name}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {!syllabus.is_generated && (
            <button type="button" onClick={handleGenerate} disabled={generating} className="btn-primary">
              {generating ? 'Генерация...' : 'AI генерациялау'}
            </button>
          )}
          {syllabus.is_generated && (
            <>
              <button type="button" onClick={() => handleExport('pdf')} className="btn-secondary">PDF</button>
              <button type="button" onClick={() => handleExport('docx')} className="btn-secondary">DOCX</button>
              <button type="button" onClick={() => window.print()} className="btn-secondary">Print</button>
            </>
          )}
        </div>
      </div>

      <div className="card print:border-0 print:shadow-none">
        {syllabus.description && (
          <p className="mb-6 text-sm text-gray-600 border-b pb-4">{syllabus.description}</p>
        )}
        <SyllabusView
          content={syllabus.generated_content}
          meta={{ generation_time_seconds: syllabus.generation_time_seconds }}
        />
      </div>
    </div>
  )
}
