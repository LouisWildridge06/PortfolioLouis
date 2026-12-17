import { useEffect, useRef } from 'react'

// Braises qui montent dans la brume. Une seule animation d'ambiance sur toute la page.
export default function Embers() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const ctx = canvas.getContext('2d')
    let w = 0
    let h = 0
    let frame = 0
    let running = true
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      w = r.width
      h = r.height
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const spawn = (fromBottom) => ({
      x: Math.random() * w,
      y: fromBottom ? h + Math.random() * 40 : Math.random() * h,
      r: 0.6 + Math.random() * 1.8,
      vy: 0.15 + Math.random() * 0.45,
      drift: (Math.random() - 0.5) * 0.25,
      phase: Math.random() * Math.PI * 2,
      life: 0.3 + Math.random() * 0.7,
    })

    resize()
    const count = w < 700 ? 28 : 55
    const embers = Array.from({ length: count }, () => spawn(false))

    const tick = (t) => {
      if (!running) return
      ctx.clearRect(0, 0, w, h)
      for (const e of embers) {
        e.y -= e.vy
        e.x += e.drift + Math.sin(t / 1600 + e.phase) * 0.18
        if (e.y < -10) Object.assign(e, spawn(true))
        const fade = Math.min(1, e.y / (h * 0.5))
        const alpha = Math.max(0, fade) * e.life
        ctx.beginPath()
        ctx.fillStyle = `rgba(232, 190, 120, ${alpha})`
        ctx.shadowColor = 'rgba(224, 140, 60, 0.9)'
        ctx.shadowBlur = 8
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2)
        ctx.fill()
      }
      frame = requestAnimationFrame(tick)
    }

    const onVisibility = () => {
      if (document.hidden) {
        running = false
        cancelAnimationFrame(frame)
      } else if (!running) {
        running = true
        frame = requestAnimationFrame(tick)
      }
    }

    frame = requestAnimationFrame(tick)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      running = false
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={ref} className="embers" aria-hidden="true" />
}
