import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from './hooks.js'

const rnd = (a, b) => a + Math.random() * (b - a)
const COLORS = ['#ffc400', '#b91c22', '#0e7c47', '#2b6cb0', '#f2f2f2']

// Each mode returns { draw(ctx, w, h, dt), move(x, y), click(x, y) }.
const MODES = {
  particles() {
    const ps = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), vx: rnd(-0.03, 0.03), vy: rnd(-0.03, 0.03) }))
    const m = { x: -1, y: -1 }
    return {
      move: (x, y) => { m.x = x; m.y = y },
      draw(ctx, w, h, dt) {
        ctx.fillStyle = '#0b0f14'; ctx.fillRect(0, 0, w, h)
        for (const p of ps) {
          p.x += p.vx * dt; p.y += p.vy * dt * (w / h)
          if (p.x < 0 || p.x > 1) p.vx *= -1
          if (p.y < 0 || p.y > 1) p.vy *= -1
          const dx = p.x * w - m.x, dy = p.y * h - m.y, d = Math.hypot(dx, dy)
          if (d < 70 && d > 0) { p.x += (dx / d) * 0.004; p.y += (dy / d) * 0.004 * (w / h) }
        }
        for (let i = 0; i < ps.length; i++) {
          const a = ps[i]
          for (let j = i + 1; j < ps.length; j++) {
            const b = ps[j]
            const d = Math.hypot((a.x - b.x) * w, (a.y - b.y) * h)
            if (d < 70) { ctx.strokeStyle = `rgba(255,196,0,${(1 - d / 70) * 0.7})`; ctx.beginPath(); ctx.moveTo(a.x * w, a.y * h); ctx.lineTo(b.x * w, b.y * h); ctx.stroke() }
          }
          ctx.fillStyle = '#ffc400'; ctx.beginPath(); ctx.arc(a.x * w, a.y * h, 2, 0, 7); ctx.fill()
        }
      },
    }
  },
  stars() {
    const stars = Array.from({ length: 140 }, () => ({ x: rnd(-1, 1), y: rnd(-1, 1), z: Math.random() }))
    return {
      draw(ctx, w, h, dt) {
        ctx.fillStyle = '#04060d'; ctx.fillRect(0, 0, w, h)
        for (const s of stars) {
          s.z -= 0.006 * dt
          if (s.z <= 0.02) { s.x = rnd(-1, 1); s.y = rnd(-1, 1); s.z = 1 }
          const px = (s.x / s.z) * w * 0.25 + w / 2, py = (s.y / s.z) * h * 0.25 + h / 2
          const qx = (s.x / (s.z + 0.04)) * w * 0.25 + w / 2, qy = (s.y / (s.z + 0.04)) * h * 0.25 + h / 2
          ctx.strokeStyle = `rgba(255,255,255,${Math.min(1, 1.2 - s.z)})`; ctx.lineWidth = (1 - s.z) * 2.2 + 0.3
          ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(px, py); ctx.stroke()
        }
      },
    }
  },
  smoke() {
    let puffs = []
    return {
      draw(ctx, w, h, dt) {
        ctx.fillStyle = '#12161c'; ctx.fillRect(0, 0, w, h)
        if (Math.random() < 0.5 * dt) puffs.push({ x: w / 2 + rnd(-14, 14), y: h + 10, r: rnd(14, 24), vx: rnd(-0.25, 0.25), vy: rnd(0.6, 1.1), a: 0.35 })
        for (const p of puffs) {
          p.x += (p.vx + Math.sin(p.y / 25) * 0.25) * dt; p.y -= p.vy * dt; p.r += 0.35 * dt; p.a -= 0.0034 * dt
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r)
          g.addColorStop(0, `rgba(210,215,222,${Math.max(0, p.a)})`); g.addColorStop(1, 'rgba(210,215,222,0)')
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill()
        }
        puffs = puffs.filter((p) => p.a > 0)
      },
    }
  },
  // Plain canvas animation: balls bouncing around and leaving a fading trail.
  balls() {
    const bs = Array.from({ length: 7 }, (_, i) => ({ x: rnd(30, 200), y: rnd(30, 120), vx: rnd(-2.2, 2.2) || 1, vy: rnd(-2.2, 2.2) || 1, r: rnd(8, 16), c: COLORS[i % COLORS.length] }))
    return {
      draw(ctx, w, h, dt) {
        ctx.fillStyle = 'rgba(20,24,28,0.22)'; ctx.fillRect(0, 0, w, h)
        for (const b of bs) {
          b.x += b.vx * dt; b.y += b.vy * dt
          if (b.x < b.r || b.x > w - b.r) { b.vx *= -1; b.x = Math.min(w - b.r, Math.max(b.r, b.x)) }
          if (b.y < b.r || b.y > h - b.r) { b.vy *= -1; b.y = Math.min(h - b.r, Math.max(b.r, b.y)) }
          ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill()
        }
      },
    }
  },
  // Physics: gravity, floor and wall bounce, ball-to-ball collisions. Click or tap to drop another ball.
  physics() {
    const bs = []
    const add = (x, y) => { bs.push({ x, y, vx: rnd(-2, 2), vy: 0, r: rnd(9, 17), c: COLORS[bs.length % COLORS.length] }); if (bs.length > 40) bs.shift() }
    for (let i = 0; i < 8; i++) add(rnd(30, 220), rnd(10, 60))
    return {
      click: add,
      draw(ctx, w, h, dt) {
        ctx.fillStyle = '#14181c'; ctx.fillRect(0, 0, w, h)
        for (const b of bs) {
          b.vy += 0.35 * dt; b.x += b.vx * dt; b.y += b.vy * dt
          if (b.y > h - b.r) { b.y = h - b.r; b.vy *= -0.72; b.vx *= 0.985 }
          if (b.x < b.r) { b.x = b.r; b.vx *= -0.8 }
          if (b.x > w - b.r) { b.x = w - b.r; b.vx *= -0.8 }
        }
        for (let i = 0; i < bs.length; i++) {
          for (let j = i + 1; j < bs.length; j++) {
            const a = bs[i], b = bs[j]
            const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r
            if (d > 0 && d < min) {
              const nx = dx / d, ny = dy / d, push = (min - d) / 2
              a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push
              const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
              if (rel < 0) { a.vx += nx * rel; a.vy += ny * rel; b.vx -= nx * rel; b.vy -= ny * rel }
            }
          }
        }
        for (const b of bs) { ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill() }
      },
    }
  },
}

export default function CanvasFx({ mode, label }) {
  const wrap = useRef(null)
  const canvas = useRef(null)

  useEffect(() => {
    const cv = canvas.current, box = wrap.current
    const ctx = cv.getContext('2d')
    const fx = MODES[mode]()
    const reduce = prefersReducedMotion()
    let w = 0, h = 0, raf = 0, last = 0, visible = true
    const size = () => {
      const r = box.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = Math.max(1, Math.round(r.width)); h = Math.max(1, Math.round(r.height))
      cv.width = w * dpr; cv.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const loop = (t) => {
      raf = 0
      const dt = Math.min(3, (t - last) / 16.67 || 1); last = t
      fx.draw(ctx, w, h, dt)
      if (visible && !reduce) raf = requestAnimationFrame(loop)
    }
    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop) } }
    size()
    start()
    const ro = new ResizeObserver(() => { size(); fx.draw(ctx, w, h, 1) })
    ro.observe(box)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start() }, { threshold: 0.05 })
    io.observe(box)
    const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
    const onMove = (e) => fx.move?.(...pos(e))
    const onLeave = () => fx.move?.(-1, -1)
    const onClick = (e) => fx.click?.(...pos(e))
    cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerleave', onLeave); cv.addEventListener('pointerdown', onClick)
    return () => { if (raf) cancelAnimationFrame(raf); visible = false; ro.disconnect(); io.disconnect(); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerleave', onLeave); cv.removeEventListener('pointerdown', onClick) }
  }, [mode])

  return (
    <div ref={wrap} className="bg-fx">
      <canvas ref={canvas} style={{ width: '100%', height: '100%', display: 'block', touchAction: 'manipulation' }} role="img" aria-label={label} />
    </div>
  )
}
