import { Link, useParams } from 'react-router-dom'
import { useInventory } from '../data/useInventory.js'
import { formatKsh } from '../lib/format.js'
import PublicLayout from '../components/layouts/PublicLayout.jsx'
import VehicleImageTransition from '../components/vehicles/VehicleImageTransition.jsx'
import RentalExperiencePage from './RentalExperiencePage.jsx'
import './PublicInventoryPage.css'

function PublicInventoryPage() {
  const { type } = useParams()
  const { dealers, isLoading, isReady, rentalFleet, salesListings } =
    useInventory()
  const isSales = type === 'sales'
  const validType = type === 'sales' || type === 'rentals'
  const title = isSales ? 'Vehicles for sale' : 'Vehicles for hire'

  if (type === 'rentals') {
    return <RentalExperiencePage />
  }

  const vehicles = !validType
    ? []
    : isSales
    ? salesListings.filter((vehicle) => vehicle.status === 'published')
    : rentalFleet.filter(
        (vehicle) => vehicle.publicationStatus === 'published',
      )

  return (
    <PublicLayout>
      <section aria-labelledby="public-inventory-heading" className="public-inventory">
        <div className="public-inventory__intro">
          <Link className="public-inventory__back" to="/">
            Al Masar Automotive
          </Link>
          <h1 id="public-inventory-heading">{title}</h1>
          <p>
            {isSales
              ? 'Browse vehicles for sale through Al Masar and independent dealers.'
              : 'Explore rental vehicles for your next journey.'}
          </p>
        </div>

        {isLoading ? (
          <div className="public-inventory__empty" role="status">
            Loading vehicles…
          </div>
        ) : !isReady ? (
          <div className="public-inventory__empty" role="alert">
            <h2>Vehicle records are unavailable</h2>
            <p>Vehicle information could not be loaded.</p>
          </div>
        ) : !validType ? (
          <div className="public-inventory__empty">
            <h2>Collection not found</h2>
            <p>Choose sales or rentals from the public website.</p>
            <Link className="public-inventory__button" to="/">
              Return to Al Masar
            </Link>
          </div>
        ) : vehicles.length === 0 ? (
          <div className="public-inventory__empty">
            <h2>No vehicles currently listed</h2>
            <p>
              Contact us to discuss your {isSales ? 'vehicle purchase' : 'rental'} requirements.
            </p>
            <Link className="public-inventory__button" to="/#contact">
              Contact Al Masar
            </Link>
          </div>
        ) : (
          <div className="public-inventory__grid">
            {vehicles.map((vehicle) => {
              const availability = vehicle.availabilityStatus
              const vehicleName = `${vehicle.year} ${vehicle.make} ${vehicle.model}`
              const dealer = dealers.find(
                (item) => item.id === vehicle.dealerId,
              )
              const link = `/vehicles/${type}/${vehicle.id}`

              return (
                <article className="public-vehicle" key={vehicle.id}>
                  {vehicle.images?.length ? (
                    <div className="public-vehicle__image">
                      <VehicleImageTransition
                        vehicle={{ name: vehicleName, images: vehicle.images }}
                      />
                    </div>
                  ) : (
                    <div className="public-vehicle__no-image">
                      Photograph not available
                    </div>
                  )}
                  <div className="public-vehicle__body">
                    <div className="public-vehicle__title-row">
                      <h2>
                        <Link to={link}>{vehicleName}</Link>
                      </h2>
                      {!isSales && availability && (
                        <span className="public-vehicle__status">
                          {availability === 'maintenance'
                            ? 'Under maintenance'
                            : availability}
                        </span>
                      )}
                    </div>
                    <dl className="public-vehicle__specs">
                      {[
                        ['Engine', vehicle.engine],
                        ['Transmission', vehicle.transmission],
                        ['Fuel', vehicle.fuelType],
                        ['Seats', vehicle.seats],
                        ...(isSales && vehicle.mileage != null
                          ? [['Mileage', `${vehicle.mileage} km`]]
                          : []),
                      ]
                        .filter(([, value]) => value != null && value !== '')
                        .map(([label, value]) => (
                          <div key={label}>
                            <dt>{label}</dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                    </dl>
                    {isSales && (
                      <p className="public-vehicle__seller">
                        Seller: {vehicle.ownerType === 'dealer' ? dealer?.name ?? 'Independent dealer' : 'Al Masar'}
                      </p>
                    )}
                    <p
                      aria-label={isSales ? 'Selling price' : 'Rental rates'}
                      className={`public-vehicle__price${isSales ? '' : ' public-vehicle__price--rates'}`}
                    >
                      {isSales
                        ? vehicle.priceKES != null
                          ? formatKsh(vehicle.priceKES)
                          : 'Request a Quote'
                        : ['dailyRateKES', 'weeklyRateKES', 'monthlyRateKES'].map(
                            (rateKey, index) => {
                              const label = ['Daily', 'Weekly', 'Monthly'][index]
                              const rate = vehicle[rateKey]
                              return (
                                <span className="public-vehicle__rate" key={rateKey}>
                                  <span>{label}</span>
                                  <strong>
                                    {rate != null && rate !== ''
                                      ? formatKsh(rate)
                                      : 'Request a Quote'}
                                  </strong>
                                </span>
                              )
                            },
                          )}
                    </p>
                    <Link className="public-vehicle__link" to={link}>
                      {isSales ? 'View vehicle details' : 'View rental details'}
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </PublicLayout>
  )
}

export default PublicInventoryPage
