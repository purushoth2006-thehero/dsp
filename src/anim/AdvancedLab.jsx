import { useEffect, useRef, useState } from 'react'
import {
  AmbientLight, BufferGeometry, Color, DirectionalLight, Float32BufferAttribute, Mesh, MeshStandardMaterial,
  PerspectiveCamera, Points, PointsMaterial, Scene, TorusKnotGeometry, WebGLRenderer,
} from 'three'
import { gsap } from 'gsap'
import lottie from 'lottie-web/build/player/lottie_light'
import { prefersReducedMotion } from './hooks.js'

// Shared setup: a Three.js renderer inside a div that resizes, pauses when off screen and cleans up after itself.
const webglOk = () => { try { return !!document.createElement('canvas').getContext('webgl') } catch { return false } }

function useThree(host, build) {
  const [failed] = useState(() => !webglOk())
  useEffect(() => {
    if (failed) return undefined
    const el = host.current
    let renderer
    try { renderer = new WebGLRenderer({ antialias: true, alpha: true }) } catch { return undefined }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    el.appendChild(renderer.domElement)
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none'
    const camera = new PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.z = 5
    const scene = new Scene()
    const api = build({ scene, camera, el, renderer })
    const size = () => {
      const w = el.clientWidth || 1, h = el.clientHeight || 1
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix()
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(el)
    let raf = 0, visible = true
    const reduce = prefersReducedMotion()
    const loop = (t) => {
      raf = 0
      api.frame(t / 1000)
      renderer.render(scene, camera)
      if (visible && !reduce) raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop) })
    io.observe(el)
    raf = requestAnimationFrame(loop)
    return () => {
      visible = false; if (raf) cancelAnimationFrame(raf)
      ro.disconnect(); io.disconnect(); api.dispose?.()
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })
      renderer.dispose(); renderer.domElement.remove()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return failed
}

// 3D model you can grab and spin; it keeps its momentum when you let go.
function ModelDemo() {
  const host = useRef(null)
  const failed = useThree(host, ({ scene, el }) => {
    const mesh = new Mesh(new TorusKnotGeometry(1, 0.34, 160, 24), new MeshStandardMaterial({ color: 0xb91c22, metalness: 0.45, roughness: 0.3 }))
    scene.add(mesh, new AmbientLight(0xffffff, 0.7))
    const light = new DirectionalLight(0xffffff, 2.4)
    light.position.set(3, 4, 5)
    scene.add(light)
    let drag = false, lx = 0, ly = 0, vx = 0.012, vy = 0.004
    const down = (e) => { drag = true; lx = e.clientX; ly = e.clientY; el.setPointerCapture?.(e.pointerId) }
    const move = (e) => { if (!drag) return; vx = (e.clientX - lx) * 0.01; vy = (e.clientY - ly) * 0.01; lx = e.clientX; ly = e.clientY; mesh.rotation.y += vx; mesh.rotation.x += vy }
    const up = () => { drag = false }
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    return {
      frame() { if (!drag) { mesh.rotation.y += vx; mesh.rotation.x += vy; vx += (0.008 - vx) * 0.02; vy += (0.002 - vy) * 0.02 } },
      dispose() { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up) },
    }
  })
  return failed ? <p className="lab-note">3D is not available on this device.</p> : <div ref={host} className="gl-canvas" style={{ cursor: 'grab' }} role="img" aria-label="Three.js 3D model. Drag to spin it." />
}

// 3D particle background: thousands of points in space that drift and lean toward the pointer.
function ParticlesDemo() {
  const host = useRef(null)
  const failed = useThree(host, ({ scene, camera, el }) => {
    const N = 1800
    const pos = [], col = []
    const palette = [new Color('#ffc400'), new Color('#b91c22'), new Color('#2b6cb0'), new Color('#0e7c47')]
    for (let i = 0; i < N; i++) {
      const r = 1.2 + Math.random() * 3.2, a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1)
      pos.push(r * Math.sin(b) * Math.cos(a), r * Math.sin(b) * Math.sin(a), r * Math.cos(b))
      const c = palette[i % palette.length]; col.push(c.r, c.g, c.b)
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3))
    const pts = new Points(g, new PointsMaterial({ size: 0.05, vertexColors: true, transparent: true, opacity: 0.9 }))
    scene.add(pts)
    camera.position.z = 6
    const m = { x: 0, y: 0 }
    const move = (e) => { const r = el.getBoundingClientRect(); m.x = ((e.clientX - r.left) / r.width - 0.5) * 2; m.y = ((e.clientY - r.top) / r.height - 0.5) * 2 }
    el.addEventListener('pointermove', move)
    return {
      frame(t) {
        pts.rotation.y = t * 0.15 + m.x * 0.6
        pts.rotation.x = Math.sin(t * 0.2) * 0.2 + m.y * 0.4
        pts.scale.setScalar(1 + Math.sin(t * 0.8) * 0.05)
      },
      dispose() { el.removeEventListener('pointermove', move) },
    }
  })
  return failed ? <p className="lab-note">3D is not available on this device.</p> : <div ref={host} className="gl-canvas" role="img" aria-label="Three.js particle cloud that follows the pointer" />
}

// GSAP timeline: one sequence that moves, spins, scales and recolours a box, then plays back and forth.
function GsapDemo() {
  const root = useRef(null)
  useEffect(() => {
    if (prefersReducedMotion()) return undefined
    const ctx = gsap.context(() => {
      const w = root.current.clientWidth - 46 - 32
      gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'power2.inOut' } })
        .to('.gsap-box', { x: w * 0.5, rotation: 180, duration: 0.9 })
        .to('.gsap-box', { scale: 1.6, backgroundColor: '#ffc400', borderRadius: '50%', duration: 0.7 })
        .to('.gsap-box', { x: w, rotation: 360, scale: 1, backgroundColor: '#0e7c47', borderRadius: '10px', duration: 0.9 })
        .to('.gsap-dot', { y: -30, stagger: 0.12, duration: 0.4, ease: 'back.out(3)' }, '-=0.6')
    }, root)
    return () => ctx.revert()
  }, [])
  return (
    <div ref={root} style={{ position: 'absolute', inset: 0 }} aria-label="GSAP timeline animation" role="img">
      <div className="gsap-box" />
      {[0, 1, 2, 3, 4].map((i) => <i key={i} className="gsap-dot" style={{ position: 'absolute', left: `${22 + i * 14}%`, bottom: 26, width: 12, height: 12, borderRadius: '50%', background: '#2b6cb0' }} />)}
      <div className="gsap-track" />
    </div>
  )
}

const ease = { i: { x: [1], y: [1] }, o: { x: [0], y: [0] } }
const SOFT = { i: { x: [0.4], y: [1] }, o: { x: [0.6], y: [0] } }
const tr = { p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }
const layer = (ind, name, ks, shape) => ({ ddd: 0, ind, ty: 4, nm: name, sr: 1, ks: { o: { a: 0, k: 100 }, r: { a: 0, k: 0 }, p: { a: 0, k: [100, 100, 0] }, a: { a: 0, k: [0, 0, 0] }, s: { a: 0, k: [100, 100, 100] }, ...ks }, ao: 0, shapes: [{ ty: 'gr', it: [...shape, { ty: 'fl', c: { a: 0, k: ind === 1 ? [1, 0.77, 0, 1] : [0.72, 0.11, 0.13, 1] }, o: { a: 0, k: 100 } }, { ty: 'tr', ...tr }] }], ip: 0, op: 90, st: 0, bounds: { l: 0, t: 0, b: 0, r: 0 } })
// A small hand-written Lottie file: a rotating rounded square with a pulsing dot.
const LOTTIE = {
  v: '5.7.0', fr: 30, ip: 0, op: 90, w: 200, h: 200, nm: 'sridhar-loader', ddd: 0, assets: [],
  layers: [
    layer(2, 'square', { r: { a: 1, k: [{ t: 0, s: [0], ...ease }, { t: 90, s: [360] }] } }, [{ ty: 'rc', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [110, 110] }, r: { a: 0, k: 24 }, nm: 'rc' }]),
    layer(1, 'dot', { s: { a: 1, k: [{ t: 0, s: [40, 40, 100], ...SOFT }, { t: 45, s: [100, 100, 100], ...SOFT }, { t: 90, s: [40, 40, 100] }] } }, [{ ty: 'el', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [60, 60] }, nm: 'el' }]),
  ],
}

function LottieDemo() {
  const host = useRef(null)
  useEffect(() => {
    const anim = lottie.loadAnimation({ container: host.current, renderer: 'svg', loop: true, autoplay: !prefersReducedMotion(), animationData: LOTTIE })
    return () => anim.destroy()
  }, [])
  return <div ref={host} className="lottie-host" role="img" aria-label="Lottie animation" />
}

export default function AdvancedLab() {
  return (
    <>
      <div className="lab-card span2"><h3>Three.js: 3D model you can drag</h3><div className="lab-stage tall"><ModelDemo /></div></div>
      <div className="lab-card span2"><h3>3D particles and 3D background</h3><div className="lab-stage tall" style={{ background: '#0b0f14' }}><ParticlesDemo /></div></div>
      <div className="lab-card"><h3>GSAP timeline</h3><div className="lab-stage" style={{ minHeight: 150 }}><GsapDemo /></div></div>
      <div className="lab-card"><h3>Lottie</h3><div className="lab-stage"><LottieDemo /></div></div>
    </>
  )
}
