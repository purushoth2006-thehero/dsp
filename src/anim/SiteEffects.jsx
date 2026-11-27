import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from './hooks.js'

// Site-wide effects: scroll progress bar, custom cursor, click ripple, scroll reveal, tilt and magnetic hover.
export default function SiteEffects() {
  const bar = useRef(null)
  const dot = useRef(null)
  const ring = useRef(null)

  useEffect(() => {
    const root = document.documentElement
    let raf = 0
    const progress = () => {
      raf = 0
      const max = root.scrollHeight - root.clientHeight
      bar.current?.style.setProperty('--sp', max > 0 ? String(Math.min(1, window.scrollY / max)) : '0')
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(progress) }
    progress()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [])

  // Scroll reveal: anything marked data-reveal fades in once it is on screen, including pages that load later.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined
    const seen = new WeakSet()
    const reduce = prefersReducedMotion()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
      }
    }, { threshold: 0.15 })
    const scan = () => {
      document.querySelectorAll('[data-reveal]').forEach((el) => {
        if (seen.has(el)) return
        seen.add(el)
        if (reduce) el.classList.add('in'); else io.observe(el)
      })
    }
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => { mo.disconnect(); io.disconnect() }
  }, [])

  // Custom cursor (mouse only).
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return undefined
    const root = document.documentElement
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0
    const tick = () => {
      rx += (x - rx) * 0.2; ry += (y - ry) * 0.2
      if (dot.current) dot.current.style.transform = `translate(${x}px, ${y}px)`
      if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px)`
      raf = (Math.abs(x - rx) > 0.1 || Math.abs(y - ry) > 0.1) ? requestAnimationFrame(tick) : 0
    }
    const move = (e) => {
      x = e.clientX; y = e.clientY
      root.classList.add('has-cursor')
      ring.current?.classList.toggle('big', !!e.target.closest?.('a, button, [role="button"], summary, label'))
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const leave = () => root.classList.remove('has-cursor')
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave)
      root.classList.remove('has-cursor'); if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  // Click ripple, tilt and magnetic hover, found by class or data attribute so any page can opt in.
  useEffect(() => {
    if (prefersReducedMotion()) return undefined
    const down = (e) => {
      const host = e.target.closest?.('.ripple-host, .site .primary, .site .ghost, .site .hv')
      if (!host) return
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative'
      host.style.overflow = 'hidden'
      const r = host.getBoundingClientRect()
      const size = Math.max(r.width, r.height) * 2
      const w = document.createElement('span')
      w.className = 'ripple-wave'
      w.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`
      host.appendChild(w)
      setTimeout(() => w.remove(), 700)
    }
    const move = (e) => {
      const t = e.target.closest?.('[data-tilt]')
      if (t) {
        const r = t.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width - 0.5
        const py = (e.clientY - r.top) / r.height - 0.5
        t.style.transform = `perspective(600px) rotateX(${(-py * 16).toFixed(2)}deg) rotateY(${(px * 16).toFixed(2)}deg) scale(1.04)`
      }
      document.querySelectorAll('[data-magnet]').forEach((m) => {
        const r = m.getBoundingClientRect()
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2
        const dx = e.clientX - cx, dy = e.clientY - cy
        const near = Math.hypot(dx, dy) < Math.max(r.width, r.height) * 0.9
        m.style.transform = near ? `translate(${(dx * 0.3).toFixed(1)}px, ${(dy * 0.3).toFixed(1)}px)` : ''
      })
    }
    const out = (e) => {
      const t = e.target.closest?.('[data-tilt]')
      if (t && !t.contains(e.relatedTarget)) t.style.transform = ''
    }
    document.addEventListener('pointerdown', down)
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerout', out)
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('pointermove', move); document.removeEventListener('pointerout', out) }
  }, [])

  return (
    <>
      <div className="scroll-progress" ref={bar} aria-hidden="true"><i /></div>
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
      <div className="cursor-ring" ref={ring} aria-hidden="true" />
    </>
  )
}
