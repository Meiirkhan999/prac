import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { user, logout } = useAuth()

  const navClass = ({ isActive }) =>
    `text-sm font-medium transition ${isActive ? 'text-brand-600' : 'text-gray-600 hover:text-brand-600'}`

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="no-print sticky top-0 z-50 border-b border-gray-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-xl font-bold text-brand-900">
            Auto<span className="text-brand-600">Syllabus</span>
          </Link>
          <nav className="flex items-center gap-6">
            {user ? (
              <>
                <NavLink to="/dashboard" className={navClass}>Dashboard</NavLink>
                <NavLink to="/create" className={navClass}>Жаңа силлабус</NavLink>
                {user.role === 'admin' && (
                  <NavLink to="/admin" className={navClass}>Admin</NavLink>
                )}
                <NavLink to="/profile" className={navClass}>Профиль</NavLink>
                <button type="button" onClick={logout} className="btn-secondary text-xs">
                  Шығу
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navClass}>Кіру</NavLink>
                <Link to="/register" className="btn-primary text-sm">Тіркелу</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
