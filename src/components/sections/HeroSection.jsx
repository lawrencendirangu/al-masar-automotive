import { useEffect, useRef, useState } from 'react'
import heroVideo from '../../assets/hero-video.mp4'
import heroPoster from '../../assets/hero-video-poster.jpg'
import ActionLink from '../ui/ActionLink.jsx'

function HeroSection() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [videoFailed, setVideoFailed] = useState(false)
  const videoRef = useRef(null)

  useEffect(() => {
    const motionPreference = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )
    const updateMotionPreference = (event) => {
      setPrefersReducedMotion(event.matches)
    }

    motionPreference.addEventListener('change', updateMotionPreference)
    return () =>
      motionPreference.removeEventListener('change', updateMotionPreference)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const playVideo = () => {
      video.play().catch((error) => {
        if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
          console.error('Hero video playback failed.', error)
        }
      })
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !document.hidden) {
        playVideo()
      } else {
        video.pause()
      }
    })
    const pauseWhenHidden = () => {
      if (document.hidden) {
        video.pause()
      } else {
        const bounds = video.getBoundingClientRect()
        if (bounds.bottom > 0 && bounds.top < window.innerHeight) playVideo()
      }
    }

    observer.observe(video)
    document.addEventListener('visibilitychange', pauseWhenHidden)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', pauseWhenHidden)
      video.pause()
    }
  }, [prefersReducedMotion, videoFailed])

  const handleVideoError = () => {
    console.error('Hero video could not load; showing its poster image.')
    setVideoFailed(true)
  }

  return (
    <section aria-labelledby="hero-heading" className="hero">
      <div className="hero__copy">
        <h1 className="hero__heading" id="hero-heading">
          Find the right car.
          <br />
          Make the right move.
        </h1>
        <p className="hero__description">
          Whether you're looking to purchase your next vehicle or find a car
          to rent, discover carefully selected automotive options through Al
          Masar.
        </p>
        <p className="hero__location">Nairobi, Kenya</p>
        <div className="hero__actions">
          <ActionLink href="/vehicles/sales" variant="light">
            Explore vehicles for sale
          </ActionLink>
          <ActionLink href="/vehicles/rentals" variant="outline">
            Explore car rentals
          </ActionLink>
        </div>
      </div>
      <figure className="hero__visual">
        <img
          alt=""
          aria-hidden="true"
          className="hero__image"
          fetchPriority="high"
          src={heroPoster}
        />
        {!prefersReducedMotion && !videoFailed && (
          <video
            aria-hidden="true"
            autoPlay
            className="hero__video"
            loop
            muted
            onError={handleVideoError}
            playsInline
            poster={heroPoster}
            preload="metadata"
            ref={videoRef}
          >
            <source src={heroVideo} type="video/mp4" />
          </video>
        )}
        <figcaption className="hero__caption">
          Representative footage, not a current vehicle listing. Location
          unverified.
        </figcaption>
      </figure>
    </section>
  )
}

export default HeroSection
