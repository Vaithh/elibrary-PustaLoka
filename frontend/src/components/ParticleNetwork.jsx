import { useEffect, useRef } from 'react'

const ParticleNetwork = ({
  className = '',
  particleCount = 60,
  color = '250, 204, 21',         // Emas utama (#FACC15)
  accentColor = '196, 181, 253',  // Aksen lavender Gunadarma (#C4B5FD)
  connectionDist = 165,
  mouseRadius = 160,
  maxPush = 62,
}) => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animationId
    let width = 0
    let height = 0

    const mouse = { x: -9999, y: -9999 }
    const parallax = { x: 0, y: 0 }
    const parallaxTarget = { x: 0, y: 0 }
    const ripples = []

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    // Sebar posisi rumah tetap (0..1) merata dalam grid acak + lapisan kedalaman 3D (depth)
    const cols = Math.max(4, Math.round(Math.sqrt(particleCount * 1.8)))
    const rows = Math.max(3, Math.ceil(particleCount / cols))
    const particles = []

    for (let i = 0; i < particleCount; i++) {
      const col = i % cols
      const row = Math.floor(i / cols)
      const homeRx = Math.min(0.96, Math.max(0.04, (col + 0.15 + Math.random() * 0.7) / cols))
      const homeRy = Math.min(0.94, Math.max(0.06, (row + 0.15 + Math.random() * 0.7) / rows))
      const depth = 0.45 + Math.random() * 0.55 // 0.45 (jauh) .. 1.0 (dekat)
      const isAccent = i % 4 === 0

      particles.push({
        homeRx,
        homeRy,
        depth,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        glow: 0,
        initialized: false,
        phase: Math.random() * Math.PI * 2,
        bobSpeedX: 0.00045 + Math.random() * 0.00045,
        bobSpeedY: 0.0004 + Math.random() * 0.00045,
        bobAmp: (5 + Math.random() * 7) * depth,
        size: (1.3 + Math.random() * 1.6) * (0.65 + depth * 0.5),
        opacity: (0.3 + Math.random() * 0.42) * (0.6 + depth * 0.4),
        rgb: isAccent ? accentColor : color,
      })
    }

    // Sinyal cahaya (pulses) yang mengalir sepanjang garis jaringan
    const pulseCount = Math.min(6, Math.max(2, Math.floor(particleCount / 11)))
    const pulses = Array.from({ length: pulseCount }, () => ({
      a: -1,
      b: -1,
      t: Math.random(),
      speed: 0.009 + Math.random() * 0.008,
    }))

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      if (!width || !height) return
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      for (const p of particles) {
        if (!p.initialized) {
          p.x = p.homeRx * width
          p.y = p.homeRy * height
          p.initialized = true
        }
      }
    }

    const onMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top
      if (mx >= 0 && mx <= rect.width && my >= 0 && my <= rect.height) {
        mouse.x = mx
        mouse.y = my
        parallaxTarget.x = (mx / Math.max(1, rect.width) - 0.5) * -22
        parallaxTarget.y = (my / Math.max(1, rect.height) - 0.5) * -14
      } else {
        mouse.x = -9999
        mouse.y = -9999
        parallaxTarget.x = 0
        parallaxTarget.y = 0
      }
    }

    const onMouseLeave = () => {
      mouse.x = -9999
      mouse.y = -9999
      parallaxTarget.x = 0
      parallaxTarget.y = 0
    }

    // Gelombang cahaya halus saat klik di area canvas
    const onMouseDown = (e) => {
      if (prefersReduced) return
      const rect = canvas.getBoundingClientRect()
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top
      if (mx >= 0 && mx <= rect.width && my >= 0 && my <= rect.height) {
        if (ripples.length >= 4) ripples.shift()
        ripples.push({
          x: mx,
          y: my,
          radius: 4,
          maxRadius: Math.min(340, Math.max(width, height) * 0.42),
          alpha: 0.55,
        })
      }
    }

    const draw = (time) => {
      if (document.hidden || !width || !height) {
        animationId = requestAnimationFrame(draw)
        return
      }

      ctx.clearRect(0, 0, width, height)

      // Haluskan perpindahan 3D parallax
      parallax.x += (parallaxTarget.x - parallax.x) * 0.06
      parallax.y += (parallaxTarget.y - parallax.y) * 0.06

      // Update gelombang klik
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i]
        r.radius += 5.2
        r.alpha *= 0.96
        if (r.radius >= r.maxRadius || r.alpha < 0.02) {
          ripples.splice(i, 1)
        } else {
          ctx.beginPath()
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2)
          ctx.strokeStyle = `rgba(${color}, ${r.alpha * 0.35})`
          ctx.lineWidth = 1.2
          ctx.stroke()
        }
      }

      // 1. Update posisi partikel (tetap berpaku pada homeRx/homeRy dengan fisika pegas)
      const motion = prefersReduced ? 0.15 : 1
      for (const p of particles) {
        const restX =
          p.homeRx * width +
          parallax.x * p.depth * motion +
          Math.sin(time * p.bobSpeedX + p.phase) * p.bobAmp * motion
        const restY =
          p.homeRy * height +
          parallax.y * p.depth * motion +
          Math.cos(time * p.bobSpeedY + p.phase) * p.bobAmp * motion

        let pushX = 0
        let pushY = 0
        let targetGlow = 0

        if (mouse.x > -999) {
          const dx = restX - mouse.x
          const dy = restY - mouse.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < mouseRadius && dist > 0.01) {
            const strength = 1 - dist / mouseRadius
            const push = strength * strength * maxPush * p.depth
            pushX += (dx / dist) * push
            pushY += (dy / dist) * push
            targetGlow = strength
          }
        }

        // Dorongan lembut dari gelombang klik
        for (const r of ripples) {
          const dx = restX - r.x
          const dy = restY - r.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          const ringDiff = Math.abs(dist - r.radius)
          if (ringDiff < 42 && dist > 0.01) {
            const waveStrength = (1 - ringDiff / 42) * r.alpha
            pushX += (dx / dist) * waveStrength * 38
            pushY += (dy / dist) * waveStrength * 38
            targetGlow = Math.max(targetGlow, waveStrength)
          }
        }

        const targetX = Math.max(12, Math.min(width - 12, restX + pushX))
        const targetY = Math.max(12, Math.min(height - 12, restY + pushY))

        p.vx = (p.vx + (targetX - p.x) * 0.11) * 0.78
        p.vy = (p.vy + (targetY - p.y) * 0.11) * 0.78
        p.x += p.vx
        p.y += p.vy
        p.glow += (targetGlow - p.glow) * 0.12
      }

      // 2. Garis jaringan antar partikel + kumpulkan edge aktif untuk sinyal cahaya
      const activeEdges = []
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const pi = particles[i]
          const pj = particles[j]
          const dx = pi.x - pj.x
          const dy = pi.y - pj.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < connectionDist) {
            const proximityBoost = Math.max(pi.glow, pj.glow) * 0.22
            const alpha = (1 - dist / connectionDist) * (0.24 + proximityBoost)
            ctx.beginPath()
            ctx.moveTo(pi.x, pi.y)
            ctx.lineTo(pj.x, pj.y)
            ctx.strokeStyle = `rgba(${color}, ${alpha})`
            ctx.lineWidth = 0.65 + proximityBoost * 1.4
            ctx.stroke()

            if (activeEdges.length < 60 && dist > 35) activeEdges.push([i, j])
          }
        }
      }

      // 3. Sinyal cahaya mengalir (knowledge pulses) di sepanjang garis jaringan
      if (!prefersReduced && activeEdges.length > 0) {
        for (const pulse of pulses) {
          pulse.t += pulse.speed
          const valid =
            pulse.a >= 0 &&
            pulse.b >= 0 &&
            pulse.t < 1 &&
            Math.hypot(
              particles[pulse.a].x - particles[pulse.b].x,
              particles[pulse.a].y - particles[pulse.b].y
            ) < connectionDist * 1.25

          if (!valid) {
            const edge = activeEdges[Math.floor(Math.random() * activeEdges.length)]
            pulse.a = edge[0]
            pulse.b = edge[1]
            pulse.t = 0
          }

          const pa = particles[pulse.a]
          const pb = particles[pulse.b]
          const px = pa.x + (pb.x - pa.x) * pulse.t
          const py = pa.y + (pb.y - pa.y) * pulse.t
          const fade = Math.sin(pulse.t * Math.PI)

          ctx.beginPath()
          ctx.arc(px, py, 4.5, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${color}, ${fade * 0.22})`
          ctx.fill()

          ctx.beginPath()
          ctx.arc(px, py, 1.7, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(255, 250, 220, ${fade * 0.85})`
          ctx.fill()
        }
      }

      // 4. Garis koneksi bercahaya dari kursor ke partikel terdekat
      if (mouse.x > -999) {
        const cursorDist = mouseRadius * 1.35
        for (const p of particles) {
          const dx = p.x - mouse.x
          const dy = p.y - mouse.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < cursorDist) {
            const alpha = (1 - dist / cursorDist) * 0.5
            ctx.beginPath()
            ctx.moveTo(mouse.x, mouse.y)
            ctx.lineTo(p.x, p.y)
            ctx.strokeStyle = `rgba(${p.rgb}, ${alpha})`
            ctx.lineWidth = 0.95
            ctx.stroke()
          }
        }
        // Halo hangat di titik kursor
        ctx.beginPath()
        ctx.arc(mouse.x, mouse.y, 12, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${color}, 0.08)`
        ctx.fill()

        ctx.beginPath()
        ctx.arc(mouse.x, mouse.y, 2.6, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${color}, 0.75)`
        ctx.fill()
      }

      // 5. Gambar titik partikel (membesar & makin bersinar saat didekati kursor)
      for (const p of particles) {
        const s = p.size * (1 + p.glow * 0.65)
        const op = Math.min(1, p.opacity + p.glow * 0.45)

        ctx.beginPath()
        ctx.arc(p.x, p.y, s * (2.2 + p.glow * 1.2), 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${p.rgb}, ${op * (0.14 + p.glow * 0.14)})`
        ctx.fill()

        ctx.fillStyle = `rgba(${p.rgb}, ${op})`
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s)
      }

      animationId = requestAnimationFrame(draw)
    }

    resize()
    animationId = requestAnimationFrame(draw)

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseleave', onMouseLeave)
    document.addEventListener('mousedown', onMouseDown)

    const resizeObserver = new ResizeObserver(() => resize())
    resizeObserver.observe(canvas)

    return () => {
      cancelAnimationFrame(animationId)
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseleave', onMouseLeave)
      document.removeEventListener('mousedown', onMouseDown)
      resizeObserver.disconnect()
    }
  }, [particleCount, color, accentColor, connectionDist, mouseRadius, maxPush])

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
    />
  )
}

export default ParticleNetwork