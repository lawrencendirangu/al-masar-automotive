import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import ActionLink from '../ui/ActionLink.jsx'

const navigation = [
  { label: 'Home', href: '/', route: true },
  { label: 'Buy a Car', href: '/vehicles/sales', route: true },
  { label: 'Rent a Car', href: '/vehicles/rentals', route: true },
  { label: 'About', href: '/#about', route: false },
  { label: 'Contact', href: '/#contact', route: false },
]

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return undefined

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [menuOpen])

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a
          aria-label="Al Masar Automotive home"
          className="wordmark"
          href="#home"
          onClick={closeMenu}
        >
          <span className="wordmark__name">AL MASAR</span>
          <span className="wordmark__descriptor">AUTOMOTIVE</span>
        </a>

        <nav aria-label="Main navigation" className="site-nav">
          {navigation.map((item) => (
            item.route ? (
              <Link className="site-nav__link" to={item.href} key={item.label}>
                {item.label}
              </Link>
            ) : (
              <a className="site-nav__link" href={item.href} key={item.label}>
                {item.label}
              </a>
            )
          ))}
        </nav>

        <div className="site-header__actions">
          <Link className="site-header__owner" to="/admin/login">
            Owner / Admin
          </Link>
          <ActionLink
            className="site-header__enquiry"
            href="#contact"
            variant="dark"
          >
            <span className="site-header__enquiry-long">Make an enquiry</span>
            <span className="site-header__enquiry-short">Enquire</span>
          </ActionLink>
          <button
            aria-controls="mobile-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            ref={menuButtonRef}
            type="button"
          >
            {menuOpen ? (
              <X aria-hidden="true" size={22} strokeWidth={1.6} />
            ) : (
              <Menu aria-hidden="true" size={22} strokeWidth={1.6} />
            )}
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="mobile-nav"
        hidden={!menuOpen}
        id="mobile-navigation"
      >
        {navigation.map((item) => (
          item.route ? (
            <Link to={item.href} key={item.label} onClick={closeMenu}>
              {item.label}
              <ArrowUpRight aria-hidden="true" size={17} strokeWidth={1.7} />
            </Link>
          ) : (
            <a href={item.href} key={item.label} onClick={closeMenu}>
              {item.label}
              <ArrowUpRight aria-hidden="true" size={17} strokeWidth={1.7} />
            </a>
          )
        ))}
        <Link className="mobile-nav__owner" to="/admin/login" onClick={closeMenu}>
          Owner / Admin
          <ArrowUpRight aria-hidden="true" size={17} strokeWidth={1.7} />
        </Link>
        <ActionLink
          href="#contact"
          onClick={closeMenu}
          variant="dark"
        >
          Make an enquiry
        </ActionLink>
      </nav>
    </header>
  )
}

export default SiteHeader
