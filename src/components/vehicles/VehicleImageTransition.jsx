import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

const DISPLAY_DURATION_MS = 3500
const TRANSITION_DURATION_SECONDS = 0.9

function VehicleImageTransition({ vehicle }) {
  const { images, name } = vehicle
  const prefersReducedMotion = useReducedMotion()
  const [activeIndex, setActiveIndex] = useState(0)
  const [isAutoPaused, setIsAutoPaused] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [isPageVisible, setIsPageVisible] = useState(() => !document.hidden)
  const [readySources, setReadySources] = useState([])
  const readySourcesRef = useRef(new Set())
  const preloadingSourcesRef = useRef(new Set())
  const activeImage = images[activeIndex]
  const isVehicleCarousel = Boolean(activeImage.vehicleName)
  const previousIndex = (activeIndex - 1 + images.length) % images.length
  const nextIndex = (activeIndex + 1) % images.length
  const previousReady = readySources.includes(images[previousIndex].src)
  const nextReady = readySources.includes(images[nextIndex].src)
  const canAutoAdvance =
    images.length > 1 &&
    !isAutoPaused &&
    !isHovered &&
    !isFocused &&
    !prefersReducedMotion &&
    isPageVisible &&
    nextReady

  const markImageReady = useCallback((src) => {
    if (readySourcesRef.current.has(src)) return

    readySourcesRef.current.add(src)
    setReadySources([...readySourcesRef.current])
  }, [])

  useEffect(() => {
    const updatePageVisibility = () => setIsPageVisible(!document.hidden)

    document.addEventListener('visibilitychange', updatePageVisibility)
    return () =>
      document.removeEventListener('visibilitychange', updatePageVisibility)
  }, [])

  useEffect(() => {
    if (images.length < 2) return undefined

    let cancelled = false
    const loadingSources = preloadingSourcesRef.current
    const adjacentIndices = new Set([previousIndex, nextIndex])
    const preloadedImages = []

    adjacentIndices.forEach((index) => {
      const image = images[index]
      if (
        readySourcesRef.current.has(image.src) ||
        loadingSources.has(image.src)
      ) {
        return
      }

      const preloader = new window.Image()
      loadingSources.add(image.src)
      preloader.onload = () => {
        loadingSources.delete(image.src)
        if (!cancelled) markImageReady(image.src)
      }
      preloader.onerror = () => {
        loadingSources.delete(image.src)
        if (!cancelled) {
          console.error(`Unable to preload an image for ${name}: ${image.src}`)
        }
      }
      preloader.src = image.src
      preloadedImages.push({ image, preloader })
    })

    return () => {
      cancelled = true
      preloadedImages.forEach(({ image, preloader }) => {
        preloader.onload = null
        preloader.onerror = null
        loadingSources.delete(image.src)
      })
    }
  }, [activeIndex, images, markImageReady, name, nextIndex, previousIndex])

  useEffect(() => {
    if (!canAutoAdvance) return undefined

    const timeoutId = window.setTimeout(() => {
      setActiveIndex(nextIndex)
    }, DISPLAY_DURATION_MS)

    return () => window.clearTimeout(timeoutId)
  }, [activeIndex, canAutoAdvance, nextIndex])

  const showImage = (index) => {
    const image = images[index]
    if (!readySourcesRef.current.has(image.src)) return

    setActiveIndex(index)
    setIsAutoPaused(false)
  }

  const motionDuration = prefersReducedMotion
    ? 0
    : TRANSITION_DURATION_SECONDS

  return (
    <div
      aria-label={`${name} photographs`}
      aria-roledescription={images.length > 1 ? 'carousel' : undefined}
      className="vehicle-image-transition"
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsFocused(false)
        }
      }}
      onFocusCapture={() => setIsFocused(true)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role={images.length > 1 ? 'group' : undefined}
    >
      <div className="vehicle-image-transition__stage">
        {images.length > 1 ? (
          <AnimatePresence initial={false} mode="sync">
            <motion.img
              alt={activeImage.alt}
              animate={{ opacity: 1, scale: 1 }}
              className="vehicle-image-transition__image"
              decoding="async"
              exit={{ opacity: 0, scale: 1.008 }}
              initial={{ opacity: 0, scale: 1.018 }}
              key={activeImage.src}
              loading="lazy"
              onError={() => {
                console.error(`Unable to display a vehicle image for ${name}.`)
              }}
              onLoad={() => markImageReady(activeImage.src)}
              src={activeImage.src}
              style={{ objectPosition: activeImage.objectPosition }}
              transition={{
                duration: motionDuration,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </AnimatePresence>
        ) : (
          <img
            alt={activeImage.alt}
            className="vehicle-image-transition__image"
            decoding="async"
            loading="lazy"
            onError={() => {
              console.error(`Unable to display a vehicle image for ${name}.`)
            }}
            onLoad={() => markImageReady(activeImage.src)}
            src={activeImage.src}
            style={{ objectPosition: activeImage.objectPosition }}
          />
        )}
      </div>

      {isVehicleCarousel && (
        <Link
          className="vehicle-image-transition__vehicle-label"
          to={activeImage.href}
        >
          {activeImage.vehicleName}
        </Link>
      )}

      {images.length > 1 && (
        <>
          <span aria-live="off" className="vehicle-image-transition__count">
            {String(activeIndex + 1).padStart(2, '0')} /{' '}
            {String(images.length).padStart(2, '0')}
          </span>
          <div className="vehicle-image-transition__controls">
            <button
              aria-label={
                isVehicleCarousel
                  ? `Previous vehicle in ${name}`
                  : `Previous angle of ${name}`
              }
              className="vehicle-image-transition__button"
              disabled={!previousReady}
              onClick={() => showImage(previousIndex)}
              type="button"
            >
              <ArrowLeft aria-hidden="true" size={18} strokeWidth={1.7} />
            </button>
            <button
              aria-label={
                isVehicleCarousel
                  ? `Next vehicle in ${name}`
                  : `Next angle of ${name}`
              }
              className="vehicle-image-transition__button"
              disabled={!nextReady}
              onClick={() => showImage(nextIndex)}
              type="button"
            >
              <ArrowRight aria-hidden="true" size={18} strokeWidth={1.7} />
            </button>
            <button
              aria-label={
                prefersReducedMotion
                  ? 'Automatic transitions disabled by reduced-motion preference'
                  : isAutoPaused
                    ? 'Resume automatic image transitions'
                    : 'Pause automatic image transitions'
              }
              aria-pressed={isAutoPaused}
              className="vehicle-image-transition__button"
              disabled={prefersReducedMotion}
              onClick={() => setIsAutoPaused((paused) => !paused)}
              type="button"
            >
              {isAutoPaused || prefersReducedMotion ? (
                <Play aria-hidden="true" size={17} strokeWidth={1.7} />
              ) : (
                <Pause aria-hidden="true" size={17} strokeWidth={1.7} />
              )}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default VehicleImageTransition
