import AboutSection from '../components/sections/AboutSection.jsx'
import ContactSection from '../components/sections/ContactSection.jsx'
import DiscoverySection from '../components/sections/DiscoverySection.jsx'
import HeroSection from '../components/sections/HeroSection.jsx'
import PublicLayout from '../components/layouts/PublicLayout.jsx'
import './HomePage.css'

function HomePage() {
  return (
    <PublicLayout>
      <HeroSection />
      <DiscoverySection />
      <AboutSection />
      <ContactSection />
    </PublicLayout>
  )
}

export default HomePage
