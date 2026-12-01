import { Link } from 'react-router-dom'
import { ArrowRight, Plane, CalendarDays, PartyPopper, BriefcaseBusiness } from 'lucide-react'
import { useInventory } from '../data/useInventory.js'
import PublicLayout from '../components/layouts/PublicLayout.jsx'
import VehicleImageTransition from '../components/vehicles/VehicleImageTransition.jsx'
import './RentalExperiencePage.css'

const services = [
  {
    title: 'Premium car hire',
    headline: 'Arrive in comfort. Travel in distinction.',
    description:
      'A considered collection of luxury SUVs and executive vehicles for weekend escapes, business engagements and exceptional everyday journeys.',
    Icon: BriefcaseBusiness,
  },
  {
    title: 'Airport & executive transfers',
    headline: 'A better arrival begins before you land.',
    description:
      'Executive transport for airport pickups and important engagements, with chauffeur arrangements, flight coordination and personalised meet-and-assist subject to availability.',
    Icon: Plane,
  },
  {
    title: 'Wedding transportation',
    headline: 'Make your entrance unforgettable.',
    description:
      'Elegant vehicles for the couple and their guests, with coordinated arrivals and a premium journey designed around the occasion.',
    Icon: PartyPopper,
  },
  {
    title: 'Events & special occasions',
    headline: 'Exceptional journeys for exceptional occasions.',
    description:
      'Executive saloons, luxury SUVs and spacious passenger vehicles for corporate functions, private celebrations and VIP appearances.',
    Icon: CalendarDays,
  },
]

function RentalExperiencePage() {
  const { isLoading, isReady, rentalFleet } = useInventory()
  const fleet = rentalFleet
    .filter((vehicle) => vehicle.publicationStatus === 'published')
    .sort((a, b) => (a.sortIndex ?? 0) - (b.sortIndex ?? 0))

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
          <p>Rental services</p>
          <h2 id="rental-services-heading">Every journey, considered.</h2>
        </div>
        <div className="rental-services__grid">
          {services.map(({ description, headline, Icon, title }, index) => (
            <article className={`rental-service rental-service--${index + 1}`} key={title}>
              <Icon aria-hidden="true" size={24} strokeWidth={1.5} />
              <p>{title}</p>
              <h3>{headline}</h3>
              <p>{description}</p>
              <a href="#rental-enquiry">
                Enquire
                <ArrowRight aria-hidden="true" size={16} />
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="rental-fleet" id="rental-fleet" aria-labelledby="rental-fleet-heading">
        <div className="rental-section-heading rental-section-heading--light">
          <p>Explore our fleet</p>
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
                    <p>{vehicle.engine} · {vehicle.seats}</p>
                    <h3><Link to={detailPath}>{name}</Link></h3>
                    <div>
                      <span>Request a Quote</span>
                      <Link aria-label={`View ${name}`} to={detailPath}>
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
          <p>How it works</p>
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
          <p>Airport & executive</p>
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
          <p>Weddings & celebrations</p>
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
