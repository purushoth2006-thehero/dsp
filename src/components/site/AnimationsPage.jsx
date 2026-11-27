import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import CanvasFx from '../../anim/CanvasFx.jsx'
import WebGLShader from '../../anim/WebGLShader.jsx'
import { prefersReducedMotion, useScrollVars } from '../../anim/hooks.js'

const AdvancedLab = lazy(() => import('../../anim/AdvancedLab.jsx'))

function Card({ title, onReplay, span2, children, stageClass = '' }) {
  return (
    <div className={`lab-card${span2 ? ' span2' : ''}`}>
      <h3>{title}{onReplay && <button type="button" className="ghost" onClick={onReplay}>Replay</button>}</h3>
      <div className={`lab-stage ${stageClass}`}>{children}</div>
    </div>
  )
}

// Counter that restarts an animation; finite ones replay on their own every few seconds.
function useReplay(auto = true, every = 3200) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!auto || prefersReducedMotion()) return undefined
    const id = setInterval(() => setN((v) => v + 1), every)
    return () => clearInterval(id)
  }, [auto, every])
  return [n, () => setN((v) => v + 1)]
}

const CSS_DEMOS = [
  ['Fade in', 'fx-fade-in', true], ['Fade out', 'fx-fade-out', true], ['Slide in', 'fx-slide-in', true], ['Slide out', 'fx-slide-out', true],
  ['Zoom in', 'fx-zoom-in', true], ['Zoom out', 'fx-zoom-out', true], ['Bounce', 'fx-bounce', true], ['Rotate', 'fx-rotate', false],
  ['Shake', 'fx-shake', true], ['Pulse', 'fx-pulse', false], ['Flip', 'fx-flip', true], ['Floating', 'fx-float', false],
]

function CssDemo({ title, cls, finite }) {
  const [n, replay] = useReplay(finite)
  return (
    <Card title={title} onReplay={finite ? replay : undefined}>
      <div key={n} className={`fx-box ${cls}`}>L</div>
    </Card>
  )
}

function Typing() {
  const [n, replay] = useReplay(true, 4600)
  return <Card title="Typing" onReplay={replay}><span key={n} className="fx-typing">Learn to drive with confidence</span></Card>
}

function ScrollBox({ cls = 'scroll-box', children, ...rest }) {
  const ref = useRef(null)
  useScrollVars(ref)
  return <div ref={ref} className={cls} tabIndex={0} {...rest}>{children}</div>
}

const REVEAL_ITEMS = [['left', 'Slide from left'], ['right', 'Slide from right'], ['zoom', 'Zoom in'], ['', 'Rise up'], ['left', 'Another one'], ['zoom', 'And another']]
function ScrollReveal() {
  const box = useRef(null)
  const reset = () => box.current?.querySelectorAll('[data-reveal]').forEach((el) => el.classList.remove('in'))
  return (
    <Card title="Scroll reveal" onReplay={() => { reset(); box.current?.scrollTo({ top: 0 }) }} stageClass="tall">
      <div ref={box} className="scroll-box" tabIndex={0} style={{ width: '100%' }}>
        <div style={{ padding: '.6rem', display: 'grid', gap: '4.5rem', paddingTop: '9rem', paddingBottom: '4rem' }}>
          <p className="lab-note">Scroll down inside this box</p>
          {REVEAL_ITEMS.map(([k, t], i) => <div key={i} data-reveal={k} className="fx-box" style={{ width: '100%', height: 56 }}>{t}</div>)}
        </div>
      </div>
    </Card>
  )
}

function Parallax() {
  return (
    <Card title="Parallax scrolling" stageClass="tall">
      <ScrollBox style={{ width: '100%' }}>
        <div className="sb-inner">
          <div style={{ position: 'sticky', top: 0, height: 220, overflow: 'hidden' }}>
            <div className="parallax-l parallax-sky" style={{ transform: 'translateY(calc(var(--p, 0) * -10px))' }}>Scroll</div>
            <div className="parallax-l parallax-sun" style={{ transform: 'translateY(calc(var(--p, 0) * 90px))' }} />
            <div className="parallax-l parallax-hills" style={{ transform: 'translateY(calc(var(--p, 0) * -28px))' }} />
            <div className="parallax-l parallax-near" style={{ transform: 'translateY(calc(var(--p, 0) * -60px))' }} />
          </div>
        </div>
      </ScrollBox>
    </Card>
  )
}

function ScrollFade() {
  return (
    <Card title="Scroll-triggered fade" stageClass="tall">
      <ScrollBox cls="sticky-demo" style={{ width: '100%' }}>
        <div className="sd-inner">
          <div className="sd-pin" style={{ display: 'block', position: 'sticky' }}>
            {['Book', 'Learn', 'Practise', 'Pass'].map((t, i) => (
              <div key={t} className="sf-item" style={{ top: 20 + i * 58, '--v': `clamp(0, calc((var(--p, 0) - ${(i * 0.22).toFixed(2)}) * 6), 1)` }}>{t}</div>
            ))}
          </div>
        </div>
      </ScrollBox>
    </Card>
  )
}

function HorizontalScroll() {
  return (
    <Card title="Horizontal scroll" stageClass="tall">
      <ScrollBox cls="sticky-demo" style={{ width: '100%' }}>
        <div className="sd-inner">
          <div className="sd-pin">
            <div className="hscroll" style={{ width: '100%' }}>
              <div className="hscroll-track">{['Car', 'Bike', 'Test', 'Road', 'Signs', 'Licence'].map((t) => <span key={t}>{t}</span>)}</div>
            </div>
          </div>
        </div>
      </ScrollBox>
    </Card>
  )
}

function StickyScroll() {
  return (
    <Card title="Sticky scroll animation" stageClass="tall">
      <ScrollBox cls="sticky-demo" style={{ width: '100%' }}>
        <div className="sd-inner">
          <div className="sd-pin"><div className="sd-dot" /><div className="sd-bar"><i /></div></div>
        </div>
      </ScrollBox>
    </Card>
  )
}

function ScrollProgress() {
  return (
    <Card title="Scroll progress" stageClass="tall">
      <ScrollBox cls="sticky-demo" style={{ width: '100%' }}>
        <div className="sd-inner" style={{ textAlign: 'left' }}>
          <div style={{ position: 'sticky', top: 0, height: 8, background: 'rgba(0,0,0,.18)', zIndex: 2 }}>
            <div style={{ height: '100%', background: 'linear-gradient(90deg,#ffc400,#b91c22)', transformOrigin: 'left', transform: 'scaleX(var(--p, 0))' }} />
          </div>
          <p style={{ padding: '.8rem' }}>The bar at the top of this box fills as you scroll. The same idea runs along the top of every page on this site.</p>
        </div>
      </ScrollBox>
    </Card>
  )
}

const REVEAL_TEXT = 'Learn the rules, practise on the road and drive away with your licence'.split(' ')
function TextReveal() {
  return (
    <Card title="Text reveal on scroll" stageClass="tall">
      <ScrollBox cls="sticky-demo" style={{ width: '100%' }}>
        <div className="sd-inner">
          <div className="sd-pin" style={{ padding: '0 1rem' }}>
            <p className="word-reveal">
              {REVEAL_TEXT.map((w, i) => <span key={i} style={{ opacity: `clamp(.18, calc(.18 + (var(--p, 0) * 1.3 - ${(i / REVEAL_TEXT.length).toFixed(2)}) * 6), 1)` }}>{w} </span>)}
            </p>
          </div>
        </div>
      </ScrollBox>
    </Card>
  )
}

function FlipCard() {
  const [flipped, setFlipped] = useState(false)
  return (
    <Card title="3D card flip">
      <div className={`card3d${flipped ? ' flipped' : ''}`} role="button" tabIndex={0} aria-pressed={flipped}
           onClick={() => setFlipped((f) => !f)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFlipped((f) => !f) } }}>
        <div className="card3d-in"><div className="card3d-f">Learner</div><div className="card3d-b">Licence!</div></div>
      </div>
    </Card>
  )
}

const Cube = ({ cls }) => <div className="scene3d"><div className={`cube ${cls}`}>{['F', 'R', 'B', 'L', 'T', 'D'].map((f) => <i key={f}>{f}</i>)}</div></div>

function Mouse3D() {
  const ref = useRef(null)
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--mx', (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(3))
    ref.current.style.setProperty('--my', (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3))
  }
  return (
    <Card title="Interactive 3D mouse movement" stageClass="tall">
      <div ref={ref} className="mouse3d" onPointerMove={move} onPointerLeave={() => { ref.current.style.setProperty('--mx', 0); ref.current.style.setProperty('--my', 0) }}>
        <div className="mouse3d-in"><span>back</span><span>mid</span><span>front</span></div>
      </div>
    </Card>
  )
}

const LETTERS = 'DRIVE SAFE'.split('')
function Letters() {
  const [n, replay] = useReplay(true, 4200)
  return <Card title="Letter-by-letter reveal" onReplay={replay}><div key={n} className="t-big t-letters" aria-label="DRIVE SAFE">{LETTERS.map((c, i) => <span key={i} aria-hidden="true" style={{ '--i': i }}>{c === ' ' ? ' ' : c}</span>)}</div></Card>
}

function useCycle(words, ms) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (prefersReducedMotion()) return undefined
    const id = setInterval(() => setI((v) => (v + 1) % words.length), ms)
    return () => clearInterval(id)
  }, [words, ms])
  return [i, words[i]]
}

const TYPE_WORDS = ['Book a class', 'Pass your test', 'Get your licence']
function Typewriter() {
  const [text, setText] = useState(() => (prefersReducedMotion() ? TYPE_WORDS[0] : ''))
  useEffect(() => {
    if (prefersReducedMotion()) return undefined
    let w = 0, c = 0, del = false, id
    const step = () => {
      const word = TYPE_WORDS[w]
      c += del ? -1 : 1
      setText(word.slice(0, c))
      let wait = del ? 40 : 90
      if (!del && c === word.length) { del = true; wait = 1100 } else if (del && c === 0) { del = false; w = (w + 1) % TYPE_WORDS.length; wait = 300 }
      id = setTimeout(step, wait)
    }
    id = setTimeout(step, 400)
    return () => clearTimeout(id)
  }, [])
  return <Card title="Typewriter effect"><div className="t-big t-caret" aria-label={TYPE_WORDS.join(', ')}>{text}</div></Card>
}

const SCRAMBLE_WORDS = ['SRIDHAR', 'DRIVING', 'SCHOOL']
const GLYPHS = '!<>-_\\/[]{}=+*^?#'
function Scramble() {
  const [text, setText] = useState(SCRAMBLE_WORDS[0])
  const [i] = useCycle(SCRAMBLE_WORDS, 2600)
  useEffect(() => {
    const target = SCRAMBLE_WORDS[i]
    if (prefersReducedMotion()) return undefined
    let frame = 0
    const id = setInterval(() => {
      frame++
      setText(target.split('').map((ch, k) => (k < frame / 3 ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(''))
      if (frame / 3 >= target.length) clearInterval(id)
    }, 40)
    return () => clearInterval(id)
  }, [i])
  return <Card title="Text scramble"><div className="t-big" style={{ fontFamily: 'monospace', letterSpacing: '.12em' }} aria-label={SCRAMBLE_WORDS[i]}>{prefersReducedMotion() ? SCRAMBLE_WORDS[i] : text}</div></Card>
}

const MORPH_WORDS = ['Learn', 'Practise', 'Drive', 'Succeed']
function Morph() {
  const [i, w] = useCycle(MORPH_WORDS, 1800)
  return <Card title="Text morphing"><div className="t-big" aria-live="off"><span key={i} className="t-morph-w">{w}</span></div></Card>
}

const WAVE = 'Drive with us'.split('')
function WaveText() {
  return <Card title="Wave text"><div className="t-big t-wave" aria-label="Drive with us">{WAVE.map((c, i) => <span key={i} aria-hidden="true" style={{ '--i': i }}>{c === ' ' ? ' ' : c}</span>)}</div></Card>
}

function Magnetic() {
  return (
    <Card title="Magnetic buttons">
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', padding: '1rem' }}>
        <button type="button" className="primary magnet" data-magnet>Book now</button>
        <button type="button" className="ghost magnet" data-magnet>Call us</button>
      </div>
      <p className="lab-note">Move the pointer close to a button.</p>
    </Card>
  )
}

function Follower() {
  const ref = useRef(null)
  useEffect(() => {
    const box = ref.current
    const dots = [...box.querySelectorAll('.follow-dot')]
    const m = { x: 80, y: 60 }
    const pts = dots.map(() => ({ x: 80, y: 60 }))
    let raf = 0
    const tick = () => {
      let moving = false
      dots.forEach((d, i) => {
        const prev = i === 0 ? m : pts[i - 1]
        pts[i].x += (prev.x - pts[i].x) * 0.28; pts[i].y += (prev.y - pts[i].y) * 0.28
        if (Math.abs(prev.x - pts[i].x) > 0.2 || Math.abs(prev.y - pts[i].y) > 0.2) moving = true
        d.style.transform = `translate(${pts[i].x - 8}px, ${pts[i].y - 8}px) scale(${1 - i * 0.12})`
      })
      raf = moving ? requestAnimationFrame(tick) : 0
    }
    const move = (e) => { const r = box.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; if (!raf) raf = requestAnimationFrame(tick) }
    box.addEventListener('pointermove', move)
    tick()
    return () => { box.removeEventListener('pointermove', move); if (raf) cancelAnimationFrame(raf) }
  }, [])
  const colors = ['#ffc400', '#e8a400', '#b91c22', '#0e7c47', '#2b6cb0']
  return (
    <Card title="Cursor-following objects" stageClass="tall">
      <div ref={ref} style={{ position: 'absolute', inset: 0 }}>
        {colors.map((c) => <i key={c} className="follow-dot" style={{ background: c }} />)}
        <p className="lab-note" style={{ position: 'absolute', left: 8, bottom: 6 }}>Move the pointer here</p>
      </div>
    </Card>
  )
}

function HoverEffects() {
  return (
    <Card title="Hover effects">
      <div className="hover-grid">
        <button type="button" className="hv hv-1">Lift</button>
        <button type="button" className="hv hv-2">Fill</button>
        <button type="button" className="hv hv-3">Invert</button>
        <button type="button" className="hv hv-4">Pop</button>
      </div>
    </Card>
  )
}

function Spotlight() {
  const ref = useRef(null)
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--sx', `${e.clientX - r.left}px`)
    ref.current.style.setProperty('--sy', `${e.clientY - r.top}px`)
  }
  return (
    <Card title="Spotlight effect" stageClass="tall">
      <div ref={ref} style={{ position: 'absolute', inset: 0 }} onPointerMove={move}>
        <div className="spot-bg">Hidden message</div>
        <div className="spot-lit">Hidden message</div>
      </div>
    </Card>
  )
}

function TiltDemo() {
  return <Card title="Tilt effect" stageClass="tall"><div className="tilt tilt-card" data-tilt>Hover me</div></Card>
}

function RippleDemo() {
  return <Card title="Click ripple effect"><button type="button" className="primary ripple-host" style={{ padding: '1rem 2rem' }}>Click me</button></Card>
}

const WAVE_PATH = 'M0,50 Q25,20 50,50 T100,50 T150,50 T200,50 V100 H0 Z'
function BgCard({ title, cls, children, label }) {
  return (
    <Card title={title} stageClass="tall">
      <div className={`bg-fx ${cls || ''}`}>{children}</div>
      {label && <span className="bg-label">{label}</span>}
    </Card>
  )
}

function SvgDraw() {
  return (
    <Card title="SVG animation" stageClass="tall">
      <svg viewBox="0 0 200 120" width="100%" height="100%" className="svg-draw" role="img" aria-label="A car drawn line by line with spinning wheels" style={{ maxHeight: 200 }}>
        <path className="s1" pathLength="400" d="M20 80 L20 62 Q22 54 32 52 L56 50 L72 32 Q76 28 84 28 L118 28 Q126 28 130 34 L144 50 L170 54 Q180 56 180 66 L180 80 Z" />
        <path className="s2" pathLength="400" d="M78 34 L70 50 L108 50 L108 34 Z" />
        <path className="s3" pathLength="400" d="M20 80 L180 80" />
        <circle className="s4" pathLength="400" cx="58" cy="82" r="14" />
        <circle className="s4" pathLength="400" cx="142" cy="82" r="14" />
        <g stroke="var(--text)" strokeWidth="3" strokeLinecap="round">
          <line className="svg-car-wheel" x1="50" y1="82" x2="66" y2="82" /><line className="svg-car-wheel" x1="134" y1="82" x2="150" y2="82" />
        </g>
      </svg>
    </Card>
  )
}

const TRANSITIONS = [['smooth', 'Smooth'], ['blur', 'Blur'], ['curtain', 'Curtain reveal'], ['circle', 'Circular reveal'], ['morph', 'Morphing'], ['loading', 'Loading screen']]
function PageTransitions() {
  const [page, setPage] = useState('a')
  const [fx, setFx] = useState({ kind: '', go: false, n: 0 })
  const timers = useRef([])
  const seq = useRef(0)
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)) }
  const swap = () => setPage((p) => (p === 'a' ? 'b' : 'a'))
  const run = (kind) => {
    timers.current.forEach(clearTimeout); timers.current = []
    seq.current += 1
    const n = seq.current
    if (kind === 'smooth') { swap(); setFx({ kind, go: false, n }); return }
    if (kind === 'blur') { setFx({ kind, go: true, n }); later(() => { swap(); setFx({ kind: '', go: false, n }) }, 260); return }
    if (kind === 'curtain') { setFx({ kind, go: true, n }); later(swap, 480); later(() => setFx({ kind, go: false, n }), 560); return }
    if (kind === 'circle') { setFx({ kind, go: true, n }); later(swap, 740); later(() => setFx({ kind, go: false, n }), 820); return }
    if (kind === 'morph') { setFx({ kind, go: true, n }); later(swap, 380); later(() => setFx({ kind: '', go: false, n }), 950); return }
    setFx({ kind: 'loading', go: true, n }); later(swap, 800); later(() => setFx({ kind: 'loading', go: false, n }), 1700)
  }
  return (
    <div className="lab-card span2">
      <h3>Page transitions (try each one)</h3>
      <div className="pt-btns">{TRANSITIONS.map(([k, t]) => <button key={k} type="button" className="ghost" onClick={() => run(k)}>{t}</button>)}</div>
      <div className="pt-stage">
        <div key={`${page}-${fx.kind === 'smooth' ? fx.n : 0}`} className={`pt-page ${page}${fx.kind === 'blur' && fx.go ? ' blur-out' : ''}${fx.kind === 'smooth' ? ' page-in' : ''}`}>
          {page === 'a' ? 'Page one' : 'Page two'}
        </div>
        <div className={`pt-curtain${fx.kind === 'curtain' && fx.go ? ' go' : ''}`} aria-hidden="true"><i /><i /></div>
        <div className={`pt-circle${fx.kind === 'circle' && fx.go ? ' go' : ''}`} aria-hidden="true" />
        {fx.kind === 'morph' && fx.go && <div key={fx.n} className="pt-morph go" aria-hidden="true" />}
        <div className={`pt-loader${fx.kind === 'loading' && fx.go ? '' : ' hide'}`} aria-hidden="true">
          <div className="pt-wheel" /><div className="pt-load-bar"><i /></div>
        </div>
      </div>
      <p className="lab-note">The whole site also fades and un-blurs each time you change page, and the loading screen plays when the site opens.</p>
    </div>
  )
}

export default function AnimationsPage() {
  return (
    <div className="lab">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
        <filter id="liquid-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b" /><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" /></filter>
      </svg>
      <header>
        <h1>Animations</h1>
        <p className="lab-intro">Every effect used on this site, live. Tap or hover to try them. If your device is set to reduce motion, they stay still.</p>
      </header>

      <section className="lab-sec"><h2>CSS animations</h2>
        <div className="lab-grid">
          {CSS_DEMOS.map(([t, c, f]) => <CssDemo key={c} title={t} cls={c} finite={f} />)}
          <Typing />
        </div>
      </section>

      <section className="lab-sec"><h2>Scroll animations</h2>
        <div className="lab-grid">
          <ScrollReveal /><Parallax /><ScrollFade /><HorizontalScroll /><StickyScroll /><ScrollProgress /><TextReveal />
        </div>
      </section>

      <section className="lab-sec"><h2>3D animations</h2>
        <div className="lab-grid">
          <FlipCard />
          <Card title="3D rotation" stageClass="tall"><Cube cls="spin" /></Card>
          <Card title="3D object floating" stageClass="tall"><Cube cls="floaty" /><span className="cube-shadow" aria-hidden="true" /></Card>
          <Mouse3D />
          <Suspense fallback={<p className="lab-note">Loading 3D scenes…</p>}><AdvancedLab /></Suspense>
        </div>
      </section>

      <section className="lab-sec"><h2>Text animations</h2>
        <div className="lab-grid">
          <Typewriter /><Scramble />
          <Card title="Gradient text"><div className="t-big t-grad">Sridhar Driving School</div></Card>
          <Letters />
          <Card title="Glitch text"><div className="t-big t-glitch" data-text="LEARN FAST">LEARN FAST</div></Card>
          <Morph /><WaveText />
        </div>
      </section>

      <section className="lab-sec"><h2>Mouse interaction</h2>
        <div className="lab-grid">
          <Card title="Custom cursor"><p className="lab-note">On a computer the yellow dot and ring that follow your pointer are this effect. They grow over links and buttons.</p></Card>
          <Magnetic /><Follower /><HoverEffects /><Spotlight /><TiltDemo /><RippleDemo />
        </div>
      </section>

      <section className="lab-sec"><h2>Background animations</h2>
        <div className="lab-grid">
          <BgCard title="Animated gradient" cls="bg-gradient" />
          <Card title="Particle background" stageClass="tall"><CanvasFx mode="particles" label="Moving particles joined by lines" /></Card>
          <BgCard title="Animated waves" cls="bg-wave"><svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><path className="w3" d={WAVE_PATH} /><path className="w2" d={WAVE_PATH} transform="translate(0 6)" /><path className="w1" d={WAVE_PATH} transform="translate(0 12)" /></svg></BgCard>
          <BgCard title="Moving grid" cls="bg-grid" />
          <Card title="Starfield" stageClass="tall"><CanvasFx mode="stars" label="Stars flying past" /></Card>
          <BgCard title="Liquid background" cls="bg-liquid"><div className="goo"><i /><i /><i /><i /></div></BgCard>
          <BgCard title="Aurora effect" cls="bg-aurora"><i /><i /><i /></BgCard>
          <Card title="Smoke effect" stageClass="tall"><CanvasFx mode="smoke" label="Smoke rising" /></Card>
        </div>
      </section>

      <section className="lab-sec"><h2>Advanced animations</h2>
        <div className="lab-grid">
          <SvgDraw />
          <Card title="WebGL shader" stageClass="tall"><WebGLShader /></Card>
          <Card title="Canvas animation" stageClass="tall"><CanvasFx mode="balls" label="Balls bouncing on a canvas" /></Card>
          <Card title="Physics (click to add balls)" stageClass="tall"><CanvasFx mode="physics" label="Balls falling with gravity. Click to add more." /></Card>
        </div>
        <p className="lab-note">Three.js, GSAP and Lottie demos are in the 3D section above.</p>
      </section>

      <section className="lab-sec"><h2>Page transitions</h2>
        <div className="lab-grid"><PageTransitions /></div>
      </section>
    </div>
  )
}
