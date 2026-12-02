import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useInventory } from '../data/useInventory.js'
import {
  getLocalDateString,
  hasApprovedDateConflict,
  validateRentalDateRange,
} from '../lib/inventory/bookingDates.js'
import { formatKsh } from '../lib/format.js'
import PublicLayout from '../components/layouts/PublicLayout.jsx'
import VehicleImageTransition from '../components/vehicles/VehicleImageTransition.jsx'
import './PublicInventoryPage.css'

const emptyRequest = {
  customerName: '',
  customerEmail: '',
  phone: '',
  startDate: '',
  endDate: '',
  message: '',
}

function PublicVehiclePage() {
  const { type, id } = useParams()
  const {
    bookings,
    createRentalRequest,
    dealers,
    isLoading,
    isReady,
    rentalFleet,
    salesListings,
  } = useInventory()
  const [request, setRequest] = useState(emptyRequest)
  const [requestError, setRequestError] = useState('')
  const [requestSubmitted, setRequestSubmitted] = useState(false)
  const [isRequestSaving, setIsRequestSaving] = useState(false)
  const isSales = type === 'sales'
  const vehicle =
    type !== 'sales' && type !== 'rentals'
      ? undefined
      : isSales
        ? salesListings.find(
            (item) =>
              item.id === id &&
              item.status === 'published',
          )
        : rentalFleet.find(
            (item) =>
              item.id === id &&
              item.publicationStatus === 'published',
          )
  const browsePath = `/vehicles/${type}`

  const updateRequest = (event) => {
    const { name, value } = event.target
    setRequest((current) => ({ ...current, [name]: value }))
    setRequestError('')
    setRequestSubmitted(false)
  }

  const handleRequestSubmit = async (event) => {
    event.preventDefault()
    setRequestError('')
    setRequestSubmitted(false)

    const dateError = validateRentalDateRange(
      request.startDate,
      request.endDate,
    )
    if (dateError) {
      setRequestError(dateError)
      return
    }
    if (!request.customerEmail.trim() && !request.phone.trim()) {
      setRequestError('Add an email address or phone number.')
      return
    }

    const candidate = {
      rentalId: vehicle.id,
      startDate: request.startDate,
      endDate: request.endDate,
    }
    if (hasApprovedDateConflict(bookings, candidate)) {
      setRequestError('Those dates overlap an approved date request. Choose different dates.')
      return
    }

    setIsRequestSaving(true)
    try {
      const result = await createRentalRequest({
        ...candidate,
        vehicleName: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
        customerName: request.customerName.trim(),
        customerEmail: request.customerEmail.trim(),
        phone: request.phone.trim(),
        message: request.message.trim(),
      })
      if (!result.ok) {
        setRequestError(result.reason)
        return
      }

      setRequestSubmitted(true)
      setRequest(emptyRequest)
    } catch (error) {
      setRequestError(error.message)
    } finally {
      setIsRequestSaving(false)
    }
  }

  if (isLoading) {
    return (
      <PublicLayout>
        <section className="public-inventory__empty" role="status">
          Loading vehicle details…
        </section>
      </PublicLayout>
    )
  }

  if (!isReady) {
    return (
      <PublicLayout>
        <section className="public-inventory__empty" role="alert">
          <h1>Vehicle records are unavailable</h1>
          <p>Vehicle information could not be loaded.</p>
        </section>
      </PublicLayout>
    )
  }

  if (!vehicle) {
    return (
      <PublicLayout>
        <section className="public-inventory__empty">
          <h1>Vehicle not found</h1>
          <p>This vehicle is not currently published.</p>
          <Link className="public-inventory__button" to={browsePath}>
            Back to {isSales ? 'vehicles for sale' : 'rental vehicles'}
          </Link>
        </section>
      </PublicLayout>
    )
  }

  const name = `${vehicle.year} ${vehicle.make} ${vehicle.model}`
  const availability = vehicle.availabilityStatus
  const dealer = dealers.find(
    (item) => item.id === vehicle.dealerId,
  )
  const today = getLocalDateString()
  const fields = (
    isSales
      ? [
        ['Price', vehicle.priceKES ? formatKsh(vehicle.priceKES) : 'Request a Quote'],
        ...(vehicle.mileage != null
          ? [['Mileage', `${vehicle.mileage} km`]]
          : []),
        ['Transmission', vehicle.transmission],
        ['Fuel type', vehicle.fuelType],
        ['Engine', vehicle.engine],
        ['Seating', vehicle.seats],
        ['Body type', vehicle.bodyType],
        ['Colour', vehicle.colour],
        ['Condition', vehicle.condition],
        [
          'Seller',
          vehicle.ownerType === 'dealer'
            ? dealer?.name ?? 'Independent dealer'
            : 'Al Masar',
        ],
      ]
      : [
        ['Daily rate', vehicle.dailyRateKES != null && vehicle.dailyRateKES !== '' ? formatKsh(vehicle.dailyRateKES) : 'Request a Quote'],
        ['Weekly rate', vehicle.weeklyRateKES != null && vehicle.weeklyRateKES !== '' ? formatKsh(vehicle.weeklyRateKES) : 'Request a Quote'],
        ['Monthly rate', vehicle.monthlyRateKES != null && vehicle.monthlyRateKES !== '' ? formatKsh(vehicle.monthlyRateKES) : 'Request a Quote'],
        ['Availability', availability],
        ['Engine', vehicle.engine],
        ['Transmission', vehicle.transmission],
        ['Fuel type', vehicle.fuelType],
        ['Seating', vehicle.seats],
      ]
  ).filter(([, value]) => value != null && value !== '')

  return (
    <PublicLayout>
      <article className="public-vehicle-detail">
        <Link className="public-inventory__back" to={browsePath}>
          Back to {isSales ? 'vehicles for sale' : 'rental vehicles'}
        </Link>
        <header className="public-vehicle-detail__header">
          <div>
            <h1>{name}</h1>
            <p>{isSales ? 'Vehicle for sale' : 'Vehicle for hire'}</p>
          </div>
          <strong className="public-vehicle-detail__price">
            {isSales
              ? vehicle.priceKES != null
                ? formatKsh(vehicle.priceKES)
                : 'Request a Quote'
              : vehicle.dailyRateKES != null && vehicle.dailyRateKES !== ''
                ? `${formatKsh(vehicle.dailyRateKES)} / day`
                : 'Request a Quote'}
          </strong>
        </header>

        {vehicle.images?.length > 0 ? (
          <div className="public-vehicle-detail__image">
            <VehicleImageTransition vehicle={{ name, images: vehicle.images }} />
          </div>
        ) : (
          <div className="public-vehicle-detail__no-image">
            Photograph not available
          </div>
        )}

        <dl className="public-vehicle-detail__facts">
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value || '—'}</dd>
            </div>
          ))}
        </dl>

        {vehicle.description && (
          <section className="public-vehicle-detail__description">
            <h2>Vehicle details</h2>
            <p>{vehicle.description}</p>
          </section>
        )}

        {!isSales && availability !== 'available' && (
          <p className="public-vehicle-detail__notice">
            This vehicle is currently marked as{' '}
            {availability === 'maintenance' ? 'under maintenance' : availability}.
            Date requests are not available.
          </p>
        )}

        {isSales && (
          <Link className="public-inventory__button" to="/#contact">
            Enquire about this vehicle
          </Link>
        )}

        {!isSales && availability === 'available' && (
          <section
            aria-labelledby="rental-request-heading"
            className="rental-request"
          >
            <div className="rental-request__intro">
              <h2 id="rental-request-heading">Request rental dates</h2>
              <p>
                Requests are saved on this device only. They are not sent to
                Al Masar, do not reserve a vehicle and do not process payment.
              </p>
            </div>
            {requestSubmitted && (
              <p className="rental-request__success" role="status">
                Your request is saved on this device. It has not been sent to
                Al Masar or confirmed as a booking.
              </p>
            )}
            <form className="rental-request__form" onSubmit={handleRequestSubmit}>
              <div className="rental-request__fields">
                <div className="admin-field">
                  <label htmlFor="request-customer-name">Your name</label>
                  <input
                    autoComplete="name"
                    className="admin-input"
                    id="request-customer-name"
                    name="customerName"
                    onChange={updateRequest}
                    required
                    value={request.customerName}
                  />
                </div>
                <div className="admin-field">
                  <label htmlFor="request-customer-email">Email (or phone)</label>
                  <input
                    autoComplete="email"
                    className="admin-input"
                    id="request-customer-email"
                    name="customerEmail"
                    onChange={updateRequest}
                    type="email"
                    value={request.customerEmail}
                  />
                </div>
                <div className="admin-field">
                  <label htmlFor="request-customer-phone">Phone (or email)</label>
                  <input
                    autoComplete="tel"
                    className="admin-input"
                    id="request-customer-phone"
                    name="phone"
                    onChange={updateRequest}
                    type="tel"
                    value={request.phone}
                  />
                </div>
                <div className="admin-field">
                  <label htmlFor="request-start-date">Pick-up date</label>
                  <input
                    className="admin-input"
                    id="request-start-date"
                    min={today}
                    name="startDate"
                    onChange={updateRequest}
                    required
                    type="date"
                    value={request.startDate}
                  />
                </div>
                <div className="admin-field">
                  <label htmlFor="request-end-date">Return date</label>
                  <input
                    className="admin-input"
                    id="request-end-date"
                    min={request.startDate || today}
                    name="endDate"
                    onChange={updateRequest}
                    required
                    type="date"
                    value={request.endDate}
                  />
                </div>
                <div className="admin-field rental-request__message">
                  <label htmlFor="request-message">Note (optional)</label>
                  <textarea
                    className="admin-textarea"
                    id="request-message"
                    name="message"
                    onChange={updateRequest}
                    value={request.message}
                  />
                </div>
              </div>
              {requestError && (
                <p className="admin-form-error" role="alert">
                  {requestError}
                </p>
              )}
              <button
                className="public-inventory__button"
                disabled={isRequestSaving}
                type="submit"
              >
                {isRequestSaving ? 'Saving request…' : 'Send date request'}
              </button>
            </form>
          </section>
        )}
      </article>
    </PublicLayout>
  )
}

export default PublicVehiclePage
