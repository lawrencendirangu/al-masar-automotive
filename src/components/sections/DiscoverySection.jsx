import { useMemo } from 'react'
import { useInventory } from '../../data/useInventory.js'
import ActionLink from '../ui/ActionLink.jsx'
import VehicleImageTransition from '../vehicles/VehicleImageTransition.jsx'

const services = [
  {
    id: 'sales',
    title: 'Vehicle sales',
    description: 'Explore vehicles for sale through Al Masar and independent dealers.',
    primaryAction: 'Browse inventory',
    primaryHref: '/vehicles/sales',
    action: 'Enquire about purchasing',
    mailSubject: 'Vehicle purchase enquiry',
    theme: 'sales',
  },
  {
    id: 'rentals',
    title: 'Car rentals',
    description: 'Find a vehicle for your next journey.',
    primaryAction: 'Explore available rentals',
    primaryHref: '/vehicles/rentals',
    action: 'Enquire about hiring',
    mailSubject: 'Car hire enquiry',
    theme: 'rentals',
  },
]

function getFeaturedSlides(records, isSales, collection) {
  return records
    .filter((record) =>
      isSales
        ? record.status === 'published'
        : record.publicationStatus === 'published',
    )
    .filter((record) => record.images?.length)
    .sort(
      (a, b) =>
        (a.sortIndex ?? Number.MAX_SAFE_INTEGER) -
        (b.sortIndex ?? Number.MAX_SAFE_INTEGER),
    )
    .slice(0, 3)
    .map((record) => ({
      ...record.images[0],
      vehicleName: `${record.year} ${record.make} ${record.model}`,
      href: `/vehicles/${collection}/${record.id}`,
    }))
}

function DiscoverySection() {
  const { isLoading, isReady, rentalFleet, salesListings } =
    useInventory()
  const salesSlides = useMemo(
    () => getFeaturedSlides(salesListings, true, 'sales'),
    [salesListings],
  )
  const rentalSlides = useMemo(
    () => getFeaturedSlides(rentalFleet, false, 'rentals'),
    [rentalFleet],
  )

  return (
    <section aria-labelledby="services-heading" className="discovery" id="services">
      <div className="discovery__inner">
        <div className="section-intro">
          <h2 className="section-intro__heading" id="services-heading">
            Choose how you move.
          </h2>
          <p className="section-intro__copy">
            Browse vehicles for sale or find a rental suited to your plans.
          </p>
        </div>

        <div className="discovery__grid">
          {services.map((service) => {
            const slides = service.id === 'sales' ? salesSlides : rentalSlides

            return (
              <article
                aria-labelledby={`${service.id}-heading`}
                className={`service-panel service-panel--${service.theme}`}
                id={service.id}
                key={service.id}
              >
                <div
                  aria-label={`${service.title} featured vehicle carousel`}
                  className="service-panel__vehicles"
                  role="group"
                >
                  {isLoading ? (
                    <p className="service-panel__inventory-state" role="status">
                      Loading vehicles…
                    </p>
                  ) : !isReady ? (
                    <p className="service-panel__inventory-state" role="alert">
                      Vehicle information is temporarily unavailable.
                    </p>
                  ) : slides.length === 0 ? (
                    <p className="service-panel__inventory-state">
                      No vehicles with photographs are currently listed. Contact us to discuss your requirements.
                    </p>
                  ) : (
                    <VehicleImageTransition
                      vehicle={{ name: service.title, images: slides }}
                    />
                  )}
                </div>
                <div className="service-panel__body">
                  <h3 id={`${service.id}-heading`}>{service.title}</h3>
                  <p>{service.description}</p>
                  <div className="service-panel__actions">
                    <ActionLink
                      href={service.primaryHref}
                      variant={service.theme === 'rentals' ? 'light' : 'dark'}
                    >
                      {service.primaryAction}
                    </ActionLink>
                    <ActionLink
                      href={`mailto:contact@getalmasar.com?subject=${encodeURIComponent(service.mailSubject)}`}
                      variant={service.theme === 'rentals' ? 'outline' : 'text'}
                    >
                      {service.action}
                    </ActionLink>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default DiscoverySection
