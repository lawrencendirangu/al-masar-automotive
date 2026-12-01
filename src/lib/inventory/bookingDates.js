export function getLocalDateString(date = new Date()) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return localDate.toISOString().slice(0, 10)
}

function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return false
  const parsed = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

export function validateRentalDateRange(startDate, endDate, today = getLocalDateString()) {
  if (!isCalendarDate(startDate) || !isCalendarDate(endDate)) {
    return 'Choose valid pick-up and return dates.'
  }
  if (startDate < today) return 'Pick-up date cannot be in the past.'
  if (endDate < startDate) return 'Return date must be on or after pick-up.'
  return null
}

export function hasApprovedDateConflict(bookings, candidate) {
  return bookings.some(
    (booking) =>
      booking.id !== candidate.id &&
      booking.rentalId === candidate.rentalId &&
      booking.status === 'approved' &&
      candidate.startDate <= booking.endDate &&
      candidate.endDate >= booking.startDate,
  )
}

export function formatRentalDate(date) {
  if (!isCalendarDate(date)) return '—'
  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00.000Z`))
}
