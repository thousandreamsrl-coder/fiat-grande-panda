import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import MonogramLogo from '../assets/monogram_thousand.svg'

// ─── 3D model source ──────────────────────────────────────────────────────────
// Swap this import to use a different .glb model.
// To upgrade to real Gaussian Splats: npm install @mkkellogg/three-gaussian-splats-3d
import glbUrl from '../assets/fiat_grande_panda.glb?url'

const lerp    = (a, b, t) => a + (b - a) * t
const easeOutQuart  = (t) => 1 - Math.pow(1 - t, 4)
const easeOutCubic  = (t) => 1 - Math.pow(1 - t, 3)
const clamp   = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

// Yellow accent color (#F8E742)
const YELLOW = [0.973, 0.906, 0.255]

export default function Hero() {
  const canvasRef  = useRef(null)
  const overlayRef = useRef(null)

  // ─── Three.js: GLB-sampled particle cloud ────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current
    const W = window.innerWidth
    const H = window.innerHeight
    const isMobile = W < 768

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1 : 2))
    renderer.setSize(W, H)
    renderer.setClearColor(0x0a0a0a, 1)

    const scene  = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(isMobile ? 62 : 52, W / H, 0.1, 2000)
    camera.position.set(0, 0, 36)

    // ── Ambient depth particles ──────────────────────────────────────────────
    const ambCount = isMobile ? 350 : 900
    const ambPos = new Float32Array(ambCount * 3)
    const ambCol = new Float32Array(ambCount * 3)
    for (let i = 0; i < ambCount; i++) {
      ambPos[i * 3]     = (Math.random() - 0.5) * 110
      ambPos[i * 3 + 1] = (Math.random() - 0.5) * 65
      ambPos[i * 3 + 2] = (Math.random() - 0.5) * 20 - 18  // pushed behind car
      const isYellow = Math.random() < 0.07
      const v = 0.12 + Math.random() * 0.18
      ambCol[i * 3]     = isYellow ? 0.97 : v
      ambCol[i * 3 + 1] = isYellow ? 0.91 : v
      ambCol[i * 3 + 2] = isYellow ? 0.26 : v
    }
    const ambGeo = new THREE.BufferGeometry()
    ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPos, 3))
    ambGeo.setAttribute('color',    new THREE.BufferAttribute(ambCol, 3))
    const ambMat = new THREE.PointsMaterial({
      size: 0.07, vertexColors: true, transparent: true,
      opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending,
    })
    scene.add(new THREE.Points(ambGeo, ambMat))

    // ── Mouse / Touch ────────────────────────────────────────────────────────
    const mouse  = { x: 0, y: 0 }
    const target = { x: 0, y: 0 }
    const onMove = (e) => {
      target.x = (e.clientX / window.innerWidth  - 0.5) * 2
      target.y = -(e.clientY / window.innerHeight - 0.5) * 2
    }
    const onTouchMove = (e) => {
      const t = e.touches[0]
      target.x = (t.clientX / window.innerWidth  - 0.5) * 2
      target.y = -(t.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('touchmove', onTouchMove, { passive: true })

    // ── Resize ──────────────────────────────────────────────────────────────
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
    }
    window.addEventListener('resize', onResize)

    // ── Runtime refs ────────────────────────────────────────────────────────
    let frameId    = null
    let geometry   = null
    let material   = null
    let points     = null
    let basePos    = null   // target: car surface
    let scatterPos = null   // source: random sphere
    let normArr    = null   // surface normals (for breathing)
    let particleCount = 0
    let time       = 0
    let convergeT  = 0

    // ── Load GLB ────────────────────────────────────────────────────────────
    const loader = new GLTFLoader()
    loader.load(
      glbUrl,
      (gltf) => {
        // ── Collect all vertices from all meshes ──────────────────────────
        const rawPos = []
        const rawNor = []
        const _v = new THREE.Vector3()
        const _n = new THREE.Vector3()

        gltf.scene.traverse((child) => {
          if (!child.isMesh || !child.geometry) return
          child.updateWorldMatrix(true, false)
          const geo = child.geometry
          const pos = geo.attributes.position
          const nor = geo.attributes.normal

          for (let i = 0; i < pos.count; i++) {
            _v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(child.matrixWorld)
            rawPos.push(_v.x, _v.y, _v.z)
            if (nor) {
              _n.set(nor.getX(i), nor.getY(i), nor.getZ(i)).transformDirection(child.matrixWorld)
              rawNor.push(_n.x, _n.y, _n.z)
            } else {
              rawNor.push(0, 1, 0)
            }
          }
        })

        const totalVerts = rawPos.length / 3
        if (totalVerts === 0) {
          console.warn('[Hero] GLB has no mesh geometry — check model structure')
          return
        }

        // ── Normalize bounding box → car fits viewport ────────────────────
        // Compute AABB from rawPos
        let minX = Infinity, minY = Infinity, minZ = Infinity
        let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity
        for (let i = 0; i < totalVerts; i++) {
          const x = rawPos[i * 3], y = rawPos[i * 3 + 1], z = rawPos[i * 3 + 2]
          if (x < minX) minX = x; if (x > maxX) maxX = x
          if (y < minY) minY = y; if (y > maxY) maxY = y
          if (z < minZ) minZ = z; if (z > maxZ) maxZ = z
        }
        const cx = (minX + maxX) / 2
        const cy = (minY + maxY) / 2
        const cz = (minZ + maxZ) / 2
        const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ)

        // Target: car ~46 units wide (visible frustum at z=36, fov=52° is ~38 units)
        const TARGET_SPAN = 46
        const scale = TARGET_SPAN / span

        // ── Subsample to MAX_PARTICLES (shuffle → take first N) ───────────
        const MAX_PARTICLES = isMobile ? 5000 : 15000
        const step = totalVerts > MAX_PARTICLES ? Math.ceil(totalVerts / MAX_PARTICLES) : 1
        const indices = []
        for (let i = 0; i < totalVerts; i += step) indices.push(i)
        // Fisher-Yates shuffle for even distribution
        for (let i = indices.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [indices[i], indices[j]] = [indices[j], indices[i]]
        }
        const take = indices.slice(0, Math.min(MAX_PARTICLES, indices.length))
        particleCount = take.length

        basePos    = new Float32Array(particleCount * 3)
        scatterPos = new Float32Array(particleCount * 3)
        normArr    = new Float32Array(particleCount * 3)
        const colArr = new Float32Array(particleCount * 3)

        // Pre-compute normalized Y range for color gradient
        const normMinY = (minY - cy) * scale
        const normMaxY = (maxY - cy) * scale
        const yRange   = normMaxY - normMinY

        for (let i = 0; i < particleCount; i++) {
          const vi = take[i]
          const i3 = i * 3

          // Normalized position (centered + scaled)
          const bx = (rawPos[vi * 3]     - cx) * scale
          const by = (rawPos[vi * 3 + 1] - cy) * scale
          const bz = (rawPos[vi * 3 + 2] - cz) * scale

          basePos[i3]     = bx
          basePos[i3 + 1] = by
          basePos[i3 + 2] = bz

          // Normals (normalized direction only, no scale needed)
          normArr[i3]     = rawNor[vi * 3]
          normArr[i3 + 1] = rawNor[vi * 3 + 1]
          normArr[i3 + 2] = rawNor[vi * 3 + 2]

          // Scatter: random sphere, wider than car
          const theta = Math.random() * Math.PI * 2
          const phi   = Math.acos(2 * Math.random() - 1)
          const rad   = 35 + Math.random() * 20
          scatterPos[i3]     = rad * Math.sin(phi) * Math.cos(theta)
          scatterPos[i3 + 1] = rad * Math.sin(phi) * Math.sin(theta)
          scatterPos[i3 + 2] = rad * Math.cos(phi)

          // ── Particle color: Y-position gradient + yellow accents ──────────
          // yNorm: 0 = underbody/tires, 1 = roof
          const yNorm = (by - normMinY) / yRange
          let r, g, b

          if (Math.random() < 0.13) {
            // Yellow accent scatter (~13% of particles)
            r = YELLOW[0]; g = YELLOW[1]; b = YELLOW[2]
          } else if (yNorm > 0.68) {
            // Roof / upper glass: bright near-white
            const v = 0.75 + yNorm * 0.25
            r = v; g = v; b = v * 0.92
          } else if (yNorm > 0.3) {
            // Body panels: white-ish with slight warm tint
            const v = 0.55 + yNorm * 0.45
            r = v; g = v * 0.97; b = v * 0.88
          } else {
            // Underbody / wheels: dark gray
            const v = 0.15 + yNorm * 0.6
            r = v; g = v; b = v
          }
          colArr[i3] = r; colArr[i3 + 1] = g; colArr[i3 + 2] = b
        }

        // ── Build Three.js geometry (start at scatter) ────────────────────
        const initPos = new Float32Array(scatterPos)
        geometry = new THREE.BufferGeometry()
        geometry.setAttribute('position', new THREE.BufferAttribute(initPos, 3))
        geometry.setAttribute('aColor',   new THREE.BufferAttribute(colArr, 3))

        // Per-particle size: yellow accents slightly larger, rest vary organically
        const sizeArr = new Float32Array(particleCount)
        for (let i = 0; i < particleCount; i++) {
          const isYel = colArr[i*3] > 0.9 && colArr[i*3+1] > 0.85 && colArr[i*3+2] < 0.4
          sizeArr[i] = isYel ? 1.8 + Math.random() * 0.7 : 0.6 + Math.random() * 1.1
        }
        geometry.setAttribute('aSize', new THREE.BufferAttribute(sizeArr, 1))

        material = new THREE.ShaderMaterial({
          uniforms: { uTime: { value: 0 } },
          vertexShader: /* glsl */`
            attribute vec3 aColor;
            attribute float aSize;
            varying vec3 vColor;
            varying float vAlpha;
            void main() {
              vColor = aColor;
              vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
              float depth = -mvPos.z;
              gl_PointSize = aSize * (250.0 / depth);
              vAlpha = smoothstep(70.0, 5.0, depth);
              gl_Position = projectionMatrix * mvPos;
            }
          `,
          fragmentShader: /* glsl */`
            varying vec3 vColor;
            varying float vAlpha;
            void main() {
              vec2 uv = gl_PointCoord - 0.5;
              float d = length(uv);
              float core = 1.0 - smoothstep(0.0, 0.22, d);
              float glow = (1.0 - smoothstep(0.12, 0.5, d)) * 0.38;
              float alpha = (core + glow) * vAlpha * 0.92;
              if (alpha < 0.01) discard;
              gl_FragColor = vec4(vColor * (core * 1.5 + 0.5), alpha);
            }
          `,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })

        points = new THREE.Points(geometry, material)
        scene.add(points)

        // ── Rotation state for guided navigation ──────────────────────────
        let rotY = Math.PI * 0.22
        let rotX = 0

        // ── Animation loop ─────────────────────────────────────────────────
        const animate = () => {
          frameId = requestAnimationFrame(animate)
          time += 0.003

          // Smooth mouse
          mouse.x += (target.x - mouse.x) * 0.05
          mouse.y += (target.y - mouse.y) * 0.05

          // Convergence: 0→1 over ~360 frames ≈ 6s at 60fps
          convergeT = Math.min(convergeT + 0.0028, 1)
          const tShape  = easeOutQuart(convergeT)
          const tSettle = easeOutCubic(convergeT)

          // Breathing: ramps in after 80% converged
          const breathScale = clamp((convergeT - 0.80) / 0.20, 0, 1) * 0.14

          // Guided navigation: mouse X/Y orbit the car with smooth lerp
          const BASE_ANGLE = Math.PI * 0.22
          const targetRotY = BASE_ANGLE + mouse.x * 0.45
          const targetRotX = mouse.y * 0.12
          rotY += (targetRotY - rotY) * 0.025
          rotX += (targetRotX - rotX) * 0.025
          points.rotation.y = rotY
          points.rotation.x = rotX * tSettle

          // Position: centered on mobile, offset right on desktop
          points.position.x = isMobile ? 0 : 2.5
          points.position.y = isMobile ? -1.5 : 2.0

          // Update shader time uniform
          material.uniforms.uTime.value = time

          // Per-particle: converge + breathe
          const posArr = geometry.attributes.position.array
          for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3
            // Base: lerp from scatter to car surface
            const bx = lerp(scatterPos[i3],     basePos[i3],     tShape)
            const by = lerp(scatterPos[i3 + 1], basePos[i3 + 1], tShape)
            const bz = lerp(scatterPos[i3 + 2], basePos[i3 + 2], tShape)

            // Breathing: pulse along surface normal
            const breathe = Math.sin(time * 0.55 + i * 0.009) * breathScale
            posArr[i3]     = bx + normArr[i3]     * breathe
            posArr[i3 + 1] = by + normArr[i3 + 1] * breathe
            posArr[i3 + 2] = bz + normArr[i3 + 2] * breathe
          }
          geometry.attributes.position.needsUpdate = true

          renderer.render(scene, camera)
        }
        animate()
      },

      // Progress callback
      undefined,

      // Error fallback
      (err) => {
        console.error('[Hero] GLB load error:', err)
        // Abstract fallback cloud
        const N = 8000
        const fp = new Float32Array(N * 3)
        const fc = new Float32Array(N * 3)
        for (let i = 0; i < N; i++) {
          fp[i*3]=(Math.random()-0.5)*38; fp[i*3+1]=(Math.random()-0.5)*20; fp[i*3+2]=(Math.random()-0.5)*10
          const y=Math.random()<0.12?YELLOW[0]:0.5+Math.random()*0.5
          fc[i*3]=y; fc[i*3+1]=Math.random()<0.12?YELLOW[1]:y*0.95; fc[i*3+2]=Math.random()<0.12?YELLOW[2]:y*0.9
        }
        geometry = new THREE.BufferGeometry()
        geometry.setAttribute('position', new THREE.BufferAttribute(fp, 3))
        geometry.setAttribute('color',    new THREE.BufferAttribute(fc, 3))
        material = new THREE.PointsMaterial({ size:0.14, vertexColors:true, transparent:true, opacity:0.8, depthWrite:false, blending:THREE.AdditiveBlending })
        points = new THREE.Points(geometry, material)
        scene.add(points)
        const fbLoop = () => { frameId=requestAnimationFrame(fbLoop); points.rotation.y+=0.003; renderer.render(scene,camera) }
        fbLoop()
      }
    )

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('resize', onResize)
      geometry?.dispose()
      material?.dispose()
      renderer.dispose()
    }
  }, [])

  // ─── GSAP text entrance ───────────────────────────────────────────────────────
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.4 })
      tl.fromTo('.hero-logo',  { opacity:0, x:-14 },         { opacity:1, x:0, duration:0.7, ease:'power2.out' })
        .fromTo('.corner-tag', { opacity:0 },                 { opacity:1, duration:0.9, ease:'power1.out' }, '-=0.3')
        .fromTo('.hero-label', { opacity:0, y:18 },           { opacity:1, y:0, duration:0.7, ease:'power2.out' }, '-=0.4')
        .fromTo('.hero-title', { opacity:0, y:40 },           { opacity:1, y:0, duration:1.0, ease:'power2.out' }, '-=0.3')
        .fromTo('.hero-sub',   { opacity:0, y:22 },           { opacity:1, y:0, duration:0.8, ease:'power2.out' }, '-=0.5')
        .fromTo('.hero-cta',   { opacity:0, y:14, scale:0.95},{ opacity:1, y:0, scale:1, duration:0.6, ease:'back.out(1.4)' }, '-=0.4')
    }, overlayRef)
    return () => ctx.revert()
  }, [])

  const scrollToVideo = () => {
    document.getElementById('video-section')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="relative w-full h-screen overflow-hidden scanlines">
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      <div ref={overlayRef} className="absolute inset-0 z-10 px-4">

        {/* Logo top-left */}
        <div className="hero-logo absolute top-6 left-6 flex items-center gap-3">
          <img src={MonogramLogo} alt="Thousand Dreams" className="h-10 w-auto opacity-90" />
          <span className="corner-annotation text-[10px] tracking-[0.2em] text-yellow-fiat/60 uppercase hidden sm:block">
            Thousand Dreams
          </span>
        </div>

        {/* Blueprint annotations */}
        <div className="corner-tag absolute top-6 right-6 text-right">
          <p className="corner-annotation">REV.01 / 2026</p>
          <p className="corner-annotation">TD-AUTO-001</p>
        </div>
        <div className="corner-tag absolute bottom-8 left-6 hidden sm:block">
          <p className="corner-annotation">GLB PARTICLE DEPTH / 15K PTS</p>
          <p className="corner-annotation">VIEWPORT / HERO</p>
        </div>
        <div className="corner-tag absolute bottom-8 right-6 text-right hidden sm:block">
          <p className="corner-annotation">AI NATIVE PRODUCTION</p>
          <p className="corner-annotation">© 2026 TD STUDIO S.R.L</p>
        </div>

        {/* Crosshairs */}
        <div className="absolute top-1/2 left-8 -translate-y-1/2 crosshair opacity-20 hidden lg:block" />
        <div className="absolute top-1/2 right-8 -translate-y-1/2 crosshair opacity-20 hidden lg:block" />

        {/* Text: upper third on mobile so car is visible below; centered on desktop */}
        <div className="absolute top-[28%] sm:top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center max-w-3xl w-full space-y-5 px-4 sm:px-0">
          {/* Vignette behind text for legibility */}
          <div className="absolute inset-0 -m-16 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse 80% 70% at 50% 50%, rgba(10,10,10,0.82) 0%, rgba(10,10,10,0.45) 55%, transparent 100%)' }}
          />
          <div className="relative">
            <p className="hero-label font-mono text-xs sm:text-sm tracking-[0.3em] text-yellow-fiat uppercase bp-cursor">
              Thousand Dreams / AI Native Production
            </p>

            <h1 className="hero-title font-mono text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight text-white mt-4">
              The Future of<br />
              <span className="text-yellow-fiat">Automotive</span> Storytelling
            </h1>

            <p className="hero-sub font-mono text-sm sm:text-base text-white/75 max-w-md mx-auto leading-relaxed mt-4">
              AI-powered video production for<br className="hidden sm:block" />
              forward-thinking car brands
            </p>

            <button
              onClick={scrollToVideo}
              className="hero-cta mt-6 inline-block border border-yellow-fiat text-yellow-fiat font-mono text-xs sm:text-sm tracking-[0.2em] uppercase px-8 py-3 hover:bg-yellow-fiat hover:text-black transition-all duration-300 cursor-pointer"
            >
              Watch the Film ↓
            </button>
          </div>
        </div>
      </div>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#0a0a0a] to-transparent z-10 pointer-events-none" />
    </section>
  )
}
