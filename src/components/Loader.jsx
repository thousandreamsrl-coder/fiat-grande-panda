import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import MonogramLogo from '../assets/monogram_thousand.svg'

// ─── Blueprint Loader ────────────────────────────────────────────────────────
// Full-screen entrance animation using the Thousand Dreams monogram.
// Timeline: grid fade → corner annotations → scan line reveal → progress → exit

export default function Loader({ onComplete }) {
  const wrapRef     = useRef(null)
  const scanRef     = useRef(null)
  const logoRef     = useRef(null)
  const progressRef = useRef(null)

  useEffect(() => {
    document.body.style.overflow = 'hidden'

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.to(wrapRef.current, {
          opacity: 0,
          duration: 0.55,
          ease: 'power2.inOut',
          onComplete: () => {
            document.body.style.overflow = ''
            onComplete()
          },
        })
      },
    })

    // ── 1. Grid + border flash in ──
    tl.from('.ld-border', { opacity: 0, duration: 0.4, ease: 'power1.out' })

    // ── 2. Corner annotations stagger ──
    tl.from('.ld-corner', { opacity: 0, y: 6, stagger: 0.08, duration: 0.35 }, '+=0.05')

    // ── 3. Status line appears ──
    tl.from('.ld-status', { opacity: 0, duration: 0.3 }, '-=0.1')

    // ── 4. Scan line sweeps + logo reveals (perfectly synced, linear ease) ──
    tl.fromTo(
      scanRef.current,
      { top: '0%' },
      { top: '100%', duration: 1.9, ease: 'none' },
      '+=0.15'
    )
    tl.fromTo(
      logoRef.current,
      { clipPath: 'inset(0% 0% 100% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.9, ease: 'none' },
      '<'
    )

    // ── 5. Progress bar fills alongside scan ──
    tl.fromTo(
      progressRef.current,
      { scaleX: 0 },
      { scaleX: 1, duration: 1.9, ease: 'none', transformOrigin: 'left center' },
      '<'
    )

    // ── 6. Measurement annotations appear mid-scan ──
    tl.from('.ld-measure', { opacity: 0, stagger: 0.12, duration: 0.3 }, '<0.6')

    // ── 7. "READY" label ──
    tl.from('.ld-ready', { opacity: 0, duration: 0.4 }, '+=0.15')

    // ── 8. Hold before exit ──
    tl.to({}, { duration: 0.45 })

    return () => {
      tl.kill()
      document.body.style.overflow = ''
    }
  }, [onComplete])

  return (
    <div
      ref={wrapRef}
      className="fixed inset-0 z-[200] bg-[#0a0a0a] flex flex-col items-center justify-center overflow-hidden"
    >
      {/* ── Blueprint graph paper grid ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(248,231,66,0.09) 1px, transparent 1px),
            linear-gradient(90deg, rgba(248,231,66,0.09) 1px, transparent 1px),
            linear-gradient(rgba(248,231,66,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(248,231,66,0.04) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px, 80px 80px, 16px 16px, 16px 16px',
        }}
      />

      {/* ── Outer border frame ── */}
      <div className="ld-border absolute inset-6 border border-yellow-fiat/20 pointer-events-none">
        {/* bracket corners */}
        <div className="absolute -top-px -left-px w-5 h-5 border-t border-l border-yellow-fiat/60" />
        <div className="absolute -top-px -right-px w-5 h-5 border-t border-r border-yellow-fiat/60" />
        <div className="absolute -bottom-px -left-px w-5 h-5 border-b border-l border-yellow-fiat/60" />
        <div className="absolute -bottom-px -right-px w-5 h-5 border-b border-r border-yellow-fiat/60" />
      </div>

      {/* ── Corner annotations ── */}
      <div className="ld-corner absolute top-10 left-10 corner-annotation">
        THOUSAND DREAMS STUDIO
      </div>
      <div className="ld-corner absolute top-10 right-10 corner-annotation text-right">
        TD-SYS-INIT / 2026
      </div>
      <div className="ld-corner absolute bottom-10 left-10 corner-annotation">
        AI NATIVE PRODUCTION
      </div>
      <div className="ld-corner absolute bottom-10 right-10 corner-annotation text-right">
        REV.01 / TD-AUTO-001
      </div>

      {/* ── Status (top center) ── */}
      <p className="ld-status corner-annotation absolute top-10 left-1/2 -translate-x-1/2 tracking-[0.3em] bp-cursor">
        SYSTEM INIT
      </p>

      {/* ── Crosshairs at center edges ── */}
      <div className="ld-corner absolute top-1/2 left-10 -translate-y-1/2 crosshair opacity-40" />
      <div className="ld-corner absolute top-1/2 right-10 -translate-y-1/2 crosshair opacity-40" />

      {/* ── Center: logo + scan line ── */}
      <div className="flex flex-col items-center gap-10">

        {/* Logo scan area */}
        <div className="relative" style={{ width: 200, height: 153 }}>
          {/* Measurement lines: left side ticks */}
          <div className="ld-measure absolute -left-8 top-0 bottom-0 hidden sm:flex flex-col justify-between pointer-events-none">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-1">
                <div className="w-3 h-px bg-yellow-fiat/40" />
                <span className="corner-annotation" style={{ fontSize: 7 }}>
                  {String(i * 141).padStart(3, '0')}
                </span>
              </div>
            ))}
          </div>
          {/* Measurement lines: right side */}
          <div className="ld-measure absolute -right-10 top-0 bottom-0 hidden sm:flex flex-col justify-between pointer-events-none">
            {['W:741', 'H:565', 'UNIT', 'PX', 'REF'].map((t) => (
              <div key={t} className="flex items-center gap-1">
                <span className="corner-annotation" style={{ fontSize: 7 }}>{t}</span>
                <div className="w-3 h-px bg-yellow-fiat/40" />
              </div>
            ))}
          </div>

          {/* Scan glow line — position animated by GSAP */}
          <div
            ref={scanRef}
            className="absolute left-0 right-0 pointer-events-none"
            style={{
              height: 2,
              top: '0%',
              background: 'linear-gradient(to right, transparent 0%, #F8E742 30%, #F8E742 70%, transparent 100%)',
              boxShadow: '0 0 10px rgba(248,231,66,0.9), 0 0 28px rgba(248,231,66,0.5)',
              zIndex: 10,
            }}
          />

          {/* Logo — revealed by clip-path synced with scan line */}
          <img
            ref={logoRef}
            src={MonogramLogo}
            alt="Thousand Dreams"
            draggable={false}
            className="w-full h-full object-contain select-none"
            style={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          />

          {/* Top/bottom measurement brackets */}
          <div className="ld-measure absolute -top-4 left-0 right-0 flex items-center gap-2 pointer-events-none">
            <div className="flex-1 h-px bg-yellow-fiat/30" />
            <span className="corner-annotation" style={{ fontSize: 7 }}>741 UNITS</span>
            <div className="flex-1 h-px bg-yellow-fiat/30" />
          </div>
          <div className="ld-measure absolute -bottom-4 left-0 right-0 flex items-center gap-2 pointer-events-none">
            <div className="flex-1 h-px bg-yellow-fiat/30" />
            <span className="corner-annotation" style={{ fontSize: 7 }}>565 UNITS</span>
            <div className="flex-1 h-px bg-yellow-fiat/30" />
          </div>
        </div>

        {/* Studio name */}
        <div className="text-center space-y-1">
          <p className="font-mono text-white/80 text-xs tracking-[0.4em] uppercase">
            Thousand Dreams
          </p>
          <p className="corner-annotation tracking-[0.25em]">
            AI Native Production Studio
          </p>
          <p className="ld-ready corner-annotation opacity-60 tracking-[0.2em] mt-2">
            — SYSTEM READY —
          </p>
        </div>
      </div>

      {/* ── Progress bar ── */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 w-72">
        <div className="relative h-px bg-white/10">
          <div
            ref={progressRef}
            className="absolute inset-0 origin-left"
            style={{ background: '#F8E742', scaleX: 0 }}
          />
        </div>
        <div className="flex justify-between mt-2">
          <span className="corner-annotation">LOADING ASSETS</span>
          <span className="corner-annotation">TD-AUTO-001</span>
        </div>
      </div>
    </div>
  )
}
