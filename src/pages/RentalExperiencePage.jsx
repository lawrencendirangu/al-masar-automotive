import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useInventory } from '../data/useInventory.js'
import { formatKsh } from '../lib/format.js'
import PublicLayout from '../components/layouts/PublicLayout.jsx'
import VehicleImageTransition from '../components/vehicles/VehicleImageTransition.jsx'
import './RentalExperiencePage.css'

const services = [
  {
    title: 'Premium car hire',
    description:
      'Discover a carefully selected collection of premium vehicles for business travel, personal journeys and special occasions. Enjoy comfort, style and a refined driving experience with Al Masar.',
    imageId: 'demo-rental-toyota-alphard-2022',
  },
  {
    title: 'Airport & executive transfers',
    description:
      'Arrive with confidence. Our airport and executive transfer services are designed to make your journey smooth and comfortable, with professional coordination and priority meet-and-assist arrangements at Jomo Kenyatta International Airport (JKIA), subject to availability.',
    imageId: 'demo-rental-mercedes-e350-2022',
  },
  {
    title: 'Weddings & events',
    description:
      'Make every arrival memorable. Our collection of premium vehicles adds elegance and distinction to weddings, celebrations, corporate occasions and special events.',
    imageId: 'demo-rental-toyota-vellfire-2016',
  },
]

function RentalExperiencePage() {
  const { isLoading, isReady, rentalFleet } = useInventory()
  const fleet = rentalFleet
    .filter((vehicle) => vehicle.publicationStatus === 'published')
    .sort((a, b) => (a.sortIndex ?? 0) - (b.sortIndex ?? 0))
  const rentalById = new Map(rentalFleet.map((vehicle) => [vehicle.id, vehicle]))

  return (
    <PublicLayout>
      <section className="rental-hero" aria-labelledby="rental-hero-heading">
        <div className="rental-hero__copy">
          <p className="rental-hero__kicker">Al Masar Automotive</p>
          <h1 id="rental-hero-heading">Move beautifully.<br />Arrive prepared.</h1>
          <p>
            Premium vehicle hire for Nairobi and onward journeys, shaped around
            comfort, occasion and a considered level of service.
          </p>
          <a className="rental-hero__action" href="#rental-fleet">
            Explore our fleet
            <ArrowRight aria-hidden="true" size={18} />
          </a>
        </div>
        <div className="rental-hero__visual" aria-label="Premium rental vehicles">
          {fleet[0]?.images?.length ? (
            <VehicleImageTransition
              vehicle={{
                name: `${fleet[0].year} ${fleet[0].make} ${fleet[0].model}`,
                images: fleet[0].images,
              }}
            />
          ) : (
            <div className="rental-hero__placeholder">
              Premium vehicle collection
            </div>
          )}
        </div>
      </section>

      <section className="rental-services" aria-labelledby="rental-services-heading">
        <div className="rental-section-heading">
          <h2 id="rental-services-heading">Every journey, considered.</h2>
        </div>
        <div className="rental-services__grid">
          {services.map(({ description, imageId, title }, index) => {
            const imageVehicle = rentalById.get(imageId)
            const serviceImage = imageVehicle?.images?.[0]
            const serviceImageAlt = imageVehicle
              ? `${imageVehicle.year} ${imageVehicle.make} ${imageVehicle.model}`
              : ''

            return (
              <article className={`rental-service rental-service--${index + 1}`} key={title}>
                {serviceImage ? (
                  <img
                    alt={serviceImageAlt}
                    className="rental-service__image"
                    loading="lazy"
                    src={serviceImage.src}
                  />
                ) : (
                  <div aria-hidden="true" className="rental-service__image-placeholder" />
                )}
                <div className="rental-service__body">
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <a href="/#contact">
                Enquire
                <ArrowRight aria-hidden="true" size={16} />
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="rental-fleet" id="rental-fleet" aria-labelledby="rental-fleet-heading">
        <div className="rental-section-heading rental-section-heading--light">
          <h2 id="rental-fleet-heading">Luxury for the journey ahead.</h2>
        </div>
        {isLoading ? (
          <p className="rental-fleet__state">Loading vehicle collection…</p>
        ) : !isReady ? (
          <p className="rental-fleet__state">Vehicle information is temporarily unavailable.</p>
        ) : (
          <div className="rental-fleet__grid">
            {fleet.map((vehicle) => {
              const name = `${vehicle.year} ${vehicle.make} ${vehicle.model}`
              const detailPath = `/vehicles/rentals/${vehicle.id}`
              return (
                <article className="rental-fleet-card" key={vehicle.id}>
                  {vehicle.images?.length ? (
                    <VehicleImageTransition vehicle={{ name, images: vehicle.images }} />
                  ) : (
                    <div className="rental-fleet-card__placeholder">
                      <span>Photograph to be supplied</span>
                    </div>
                  )}
                  <div className="rental-fleet-card__body">
                    <div className="rental-fleet-card__title">
                      <h3><Link to={detailPath}>{name}</Link></h3>
                      <span className={`rental-fleet-card__availability rental-fleet-card__availability--${vehicle.availabilityStatus}`}>
                        {vehicle.availabilityStatus === 'maintenance'
                          ? 'Under maintenance'
                          : vehicle.availabilityStatus}
                      </span>
                    </div>
                    <dl className="rental-fleet-card__specs">
                      {[
                        ['Engine', vehicle.engine],
                        ['Fuel', vehicle.fuelType],
                        ['Transmission', vehicle.transmission],
                        ['Seats', vehicle.seats],
                      ]
                        .filter(([, value]) => value != null && value !== '')
                        .map(([label, value]) => (
                          <div key={label}>
                            <dt>{label}</dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                    </dl>
                    <dl className="rental-fleet-card__rates">
                      {[
                        ['Daily', vehicle.dailyRateKES],
                        ['Weekly', vehicle.weeklyRateKES],
                        ['Monthly', vehicle.monthlyRateKES],
                      ].map(([label, rate]) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{rate != null && rate !== '' ? formatKsh(rate) : 'Request a Quote'}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="rental-fleet-card__action">
                      <Link to={detailPath}>
                        View rental details
                        <ArrowRight aria-hidden="true" size={18} />
                      </Link>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section className="rental-process" aria-labelledby="rental-process-heading">
        <div className="rental-section-heading">
          <h2 id="rental-process-heading">A simple path to your next journey.</h2>
        </div>
        <ol className="rental-process__steps">
          <li><span>01</span><h3>Choose your vehicle</h3><p>Explore the fleet and identify the vehicle suited to your occasion.</p></li>
          <li><span>02</span><h3>Send a request</h3><p>Share your dates, destination and preferred level of service.</p></li>
          <li><span>03</span><h3>Confirm the details</h3><p>Al Masar can confirm availability, terms and any chauffeur arrangement directly.</p></li>
        </ol>
      </section>

      <section className="rental-editorial rental-editorial--airport" id="rental-enquiry">
        <div>
          <h2>Arrive with time to spare.</h2>
          <p>
            From Jomo Kenyatta International Airport to your next engagement,
            plan a polished transfer around your schedule.
          </p>
          <a href="/#contact">Enquire about a transfer</a>
        </div>
      </section>

      <section className="rental-editorial rental-editorial--occasion">
        <div>
          <h2>Every entrance should feel considered.</h2>
          <p>
            Coordinate the couple, guests and event programme with a vehicle
            selection tailored to the occasion.
          </p>
          <a href="/#contact">Plan an occasion</a>
        </div>
      </section>
    </PublicLayout>
  )
}

export default RentalExperiencePage
