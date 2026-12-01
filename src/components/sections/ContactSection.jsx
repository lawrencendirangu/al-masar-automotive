import { Mail, MessageCircle, Phone } from 'lucide-react'

const contactMethods = [
  {
    label: 'Call',
    value: '0181946417',
    href: 'tel:0181946417',
    Icon: Phone,
  },
  {
    label: 'Email',
    value: 'contact@getalmasar.com',
    href: 'mailto:contact@getalmasar.com',
    Icon: Mail,
  },
  {
    label: 'WhatsApp Business',
    value: '+254 756 414 944',
    href: 'https://wa.me/254756414944',
    Icon: MessageCircle,
  },
]

function ContactSection() {
  return (
    <section aria-labelledby="contact-heading" className="contact" id="contact">
      <div className="contact__inner">
        <div className="contact__intro">
          <h2 id="contact-heading">Let’s talk about your next drive.</h2>
          <p>Choose the way you would like to reach Al Masar Automotive.</p>
          <p className="contact__location">Nairobi, Kenya</p>
        </div>

        <div className="contact__methods">
          {contactMethods.map(({ Icon, href, label, value }) => (
            <a
              className="contact-method"
              href={href}
              key={label}
              rel={label === 'WhatsApp Business' ? 'noreferrer' : undefined}
              target={label === 'WhatsApp Business' ? '_blank' : undefined}
            >
              <Icon aria-hidden="true" size={19} strokeWidth={1.6} />
              <span className="contact-method__text">
                <span className="contact-method__label">{label}</span>
                <span className="contact-method__value">{value}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ContactSection
