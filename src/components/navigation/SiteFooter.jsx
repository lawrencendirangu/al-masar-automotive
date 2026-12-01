import { Link } from 'react-router-dom'

function SiteFooter() {
  return (
    <footer className="site-footer">
      <a aria-label="Al Masar Automotive home" className="wordmark" href="#home">
        <span className="wordmark__name">AL MASAR</span>
        <span className="wordmark__descriptor">AUTOMOTIVE</span>
      </a>
      <p>© Al Masar Automotive</p>
      <div className="site-footer__links">
        <Link className="site-footer__admin" to="/admin/login">
          Fleet manager
        </Link>
        <a className="site-footer__top" href="#home">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  )
}

export default SiteFooter
