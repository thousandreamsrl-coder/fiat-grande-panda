import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

function LinkedInIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="LinkedIn"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

function GlobeIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Website"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  )
}

export default function Footer() {
  const footerRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.footer-content',
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 85%',
            once: true,
          },
        }
      )
    }, footerRef)
    return () => ctx.revert()
  }, [])

  return (
    <footer
      ref={footerRef}
      className="relative overflow-hidden"
      style={{ borderTop: '1px solid #F8E742' }}
    >
      {/* Blueprint scan lines */}
      <div className="scanlines absolute inset-0 pointer-events-none" />

      {/* Blueprint background grid */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(248,231,66,1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(248,231,66,1) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      <div className="footer-content relative z-10 max-w-5xl mx-auto px-6 py-20">

        {/* Top row: annotation */}
        <div className="flex justify-between items-start mb-12">
          <p className="corner-annotation">SECTION / FOOTER</p>
          <p className="corner-annotation text-right">TD-AUTO-001 / CONTACT</p>
        </div>

        {/* Main content */}
        <div className="text-center space-y-8">

          {/* Crosshair */}
          <div className="crosshair mx-auto opacity-40" />

          {/* Headline */}
          <div>
            <p className="font-mono text-xs tracking-[0.3em] text-yellow-fiat uppercase mb-4">
              / Next Step
            </p>
            <h2 className="font-mono text-2xl sm:text-4xl font-bold text-white leading-tight">
              Ready to bring your brand<br />
              into the <span className="text-yellow-fiat">AI era</span>?
            </h2>
          </div>

          {/* Email CTA */}
          <div>
            <a
              href="mailto:hello@thousandreams.ai"
              className="font-mono text-base sm:text-xl text-white/80 hover:text-yellow-fiat transition-colors duration-300 tracking-widest"
            >
              hello@thousandreams.ai
            </a>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-4 max-w-xs mx-auto">
            <div className="flex-1 h-px bg-yellow-fiat/30" />
            <div className="crosshair opacity-40" />
            <div className="flex-1 h-px bg-yellow-fiat/30" />
          </div>

          {/* Links */}
          <div className="flex items-center justify-center gap-8">
            <a
              href="https://www.linkedin.com/company/thousandreams/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 font-mono text-xs tracking-[0.15em] text-white/60 hover:text-yellow-fiat transition-colors duration-300 uppercase"
            >
              <LinkedInIcon />
              LinkedIn
            </a>

            <div className="w-px h-4 bg-white/20" />

            <a
              href="https://www.thousandreams.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 font-mono text-xs tracking-[0.15em] text-white/60 hover:text-yellow-fiat transition-colors duration-300 uppercase"
            >
              <GlobeIcon />
              Website
            </a>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-mono text-[10px] text-white/30 tracking-[0.15em] uppercase">
            © 2026 Thousand Dreams — AI Production Studio
          </p>
          <p className="font-mono text-[10px] text-white/20 tracking-[0.1em] uppercase">
            TD-AUTO-001 / REV.01
          </p>
        </div>
      </div>
    </footer>
  )
}
