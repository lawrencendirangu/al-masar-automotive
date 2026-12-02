import ActionLink from '../ui/ActionLink.jsx'

function AboutSection() {
  return (
    <section aria-labelledby="about-heading" className="about" id="about">
      <div className="about__inner">
        <h2 id="about-heading">
          Vehicle sales and premium rentals, under one roof.
        </h2>
        <div className="about__details">
          <p className="about__lead">
            Al Masar Automotive brings vehicle sales and premium vehicle rental
            services together under one brand.
          </p>
          <p>
            Our aim is to make discovering, purchasing and hiring a vehicle a
            straightforward, considered experience, supported by clear
            information and convenient enquiries.
          </p>
          <ul aria-label="Our approach" className="about__principles">
            <li>Curated vehicle selection</li>
            <li>Clear vehicle information</li>
            <li>Customer-focused service</li>
            <li>Premium rental experiences</li>
          </ul>
          <ActionLink href="#contact" variant="dark">
            Talk to our team
          </ActionLink>
        </div>
      </div>
    </section>
  )
}

export default AboutSection
