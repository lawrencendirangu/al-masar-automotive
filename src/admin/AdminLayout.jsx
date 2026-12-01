import {
  BadgeDollarSign,
  CalendarDays,
  CarFront,
  LayoutDashboard,
  MessageSquareText,
  Store,
} from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useInventory } from '../data/useInventory.js'
import { useAuth } from '../data/useAuth.js'
import './Admin.css'

const navigation = [
  { label: 'Overview', path: '/admin', Icon: LayoutDashboard, end: true },
  { label: 'Vehicle sales', path: '/admin/sales', Icon: BadgeDollarSign },
  { label: 'Rental fleet', path: '/admin/rentals', Icon: CarFront },
  { label: 'Dealers', path: '/admin/dealers', Icon: Store },
  { label: 'Bookings', path: '/admin/bookings', Icon: CalendarDays },
  { label: 'Enquiries', path: '/admin/enquiries', Icon: MessageSquareText },
]

function AdminLayout() {
  const { isLoading, isReady, reload, storageError } = useInventory()
  const { signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = () => {
    if (signOut()) navigate('/admin/login', { replace: true })
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link aria-label="Al Masar Automotive home" className="admin-brand" to="/">
          <span className="admin-brand__name">AL MASAR</span>
          <span className="admin-brand__descriptor">AUTOMOTIVE</span>
          <span className="admin-brand__section">FLEET MANAGER</span>
        </Link>

        <nav aria-label="Administration" className="admin-nav">
          {navigation.map(({ end, Icon, label, path }) => (
            <NavLink
              className={({ isActive }) =>
                `admin-nav__link${isActive ? ' is-active' : ''}`
              }
              end={end}
              key={path}
              to={path}
            >
              <Icon aria-hidden="true" size={18} strokeWidth={1.7} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <Link className="admin-sidebar__website" to="/">
          View public website
        </Link>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <span>Operations / Fleet manager</span>
          <div className="admin-topbar__actions">
            <span className="admin-topbar__location">Nairobi, Kenya</span>
            <button
              className="admin-signout"
              onClick={handleSignOut}
              type="button"
            >
              Sign out
            </button>
          </div>
        </header>

        <div className="admin-local-notice" role="status">
          <strong>Local workspace</strong>
          <span>
            Changes are saved in this browser and are not shared across devices.
            This sign-in is not server-protected.
          </span>
        </div>
        {storageError && (
          <p className="admin-storage-error" role="alert">
            {storageError}
            {!isReady && (
              <button
                className="admin-retry"
                onClick={reload}
                type="button"
              >
                Retry database connection
              </button>
            )}
          </p>
        )}

        <main className="admin-content">
          {isLoading ? (
            <div aria-live="polite" className="admin-loading">
              <span className="admin-loading__line" />
              <span className="admin-loading__line" />
              <span className="admin-loading__line admin-loading__line--short" />
              <p>Opening vehicle records…</p>
            </div>
          ) : isReady ? (
            <Outlet />
          ) : (
            <section className="admin-empty-state">
              <h1>Vehicle records could not be opened</h1>
              <p>{storageError || 'The browser database is unavailable.'}</p>
              <button className="admin-button" onClick={reload} type="button">
                Retry database connection
              </button>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
