import ActionLink from '../ui/ActionLink.jsx'

function AboutSection() {
  return (
    <section aria-labelledby="about-heading" className="about" id="about">
      <div className="about__inner">
        <h2 id="about-heading">One destination. Two ways forward.</h2>
        <div className="about__details">
          <p>
            Al Masar Automotive brings vehicle sales and rentals together. Tell
            us what you are looking for, and speak directly with our team about
            your next step.
          </p>
          <ActionLink href="#contact" variant="dark">
            Talk to our team
          </ActionLink>
        </div>
      </div>
    </section>
  )
}

export default AboutSection
