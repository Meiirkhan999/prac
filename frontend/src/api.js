const API = import.meta.env.VITE_API_URL || '/api'

function authHeaders() {
  const token = localStorage.getItem('access_token')
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

async function request(url, options = {}) {
  const res = await fetch(`${API}${url}`, { ...options, headers: { ...authHeaders(), ...options.headers } })
  const data = res.headers.get('content-type')?.includes('json') ? await res.json() : null
  if (!res.ok) throw new Error(data?.detail || data?.message || JSON.stringify(data) || 'Қате')
  return data
}

export const api = {
  health: () => request('/health/'),

  login: (username, password) =>
    request('/auth/login/', { method: 'POST', body: JSON.stringify({ username, password }) }),

  register: (body) =>
    request('/auth/register/', { method: 'POST', body: JSON.stringify(body) }),

  profile: () => request('/auth/profile/'),
  updateProfile: (body) =>
    request('/auth/profile/', { method: 'PATCH', body: JSON.stringify(body) }),

  templates: () => request('/templates/'),

  syllabi: (params = '') => request(`/syllabi/${params ? `?${params}` : ''}`),
  syllabus: (id) => request(`/syllabi/${id}/`),
  createSyllabus: (body) =>
    request('/syllabi/', { method: 'POST', body: JSON.stringify(body) }),
  generateSyllabus: (id) =>
    request(`/syllabi/${id}/generate/`, { method: 'POST' }),
  deleteSyllabus: (id) =>
    request(`/syllabi/${id}/`, { method: 'DELETE' }),

  demoGenerate: (body) =>
    request('/demo/generate/', { method: 'POST', body: JSON.stringify(body) }),

  exportUrl: (id, format) => {
    const token = localStorage.getItem('access_token')
    return `${API}/syllabi/${id}/export/?format=${format}&token=${token}`
  },

  downloadExport: async (id, format) => {
    const res = await fetch(`${API}/syllabi/${id}/export/?format=${format}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` },
    })
    if (!res.ok) throw new Error('Экспорт қатесі')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `syllabus_${id}.${format === 'docx' ? 'docx' : 'pdf'}`
    a.click()
    URL.revokeObjectURL(url)
  },

  adminUsers: () => request('/auth/admin/users/'),
  adminStats: () => request('/auth/admin/stats/'),
}
