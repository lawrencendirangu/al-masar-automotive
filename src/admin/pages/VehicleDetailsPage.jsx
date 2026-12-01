import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useInventory } from '../../data/useInventory.js'
import { formatKsh } from '../../lib/format.js'
import VehicleImageTransition from '../../components/vehicles/VehicleImageTransition.jsx'

function VehicleDetailsPage({ type }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const { dealers, deleteRecord, rentalFleet, salesListings } = useInventory()
  const [actionError, setActionError] = useState('')
  const isSales = type === 'sales'
  const collection = isSales ? 'salesListings' : 'rentalFleet'
  const records = isSales ? salesListings : rentalFleet
  const record = records.find((item) => item.id === id)
  const listPath = isSales ? '/admin/sales' : '/admin/rentals'

  if (!record) {
    return (
      <section className="admin-empty-state">
        <h1>Vehicle not found</h1>
        <p>This record may have been removed from the inventory.</p>
        <Link className="admin-button" to={listPath}>
          Back to {isSales ? 'sales' : 'rentals'}
        </Link>
      </section>
    )
  }

  const name = `${record.year} ${record.make} ${record.model}`
  const dealer = dealers.find((item) => item.id === record.dealerId)
  const fields = isSales
    ? [
        ['Make', record.make],
        ['Model', record.model],
        ['Year', record.year],
        ['Price', formatKsh(record.priceKES)],
        ['Mileage', record.mileage != null ? `${record.mileage} km` : '—'],
        ['Transmission', record.transmission],
        ['Fuel type', record.fuelType],
        ['Body type', record.bodyType],
        ['Colour', record.colour],
        ['Condition', record.condition],
        [
          'Seller',
          record.ownerType === 'dealer'
            ? dealer?.name ?? 'Dealer not assigned'
            : 'Al Masar',
        ],
        ['Listing status', record.status],
      ]
    : [
        ['Make', record.make],
        ['Model', record.model],
        ['Year', record.year],
        ['Registration number', record.registrationNumber],
        ['Daily rate', formatKsh(record.dailyRateKES)],
        ['Weekly rate', formatKsh(record.weeklyRateKES)],
        ['Monthly rate', formatKsh(record.monthlyRateKES)],
        ['Availability', record.availabilityStatus],
        ['Publication status', record.publicationStatus],
      ]

  const handleDelete = async () => {
    if (window.confirm(`Delete ${name}? This cannot be undone in this browser.`)) {
      try {
        await deleteRecord(collection, record.id)
        navigate(listPath)
      } catch (error) {
        setActionError(error.message)
      }
    }
  }

  return (
    <>
      <header className="admin-page-header">
        <div>
          <h1>{name}</h1>
          <p>{isSales ? 'Sales listing details' : 'Rental fleet details'}</p>
        </div>
        <div className="admin-header-actions">
          <Link className="admin-button" to={`${listPath}/${record.id}/edit`}>
            Edit details
          </Link>
          <button
            className="admin-button admin-button--danger"
            onClick={handleDelete}
            type="button"
          >
            Delete vehicle
          </button>
        </div>
      </header>

      {actionError && (
        <p className="admin-form-error admin-inline-error" role="alert">
          {actionError}
        </p>
      )}

      <section className="admin-panel">
        <div className="admin-panel__header">
          <h2>Vehicle photographs</h2>
          <span className="admin-badge">
            {(record.images ?? []).length} photo
            {(record.images ?? []).length === 1 ? '' : 's'}
          </span>
        </div>
        <div className="admin-panel__body">
          {(record.images ?? []).length > 0 ? (
            <div className="admin-detail-gallery">
              <VehicleImageTransition
                vehicle={{ name, images: record.images }}
              />
            </div>
          ) : (
            <p className="admin-copy">No photographs have been added.</p>
          )}
        </div>
      </section>

      <section className="admin-panel admin-panel--spaced">
        <div className="admin-panel__header">
          <h2>Details</h2>
        </div>
        <div className="admin-panel__body">
          <dl className="admin-detail-grid">
            {fields.map(([label, value]) => (
              <div className="admin-detail" key={label}>
                <dt>{label}</dt>
                <dd>{value || '—'}</dd>
              </div>
            ))}
          </dl>
          {record.description && (
            <div className="admin-description">
              <h3>Description</h3>
              <p>{record.description}</p>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export default VehicleDetailsPage
