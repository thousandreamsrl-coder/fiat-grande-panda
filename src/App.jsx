import { useState, useCallback } from 'react'
import Loader from './components/Loader'
import Hero from './components/Hero'
import VideoSection from './components/VideoSection'
import Gallery from './components/Gallery'
import Footer from './components/Footer'

function BlueprintDivider({ label, code }) {
  return (
    <div className="relative section-divider mx-0">
      <div className="absolute left-1/2 -translate-x-1/2 -top-3 flex items-center gap-3 px-4 bg-[#0a0a0a]">
        <div className="crosshair" style={{ width: 10, height: 10 }} />
        <span className="corner-annotation whitespace-nowrap">{label}</span>
        <span className="corner-annotation opacity-40">{code}</span>
        <div className="crosshair" style={{ width: 10, height: 10 }} />
      </div>
    </div>
  )
}

export default function App() {
  const [loaderDone, setLoaderDone] = useState(false)
  const handleLoaderComplete = useCallback(() => setLoaderDone(true), [])

  return (
    <>
      {/* Loader: shown on first paint, removed once animation completes */}
      {!loaderDone && <Loader onComplete={handleLoaderComplete} />}

      <main className="bg-[#0a0a0a] text-white overflow-x-hidden">
        <Hero />
        <BlueprintDivider label="SEC.01 / FILM" code="Y:1080" />
        <VideoSection />
        <BlueprintDivider label="SEC.02 / FRAMES" code="Y:2160" />
        <Gallery />
        <BlueprintDivider label="SEC.03 / CONTACT" code="Y:∞" />
        <Footer />
      </main>
    </>
  )
}
