import { useEffect, useRef, useState, useCallback } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// ─── Images via Vite glob ─────────────────────────────────────────────────────
const imageModules = import.meta.glob('../fiat_grande_panda/*.png', { eager: true })
const images = Object.entries(imageModules)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .map(([, mod]) => mod.default)

const frameMeta = [
  { label: 'EXTERIOR / FRONT 3/4',    coords: 'X:0234 Y:0891' },
  { label: 'EXTERIOR / SIDE PROFILE', coords: 'X:1048 Y:0445' },
  { label: 'DETAIL / HEADLIGHT',      coords: 'X:0672 Y:1230' },
  { label: 'EXTERIOR / REAR 3/4',     coords: 'X:0890 Y:0334' },
  { label: 'INTERIOR / COCKPIT',      coords: 'X:0120 Y:0760' },
  { label: 'ENVIRONMENT / LIFESTYLE', coords: 'X:0555 Y:1100' },
  { label: 'MOTION / DYNAMIC SHOT',   coords: 'X:0320 Y:0580' },
  { label: 'DETAIL / WHEEL & BRAKE',  coords: 'X:0780 Y:0210' },
  { label: 'EXTERIOR / OVERHEAD',     coords: 'X:0445 Y:1350' },
  { label: 'LIGHTING / GOLDEN HOUR',  coords: 'X:0960 Y:0670' },
  { label: 'DETAIL / GRILLE',         coords: 'X:0130 Y:0990' },
  { label: 'INTERIOR / DASHBOARD',    coords: 'X:0870 Y:0450' },
  { label: 'MOTION / TRACKING',       coords: 'X:0340 Y:1180' },
  { label: 'EXTERIOR / NIGHT SCENE',  coords: 'X:0610 Y:0280' },
  { label: 'DETAIL / TAIL LIGHT',     coords: 'X:0200 Y:0730' },
  { label: 'ENVIRONMENT / URBAN',     coords: 'X:0990 Y:0540' },
  { label: 'FINAL FRAME / HERO SHOT', coords: 'X:0500 Y:1000' },
]

const frames = images.map((src, i) => ({
  id: `FRAME_${String(i + 1).padStart(3, '0')}`,
  src,
  label: frameMeta[i]?.label ?? `SHOT ${i + 1}`,
  coords: frameMeta[i]?.coords ?? `X:0${i}00 Y:0${i}00`,
}))

// ─── Gallery section ──────────────────────────────────────────────────────────
export default function Gallery() {
  const sectionRef   = useRef(null)
  const containerRef = useRef(null)  // the clipping viewport
  const trackRef     = useRef(null)  // the scrolling flex row
  const rafRef       = useRef(null)

  const targetX  = useRef(0)
  const currentX = useRef(0)
  const minX     = useRef(0)
  const isDragging   = useRef(false)
  const dragStartX   = useRef(0)
  const dragStartTarget = useRef(0)
  const isHovering   = useRef(false)

  const [activeIndex, setActiveIndex] = useState(0)
  const [progress, setProgress]       = useState(0)
  const footerTriggered  = useRef(false)
  const headerTriggered  = useRef(false)

  // ─── Clamp helper ──────────────────────────────────────────────────────────
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

  // ─── Compute minX when ready ───────────────────────────────────────────────
  const updateMinX = useCallback(() => {
    if (!containerRef.current || !trackRef.current) return
    minX.current = -(trackRef.current.scrollWidth - containerRef.current.clientWidth)
  }, [])

  // ─── GSAP ticker: smooth lerp every frame ─────────────────────────────────
  useEffect(() => {
    const tick = () => {
      currentX.current += (targetX.current - currentX.current) * 0.09
      gsap.set(trackRef.current, { x: currentX.current })

      // Update active index and progress bar
      if (minX.current < 0) {
        const p = currentX.current / minX.current
        const idx = Math.round(p * (frames.length - 1))
        setActiveIndex(clamp(idx, 0, frames.length - 1))
        setProgress(clamp(p, 0, 1))
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  // ─── Events: wheel + drag + resize ────────────────────────────────────────
  useEffect(() => {
    const container = containerRef.current
    updateMinX()
    window.addEventListener('resize', updateMinX)

    // Wheel: hijack vertical scroll → horizontal gallery movement.
    // When the user reaches the last frame and keeps scrolling → hand off to footer.
    const onWheel = (e) => {
      if (!isHovering.current) return

      const atStart = targetX.current >= -8
      const atEnd   = targetX.current <= minX.current + 8

      // At start + scroll up → smooth scroll back to video section
      if (atStart && e.deltaY < 0 && !headerTriggered.current) {
        headerTriggered.current = true
        isHovering.current = false
        document.getElementById('video-section')?.scrollIntoView({ behavior: 'smooth' })
        return
      }
      if (!atStart) headerTriggered.current = false

      // At end + scroll down → smooth scroll to footer
      if (atEnd && e.deltaY > 0 && !footerTriggered.current) {
        footerTriggered.current = true
        isHovering.current = false
        document.querySelector('footer')?.scrollIntoView({ behavior: 'smooth' })
        return
      }
      if (!atEnd) footerTriggered.current = false

      e.preventDefault()
      targetX.current = clamp(targetX.current - e.deltaY * 1.4, minX.current, 0)
    }
    window.addEventListener('wheel', onWheel, { passive: false })

    // Drag (mouse)
    const onMouseDown = (e) => {
      isDragging.current   = true
      dragStartX.current   = e.clientX
      dragStartTarget.current = targetX.current
      container.style.cursor = 'grabbing'
    }
    const onMouseMove = (e) => {
      if (!isDragging.current) return
      const delta = e.clientX - dragStartX.current
      targetX.current = clamp(dragStartTarget.current + delta, minX.current, 0)
    }
    const onMouseUp = () => {
      if (!isDragging.current) return
      isDragging.current = false
      container.style.cursor = 'grab'
    }

    // Touch (mobile)
    let touchStartX = 0
    let touchStartTarget = 0
    const onTouchStart = (e) => {
      touchStartX = e.touches[0].clientX
      touchStartTarget = targetX.current
    }
    const onTouchMove = (e) => {
      const delta = e.touches[0].clientX - touchStartX
      targetX.current = clamp(touchStartTarget + delta, minX.current, 0)
    }

    const onEnter = () => { isHovering.current = true;  container.style.cursor = 'grab' }
    const onLeave = () => { isHovering.current = false; container.style.cursor = 'default' }

    container.addEventListener('mouseenter', onEnter)
    container.addEventListener('mouseleave', onLeave)
    container.addEventListener('mousedown', onMouseDown)
    container.addEventListener('touchstart', onTouchStart, { passive: true })
    container.addEventListener('touchmove', onTouchMove,  { passive: true })
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup',   onMouseUp)

    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('resize', updateMinX)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      container.removeEventListener('mouseenter', onEnter)
      container.removeEventListener('mouseleave', onLeave)
      container.removeEventListener('mousedown', onMouseDown)
      container.removeEventListener('touchstart', onTouchStart)
      container.removeEventListener('touchmove', onTouchMove)
    }
  }, [updateMinX])

  // ─── GSAP entrance for header ─────────────────────────────────────────────
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.gallery-header',
        { opacity: 0, y: 28 },
        {
          opacity: 1, y: 0, duration: 0.8, ease: 'power2.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 80%', once: true },
        }
      )
      // Staggered reveal: cards fly in from right on entrance
      gsap.fromTo(
        '.gallery-card',
        { opacity: 0, x: 60 },
        {
          opacity: 1, x: 0, duration: 0.7, ease: 'power2.out',
          stagger: 0.06,
          scrollTrigger: { trigger: sectionRef.current, start: 'top 70%', once: true },
        }
      )
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  // ─── Arrow navigation ──────────────────────────────────────────────────────
  const scrollTo = (dir) => {
    if (!trackRef.current || !containerRef.current) return
    const cardW = trackRef.current.scrollWidth / frames.length
    targetX.current = clamp(targetX.current + dir * -cardW, minX.current, 0)
  }

  return (
    <section ref={sectionRef} className="relative py-16 overflow-hidden">
      {/* Blueprint annotations */}
      <div className="absolute top-4 left-6 corner-annotation">SECTION / 02</div>
      <div className="absolute top-4 right-6 corner-annotation text-right">
        TD-AUTO-001 / {frames.length} FRAMES
      </div>

      <div className="max-w-[1600px] mx-auto px-6">
        {/* ── Header ── */}
        <div className="gallery-header flex items-end justify-between mb-8">
          <div>
            <p className="font-mono text-xs tracking-[0.3em] text-yellow-fiat uppercase mb-3">
              / 02 — Process & Frames
            </p>
            <h2 className="font-mono text-2xl sm:text-4xl font-bold text-white leading-tight">
              Cinematic AI Frames
            </h2>
          </div>

          {/* Index counter + arrows */}
          <div className="flex items-center gap-4 flex-shrink-0">
            <span className="font-mono text-sm text-yellow-fiat tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')}
              <span className="text-white/30"> / {String(frames.length).padStart(2, '0')}</span>
            </span>
            <button
              onClick={() => scrollTo(-1)}
              className="border border-white/20 hover:border-yellow-fiat text-white/60 hover:text-yellow-fiat font-mono text-xs px-3 py-2 transition-all duration-200"
              aria-label="Previous"
            >
              ←
            </button>
            <button
              onClick={() => scrollTo(1)}
              className="border border-white/20 hover:border-yellow-fiat text-white/60 hover:text-yellow-fiat font-mono text-xs px-3 py-2 transition-all duration-200"
              aria-label="Next"
            >
              →
            </button>
          </div>
        </div>

        {/* ── Hint label ── */}
        <p className="font-mono text-[10px] text-white/30 tracking-[0.2em] uppercase mb-4">
          ← Scroll or drag to explore
        </p>
      </div>

      {/* ── Horizontal scroll viewport ── */}
      <div
        ref={containerRef}
        className="relative overflow-hidden gallery-viewport"
      >
        {/* Fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to right, #0a0a0a, transparent)' }} />
        <div className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to left, #0a0a0a, transparent)' }} />

        {/* ── Track: all images in a row ── */}
        <div
          ref={trackRef}
          className="flex gap-3 h-full will-change-transform select-none"
          style={{ paddingLeft: '6vw', paddingRight: '6vw' }}
        >
          {frames.map((frame, i) => (
            <div
              key={frame.id}
              className="gallery-card relative flex-shrink-0 h-full overflow-hidden border border-white/10 group transition-all duration-500"
            >
              {/* Image */}
              <img
                src={frame.src}
                alt={frame.label}
                draggable={false}
                className="w-full h-full object-cover brightness-90 group-hover:brightness-105 group-hover:scale-[1.02] transition-all duration-700"
              />

              {/* Bottom gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Frame ID top-left */}
              <div className="absolute top-3 left-4 corner-annotation opacity-50 group-hover:opacity-90 transition-opacity duration-300">
                {frame.id}
              </div>
              {/* Coords top-right */}
              <div className="absolute top-3 right-4 corner-annotation opacity-50 group-hover:opacity-90 transition-opacity duration-300 text-right">
                {frame.coords}
              </div>

              {/* Yellow border on hover */}
              <div className="absolute inset-0 border border-yellow-fiat opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              {/* Hover label */}
              <div className="absolute bottom-0 left-0 right-0 py-3 px-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                <div className="flex items-center gap-2">
                  <div className="crosshair opacity-60 flex-shrink-0" />
                  <p className="font-mono text-xs text-yellow-fiat tracking-[0.2em] uppercase truncate">
                    {frame.label}
                  </p>
                </div>
              </div>

              {/* Active indicator */}
              {i === activeIndex && (
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-yellow-fiat pointer-events-none" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ── Progress bar ── */}
      <div className="max-w-[1600px] mx-auto px-6 mt-4">
        <div className="relative h-px bg-white/10">
          <div
            className="absolute left-0 top-0 h-full bg-yellow-fiat transition-none"
            style={{ width: `${progress * 100}%` }}
          />
          {/* Tick marks */}
          <div className="absolute inset-0 flex justify-between pointer-events-none">
            {frames.map((_, i) => (
              <button
                key={i}
                className="w-px h-2 -mt-0.5 cursor-pointer hover:bg-yellow-fiat transition-colors duration-150"
                style={{ background: i === activeIndex ? '#F8E742' : 'rgba(255,255,255,0.2)' }}
                onClick={() => {
                  targetX.current = clamp(
                    -(i / (frames.length - 1)) * (-minX.current),
                    minX.current,
                    0
                  )
                }}
              />
            ))}
          </div>
        </div>

        {/* Bottom meta */}
        <div className="flex items-center justify-between mt-3">
          <p className="corner-annotation opacity-50">
            {frames[activeIndex]?.label}
          </p>
          <p className="corner-annotation opacity-40">
            {frames.length} FRAMES / FIAT GRANDE PANDA / AI NATIVE / THOUSAND DREAMS
          </p>
        </div>
      </div>
    </section>
  )
}
