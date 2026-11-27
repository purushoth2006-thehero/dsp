import { useEffect } from 'react'

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Sets --p (0 to 1) and --hs on a scrollable box as it scrolls, so CSS can animate from them with no re-rendering.
export function useScrollVars(ref) {
  useEffect(() => {
    const box = ref.current
    if (!box) return undefined
    let raf = 0
    const update = () => {
      raf = 0
      const max = box.scrollHeight - box.clientHeight
      const p = max > 0 ? Math.min(1, Math.max(0, box.scrollTop / max)) : 0
      box.style.setProperty('--p', p.toFixed(4))
      box.style.setProperty('--hs', p.toFixed(4))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    box.addEventListener('scroll', onScroll, { passive: true })
    return () => { box.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [ref])
}

// Calls run(isVisible) when the element enters or leaves the screen (used to pause canvases that nobody can see).
export function useVisibility(ref, onChange) {
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { onChange(true); return undefined }
    const io = new IntersectionObserver(([e]) => onChange(e.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref])
}
