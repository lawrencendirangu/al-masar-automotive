import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useInventory } from '../../data/useInventory.js'
import { formatRentalDate } from '../../lib/inventory/bookingDates.js'

function BookingTable() {
  const { bookings, rentalFleet, reviewBooking } = useInventory()
  const [actionError, setActionError] = useState('')
  const [workingId, setWorkingId] = useState('')

  const handleReview = async (booking, status) => {
    setActionError('')
    setWorkingId(booking.id)
    try {
      const result = await reviewBooking(booking.id, status)
      if (!result.ok) setActionError(result.reason)
    } catch (error) {
      setActionError(error.message)
    } finally {
      setWorkingId('')
    }
  }

  const sortedBookings = [...bookings].sort((a, b) =>
    a.startDate.localeCompare(b.startDate),
  )

  if (bookings.length === 0) {
    return (
      <section className="admin-empty-state">
        <h2>No date requests yet</h2>
        <p>
          Customers can request rental dates from a published, available rental
          vehicle. Requests remain pending until an administrator reviews them.
        </p>
        <Link className="admin-button" to="/vehicles/rentals">
          View rental collection
        </Link>
      </section>
    )
  }

  return (
    <section aria-label="Rental date requests" className="admin-panel">
      <div className="admin-panel__header admin-booking-explainer">
        <h2>Rental date requests</h2>
        <p>
          Approval records a decision on this device. Confirm availability,
          terms and payment directly before finalizing a rental.
        </p>
      </div>
      {actionError && (
        <p className="admin-form-error admin-inline-error" role="alert">
          {actionError}
        </p>
      )}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Vehicle / dates</th>
              <th scope="col">Customer</th>
              <th scope="col">Contact</th>
              <th scope="col">Request status</th>
              <th scope="col">Review</th>
            </tr>
          </thead>
          <tbody>
            {sortedBookings.map((booking) => {
              const rental = rentalFleet.find(
                (record) => record.id === booking.rentalId,
              )
              const vehicleName =
                booking.vehicleName ||
                (rental
                  ? `${rental.year} ${rental.make} ${rental.model}`
                  : 'Rental vehicle removed')

              return (
                <tr key={booking.id}>
                  <td>
                    <strong>{vehicleName}</strong>
                    <span className="admin-table__subline">
                      {formatRentalDate(booking.startDate)} –{' '}
                      {formatRentalDate(booking.endDate)}
                    </span>
                    {booking.message && (
                      <span className="admin-table__subline">{booking.message}</span>
                    )}
                  </td>
                  <td>{booking.customerName}</td>
                  <td>
                    {booking.customerEmail || booking.phone || '—'}
                    {booking.customerEmail && booking.phone && (
                      <span className="admin-table__subline">{booking.phone}</span>
                    )}
                  </td>
                  <td>
                    <span className={`admin-badge admin-badge--${booking.status}`}>
                      {booking.status}
                    </span>
                  </td>
                  <td>
                    {booking.status === 'pending' ? (
                      <div className="admin-table__actions">
                        <button
                          className="admin-inline-button admin-inline-button--approve"
                          disabled={workingId === booking.id}
                          onClick={() => handleReview(booking, 'approved')}
                          type="button"
                        >
                          Approve
                        </button>
                        <button
                          className="admin-inline-button"
                          disabled={workingId === booking.id}
                          onClick={() => handleReview(booking, 'declined')}
                          type="button"
                        >
                          Decline
                        </button>
                      </div>
                    ) : (
                      <span className="admin-copy">
                        {booking.status === 'approved'
                          ? 'Date request approved'
                          : 'Request declined'}
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function EnquiryPage() {
  return (
    <section className="admin-empty-state">
      <h2>Customer enquiries</h2>
      <p>
        Customers can contact Al Masar using the phone, email and WhatsApp
        links on the public website. Those messages are handled in the selected
        contact app and are not stored in this workspace.
      </p>
      <Link className="admin-text-link" to="/#contact">
        View contact options
      </Link>
    </section>
  )
}

function RecordsPage({ type }) {
  const isBookings = type === 'bookings'

  return (
    <>
      <header className="admin-page-header">
        <div>
          <h1>{isBookings ? 'Rental requests' : 'Enquiries'}</h1>
          <p>
            {isBookings
              ? 'Review date requests submitted from rental vehicle pages.'
              : 'Review the contact channels available to customers.'}
          </p>
        </div>
      </header>
      {isBookings ? <BookingTable /> : <EnquiryPage />}
    </>
  )
}

export default RecordsPage
