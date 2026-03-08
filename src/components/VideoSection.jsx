import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import MonogramLogo from '../assets/monogram_thousand.svg'
import FiatLogo from '../assets/fiat_logo.svg'

// ── Thumbnail: frame 09 ───────────────────────────────────────────────────────
import posterSrc from '../fiat_grande_panda/09.png'

gsap.registerPlugin(ScrollTrigger)

// ── Vimeo embed URL ──────────────────────────────────────────────────────────
const VIMEO_BASE = 'https://player.vimeo.com/video/1171074776?h=9922cbdc53'
const VIMEO_AUTOPLAY = VIMEO_BASE + '&autoplay=1&title=0&byline=0&portrait=0'

function PlayIcon() {
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="26" cy="26" r="25" stroke="#F8E742" strokeWidth="1.5" />
      <polygon points="21,17 38,26 21,35" fill="#F8E742" />
    </svg>
  )
}

export default function VideoSection() {
  const sectionRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.video-content > *',
        { opacity: 0, y: 36 },
        {
          opacity: 1, y: 0,
          duration: 0.9,
          ease: 'power2.out',
          stagger: 0.1,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
            once: true,
          },
        }
      )
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section
      id="video-section"
      ref={sectionRef}
      className="relative py-24 px-4 overflow-hidden"
    >
      {/* Ghost FIAT watermark */}
      <div
        className="absolute top-1/2 right-0 -translate-y-1/2 pointer-events-none select-none"
        style={{ width: '36vw', opacity: 0.04 }}
      >
        <img src={FiatLogo} alt="" className="w-full h-auto" />
      </div>

      {/* Blueprint annotations */}
      <div className="absolute top-4 left-6 corner-annotation">SECTION / 01</div>
      <div className="absolute top-4 right-6 corner-annotation text-right">TD-AUTO-001 / FILM</div>
      <div className="absolute top-1/2 left-4 -translate-y-1/2 crosshair opacity-20 hidden lg:block" />

      <div className="video-content max-w-5xl mx-auto">

        {/* Section label */}
        <p className="font-mono text-xs tracking-[0.3em] text-yellow-fiat uppercase">
          / 01 — The Film
        </p>

        {/* Brand collab row */}
        <div className="flex items-center gap-5 mt-6 mb-8">
          <img
            src={FiatLogo}
            alt="FIAT"
            className="h-10 w-auto"
          />
          <div className="flex flex-col items-center gap-1">
            <div className="w-px h-4 bg-yellow-fiat/40" />
            <span className="font-mono text-[10px] text-yellow-fiat/60 tracking-[0em]">×</span>
            <div className="w-px h-4 bg-yellow-fiat/40" />
          </div>
          <img src={MonogramLogo} alt="Thousand Dreams" className="h-10 w-auto" />
          <div className="hidden sm:block ml-2">
            <p className="font-mono text-[10px] text-white/40 tracking-[0.15em] uppercase leading-relaxed">
              Fiat Grande Panda<br />AI Native Spot — 2026
            </p>
          </div>
        </div>

        {/* Title */}
        <h2 className="font-mono text-2xl sm:text-4xl font-bold text-white leading-tight">
          Fiat Grande Panda —<br />
          <span className="text-yellow-fiat">AI Native Spot</span>
        </h2>

        {/* Video block — 21:9 cinematic ratio */}
        <div className="mt-10 max-w-[1120px]">
          <div
            className="video-wrapper video-ratio relative w-full rounded-sm overflow-hidden border border-white/10 transition-all duration-500"
          >
            {playing ? (
              /* ── Vimeo iframe (autoplay on click) ── */
              <iframe
                src={VIMEO_AUTOPLAY}
                className="absolute inset-0 w-full h-full"
                frameBorder="0"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                title="Fiat Grande Panda — AI Native Spot by Thousand Dreams"
              />
            ) : (
              /* ── Poster: frame 17 + play button ── */
              <button
                className="absolute inset-0 w-full h-full group cursor-pointer"
                onClick={() => setPlaying(true)}
                aria-label="Play video"
              >
                {/* Thumbnail image */}
                <img
                  src={posterSrc}
                  alt="Fiat Grande Panda — AI Native Spot"
                  className="w-full h-full object-cover"
                />

                {/* Dark overlay */}
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/25 transition-colors duration-400" />

                {/* Blueprint grid overlay on poster */}
                <div
                  className="absolute inset-0 opacity-10 pointer-events-none"
                  style={{
                    backgroundImage: `
                      linear-gradient(rgba(248,231,66,0.6) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(248,231,66,0.6) 1px, transparent 1px)
                    `,
                    backgroundSize: '60px 60px',
                  }}
                />

                {/* Play button */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex flex-col items-center gap-4 group-hover:scale-110 transition-transform duration-300">
                    <PlayIcon />
                    <span className="font-mono text-[10px] tracking-[0.3em] text-yellow-fiat uppercase">
                      Play Film
                    </span>
                  </div>
                </div>

                {/* Corner annotation on poster */}
                <div className="absolute top-3 left-4 corner-annotation opacity-60">
                  FRAME_017 / HERO SHOT
                </div>
                <div className="absolute top-3 right-4 corner-annotation opacity-60 text-right">
                  X:0500 Y:1000
                </div>
                <div className="absolute bottom-3 left-4 corner-annotation opacity-40">
                  FIAT GRANDE PANDA / AI NATIVE / 2025
                </div>
              </button>
            )}
          </div>

          {/* Below video annotation */}
          <div className="flex items-center gap-4 mt-3">
            <div className="crosshair opacity-40" />
            <p className="corner-annotation">
              4K / AI RENDERED / PROD: THOUSAND DREAMS / 2025
            </p>
            <div className="flex-1 h-px bg-yellow-fiat/20" />
            <p className="corner-annotation">VIMEO:1171074776</p>
          </div>
        </div>

        {/* Pipeline breakdown */}
        <div className="mt-12 max-w-[1120px] grid sm:grid-cols-3 gap-8">
          {[
            {
              label: '01 / CONCEPT & DIRECTION',
              text: 'We stole like artists. A Runway-produced spot made us fall in love — so we reverse-engineered the feelin. Creative direction, mood, and script developed by RunwayML.',
            },
            {
              label: '02 / VISUALS & MOTION',
              text: 'Every frame generated via Kling 3.0 — both single-shot and multishot sequences and SeeDance 2.0. No film crew. No traditional CGI. Image generation via Nanobanana 2 and Nanobanana Pro.',
            },
            {
              label: '03 / SOUND DESIGN',
              text: 'Score and sound design are AI Generated, music from Artlist.',
            },
          ].map(({ label, text }) => (
            <div key={label} className="border-t border-yellow-fiat/30 pt-4">
              <p className="font-mono text-[10px] tracking-[0.25em] text-yellow-fiat mb-2 uppercase">
                {label}
              </p>
              <p className="font-mono text-sm text-white/60 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>

        {/* Credits + POC disclaimer */}
        <div className="mt-10 max-w-[1120px] border border-yellow-fiat/15 p-5 relative">
          {/* Blueprint bracket top-left */}
          <div className="absolute -top-px -left-px w-4 h-4 border-t border-l border-yellow-fiat/50" />
          <div className="absolute -top-px -right-px w-4 h-4 border-t border-r border-yellow-fiat/50" />
          <div className="absolute -bottom-px -left-px w-4 h-4 border-b border-l border-yellow-fiat/50" />
          <div className="absolute -bottom-px -right-px w-4 h-4 border-b border-r border-yellow-fiat/50" />

          <p className="font-mono text-[10px] tracking-[0.2em] text-yellow-fiat/70 uppercase mb-3">
            CREDITS / DISCLAIMER
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <p className="font-mono text-xs text-white/50 leading-relaxed">
                <span className="text-white/30">VIDEO GENERATION —</span> Kling 3.0 (single-shot &amp; multishot) / SeeDance 2.0<br />
                <span className="text-white/30">IMAGE GENERATION —</span> Nanobanana 2 / Nanobanana Pro<br />
                <span className="text-white/30">PRODUCTION —</span> Thousand Dreams<br />
                <span className="text-white/30">IDEA —</span>{' '}
                <a
                  href="https://runwayml.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 decoration-yellow-fiat/40 hover:text-yellow-fiat hover:decoration-yellow-fiat transition-colors duration-200 pointer-events-auto"
                >
                  Runway
                </a><br />
                <span className="text-white/30">SOUND —</span> Artlist
              </p>
            </div>
            <div>
              <p className="font-mono text-xs text-white/35 leading-relaxed">
                This project is an independent proof of concept created by Thousand Dreams
                to demonstrate AI-native production capabilities in the automotive sector.
                Inspired by existing creative work — original concept and execution by Thousand Dreams.
                It does not represent an official campaign or commitment by Fiat or Stellantis.
                All rights reserved.
              </p>
            </div>
          </div>
        </div>

        {/* ── Easter egg: for Fiat eyes only ── */}
        {/* Styled as a low-priority system log line — blinks slowly */}
        <div className="mt-6 max-w-[1120px] flex items-center gap-3 opacity-30 hover:opacity-80 transition-opacity duration-700 group cursor-default">
          <div className="crosshair flex-shrink-0" style={{ opacity: 0.6 }} />
          <p
            className="font-mono text-[9px] tracking-[0.18em] text-yellow-fiat uppercase"
            style={{ animation: 'pulse 4s ease-in-out infinite' }}
          >
            [TD-MSG-CLASSIFIED] — IF SOMEONE AT FIAT IS READING THIS: YES, WE'D LOVE TO WORK WITH YOU FOR REAL.
            {' '}→{' '}
            <a
              href="mailto:hello@thousandreams.ai"
              className="underline underline-offset-2 pointer-events-auto group-hover:text-white transition-colors duration-300"
            >
              hello@thousandreams.ai
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}
