import { useEffect, useRef } from 'react'

const ParticleNetwork = ({ className = '', particleCount = 28, color = '167, 139, 250', connectionDist = 150, mouseRadius = 130 }) => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animationId
    let particles = []
    const mouse = { x: -9999, y: -9999 }

    const SPEED = 0.3

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const createParticles = () => {
      const w = canvas.getBoundingClientRect().width
      const h = canvas.getBoundingClientRect().height
      particles = []
      for (let i = 0; i < particleCount; i++) {
        const vx = (Math.random() - 0.5) * SPEED
        const vy = (Math.random() - 0.5) * SPEED
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx, vy,
          baseVx: vx,
          baseVy: vy,
          r: Math.random() * 1.8 + 0.6,
          opacity: Math.random() * 0.35 + 0.12,
        })
      }
    }

    // Listen on document so interaction works even when content is above canvas
    const onMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
      // Only activate if mouse is within canvas bounds
      if (mouse.x < 0 || mouse.x > rect.width || mouse.y < 0 || mouse.y > rect.height) {
        mouse.x = -9999
        mouse.y = -9999
      }
    }

    const onMouseLeave = () => {
      mouse.x = -9999
      mouse.y = -9999
    }

    const draw = () => {
      const rect = canvas.getBoundingClientRect()
      const w = rect.width
      const h = rect.height
      ctx.clearRect(0, 0, w, h)

      for (const p of particles) {
        // Mouse push interaction
        const dxM = p.x - mouse.x
        const dyM = p.y - mouse.y
        const distM = Math.sqrt(dxM * dxM + dyM * dyM)
        if (distM < mouseRadius && distM > 0) {
          const force = (mouseRadius - distM) / mouseRadius * 1.2
          p.vx += (dxM / distM) * force
          p.vy += (dyM / distM) * force
        }

        // Friction
        p.vx += (p.baseVx - p.vx) * 0.04
        p.vy += (p.baseVy - p.vy) * 0.04

        p.x += p.vx
        p.y += p.vy

        if (p.x < 0 || p.x > w) { p.vx *= -1; p.baseVx *= -1; p.x = Math.max(0, Math.min(w, p.x)) }
        if (p.y < 0 || p.y > h) { p.vy *= -1; p.baseVy *= -1; p.y = Math.max(0, Math.min(h, p.y)) }
      }

      // Particle-to-particle connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < connectionDist) {
            const alpha = (1 - dist / connectionDist) * 0.14
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.strokeStyle = `rgba(${color}, ${alpha})`
            ctx.lineWidth = 0.6
            ctx.stroke()
          }
        }
      }

      // Mouse-to-particle connections
      if (mouse.x > -999) {
        for (const p of particles) {
          const dx = p.x - mouse.x
          const dy = p.y - mouse.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < mouseRadius * 1.5) {
            const alpha = (1 - dist / (mouseRadius * 1.5)) * 0.3
            ctx.beginPath()
            ctx.moveTo(mouse.x, mouse.y)
            ctx.lineTo(p.x, p.y)
            ctx.strokeStyle = `rgba(${color}, ${alpha})`
            ctx.lineWidth = 0.9
            ctx.stroke()
          }
        }
        // Mouse glow dot
        ctx.beginPath()
        ctx.arc(mouse.x, mouse.y, 3, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${color}, 0.4)`
        ctx.fill()
      }

      // Draw particles
      for (const p of particles) {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${color}, ${p.opacity})`
        ctx.fill()
      }

      animationId = requestAnimationFrame(draw)
    }

    resize()
    createParticles()
    draw()

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseleave', onMouseLeave)

    const handleResize = () => { resize(); createParticles() }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(animationId)
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseleave', onMouseLeave)
      window.removeEventListener('resize', handleResize)
    }
  }, [particleCount, color, connectionDist, mouseRadius])

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      style={{ opacity: 1 }}
    />
  )
}

export default ParticleNetwork
