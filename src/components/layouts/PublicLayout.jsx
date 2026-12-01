import SiteFooter from '../navigation/SiteFooter.jsx'
import SiteHeader from '../navigation/SiteHeader.jsx'

function PublicLayout({ children }) {
  return (
    <>
      <SiteHeader />
      <main id="home">{children}</main>
      <SiteFooter />
    </>
  )
}

export default PublicLayout
