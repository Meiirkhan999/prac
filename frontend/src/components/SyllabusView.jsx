export default function SyllabusView({ content, meta }) {
  if (!content || Object.keys(content).length === 0) {
    return <p className="text-gray-500">Контент жоқ. Генерациялаңыз.</p>
  }

  return (
    <div className="space-y-8 print:space-y-6">
      {meta?.generation_time_seconds && (
        <p className="text-sm text-brand-600 no-print">
          Генерация уақыты: {meta.generation_time_seconds} сек
          {content._meta?.source && ` · ${content._meta.source}`}
        </p>
      )}

      <Section title="Пән мақсаттары / Course Objectives" items={content.course_objectives} />
      <Section title="Оқу нәтижелері / Learning Outcomes" items={content.learning_outcomes} />

      {content.weekly_topics?.length > 0 && (
        <section>
          <h3 className="mb-3 text-lg font-bold text-brand-900">Апталық тақырыптар</h3>
          <div className="overflow-x-auto rounded-lg border">
            <table className="min-w-full text-sm">
              <thead className="bg-brand-900 text-white">
                <tr>
                  <th className="px-4 py-2 text-left">Апта</th>
                  <th className="px-4 py-2 text-left">Тақырып</th>
                  <th className="px-4 py-2 text-left">Сағат</th>
                </tr>
              </thead>
              <tbody>
                {content.weekly_topics.map((w) => (
                  <tr key={w.week} className="border-t">
                    <td className="px-4 py-2 font-medium">{w.week}</td>
                    <td className="px-4 py-2">
                      <div className="font-medium">{w.title}</div>
                      <ul className="mt-1 list-inside list-disc text-gray-600">
                        {(w.topics || []).map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-4 py-2">{w.hours}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {content.assessment_system && (
        <section>
          <h3 className="mb-3 text-lg font-bold text-brand-900">Бағалау жүйесі</h3>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {Object.entries(content.assessment_system)
              .filter(([k]) => k !== 'criteria')
              .map(([k, v]) => (
                <div key={k} className="rounded-lg bg-brand-50 p-3 text-center">
                  <div className="text-2xl font-bold text-brand-700">{v}%</div>
                  <div className="text-xs uppercase text-gray-600">{k}</div>
                </div>
              ))}
          </div>
          {content.assessment_system.criteria && (
            <ul className="mt-3 list-inside list-disc text-sm text-gray-700">
              {content.assessment_system.criteria.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          )}
        </section>
      )}

      <Section title="Тапсырмалар / Assignments" items={content.assignments} />
      <Section title="Әдебиеттер" items={content.literature} />

      {content.academic_policy && (
        <section>
          <h3 className="mb-2 text-lg font-bold text-brand-900">Академиялық саясат</h3>
          <p className="text-sm leading-relaxed text-gray-700">{content.academic_policy}</p>
        </section>
      )}
    </div>
  )
}

function Section({ title, items }) {
  if (!items?.length) return null
  return (
    <section>
      <h3 className="mb-2 text-lg font-bold text-brand-900">{title}</h3>
      <ul className="list-inside list-disc space-y-1 text-sm text-gray-700">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </section>
  )
}
