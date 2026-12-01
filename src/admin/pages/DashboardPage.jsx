import { Link } from 'react-router-dom'
import { useInventory } from '../../data/useInventory.js'

const dashboardSections = [
  {
    collection: 'salesListings',
    label: 'Sales listings',
    path: '/admin/sales',
    filter: (record) => record.status === 'published',
  },
  {
    collection: 'rentalFleet',
    label: 'Rental fleet',
    path: '/admin/rentals',
    filter: (record) => record.publicationStatus === 'published',
  },
  {
    collection: 'dealers',
    label: 'Independent dealers',
    path: '/admin/dealers',
    filter: () => true,
  },
  {
    collection: 'bookings',
    label: 'Bookings',
    path: '/admin/bookings',
    filter: () => true,
  },
]

function DashboardPage() {
  const inventory = useInventory()

  return (
    <>
      <header className="admin-page-header">
        <div>
          <h1>Overview</h1>
          <p>Manage sales listings and rental vehicles separately.</p>
        </div>
        <div className="admin-header-actions">
          <Link className="admin-button" to="/admin/sales/new">
            Add a sales vehicle
          </Link>
          <Link className="admin-button admin-button--secondary" to="/admin/rentals/new">
            Add a rental vehicle
          </Link>
        </div>
      </header>

      <section aria-label="Inventory totals" className="admin-stat-grid">
        {dashboardSections.map(({ collection, filter, label, path }) => {
          const records = inventory[collection]
          const count = records.filter(filter).length
          return (
            <article className="admin-stat" key={collection}>
              <p className="admin-stat__label">{label}</p>
              <p className="admin-stat__value">{count}</p>
              <Link className="admin-stat__link" to={path}>
                View records
              </Link>
            </article>
          )
        })}
      </section>

      <section className="admin-panel">
        <div className="admin-panel__header">
          <h2>Getting started</h2>
        </div>
        <div className="admin-panel__body">
          <p className="admin-copy">
            Add and maintain sale listings, rental vehicles and dealer
            relationships. Published vehicles appear in their public
            collections.
          </p>
          <div className="admin-header-actions">
            <Link className="admin-text-link" to="/admin/dealers">
              Set up dealer records
            </Link>
            <Link className="admin-text-link" to="/admin/enquiries">
              Review enquiries
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

export default DashboardPage
