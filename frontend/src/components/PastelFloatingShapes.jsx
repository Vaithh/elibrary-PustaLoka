import { useEffect, useRef } from 'react'

const PASTEL_COLORS = [
  '250, 204, 21',  // Kuning emas pastel
  '167, 139, 250', // Ungu lavender Gunadarma
  '251, 146, 120', // Peach hangat
  '129, 168, 224', // Biru editorial
  '110, 201, 178', // Hijau sage lembut
]

const PastelFloatingShapes = ({
  className = '',
  shapeCount = 16,
  repelRadius = 175,
  maxPush = 78,
  showBottomBars = true,
}) => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animationId
    let bars = []
    let width = 0
    let height = 0

    const mouse = { x: -9999, y: -9999 }
    const parallax = { x: 0, y: 0 }
    const parallaxTarget = { x: 0, y: 0 }
    const ripples = []

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    // 5 motif perpustakaan yang halus & editorial, berpaku tetap pada homeRx/homeRy
    const types = ['book', 'bookmark', 'sparkle', 'ring', 'circle']
    const cols = Math.max(4, Math.round(Math.sqrt(shapeCount * 1.6)))
    const rows = Math.max(3, Math.ceil(shapeCount / cols))
    const shapes = []

    for (let i = 0; i < shapeCount; i++) {
      const type = types[i % types.length]
      const col = i % cols
      const row = Math.floor(i / cols)
      const homeRx = Math.min(0.94, Math.max(0.06, (col + 0.18 + Math.random() * 0.64) / cols))
      const homeRy = Math.min(0.83, Math.max(0.08, (row + 0.18 + Math.random() * 0.64) / rows))
      const depth = 0.55 + Math.random() * 0.45
      const baseAngle = (Math.random() - 0.5) * 0.65

      const baseSize =
        type === 'circle' || type === 'ring'
          ? 7 + Math.random() * 9
          : type === 'sparkle'
          ? 11 + Math.random() * 8
          : 17 + Math.random() * 14

      shapes.push({
        type,
        homeRx,
        homeRy,
        depth,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        scale: 1,
        initialized: false,
        phase: Math.random() * Math.PI * 2,
        bobSpeedX: 0.00045 + Math.random() * 0.00038,
        bobSpeedY: 0.00042 + Math.random() * 0.00038,
        bobAmp: (6 + Math.random() * 9) * depth,
        size: baseSize,
        baseAngle,
        angle: baseAngle,
        color: PASTEL_COLORS[i % PASTEL_COLORS.length],
        alpha: type === 'circle' || type === 'ring' ? 0.34 : 0.25,
      })
    }

    // Rak punggung buku pastel di bagian bawah
    const buildBars = () => {
      bars = []
      if (!showBottomBars || !width) return
      const barWidth = 12
      const gap = 18
      const count = Math.ceil(width / (barWidth + gap))
      for (let i = 0; i < count; i++) {
        const wave = Math.abs(Math.sin(i * 0.72) * 56 + Math.cos(i * 1.38) * 28)
        const baseHeight = 32 + wave
        bars.push({
          x: i * (barWidth + gap) + 8,
          w: barWidth,
          baseHeight,
          currentHeight: baseHeight,
          offsetX: 0,
          highlight: 0,
          color: PASTEL_COLORS[i % PASTEL_COLORS.length],
          alpha: 0.22 + (i % 3) * 0.05,
        })
      }
    }

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      const rect = canvas.getBoundingClientRect()
      const oldW = width
      width = rect.width
      height = rect.height
      if (!width || !height) return
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      for (const s of shapes) {
        if (!s.initialized) {
          s.x = s.homeRx * width
          s.y = s.homeRy * height
          s.initialized = true
        }
      }
      if (Math.abs(width - oldW) > 30 || !bars.length) buildBars()
    }

    const onMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top
      if (mx >= 0 && mx <= rect.width && my >= 0 && my <= rect.height) {
        mouse.x = mx
        mouse.y = my
        parallaxTarget.x = (mx / Math.max(1, rect.width) - 0.5) * -18
        parallaxTarget.y = (my / Math.max(1, rect.height) - 0.5) * -12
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

    // Gelombang hembusan lembut saat klik
    const onMouseDown = (e) => {
      if (prefersReduced) return
      const rect = canvas.getBoundingClientRect()
      const mx = e.clientX - rect.left
      const my = e.clientY - rect.top
      if (mx >= 0 && mx <= rect.width && my >= 0 && my <= rect.height) {
        if (ripples.length >= 3) ripples.shift()
        ripples.push({
          x: mx,
          y: my,
          radius: 6,
          maxRadius: 240,
          alpha: 0.4,
        })
      }
    }

    // Motif 1: Buku terbuka dengan garis lipatan tengah
    const drawBook = (size, alpha) => {
      const w = size * 1.45
      const h = size * 0.8
      ctx.beginPath()
      ctx.moveTo(-w / 2, -h / 2)
      ctx.quadraticCurveTo(-w * 0.18, -h * 0.58, 0, -h * 0.25)
      ctx.quadraticCurveTo(w * 0.18, -h * 0.58, w / 2, -h / 2)
      ctx.lineTo(w / 2, h / 2)
      ctx.quadraticCurveTo(w * 0.18, h * 0.22, 0, h * 0.46)
      ctx.quadraticCurveTo(-w * 0.18, h * 0.22, -w / 2, h / 2)
      ctx.closePath()
      ctx.fill()

      ctx.beginPath()
      ctx.moveTo(0, -h * 0.22)
      ctx.lineTo(0, h * 0.42)
      ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.7, alpha * 2)})`
      ctx.lineWidth = 1.2
      ctx.stroke()
    }

    // Motif 2: Pembatas buku (bookmark ribbon)
    const drawBookmark = (size) => {
      const w = size * 0.68
      const h = size * 1.2
      const r = 4
      ctx.beginPath()
      ctx.moveTo(-w / 2 + r, -h / 2)
      ctx.lineTo(w / 2 - r, -h / 2)
      ctx.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
      ctx.lineTo(w / 2, h / 2)
      ctx.lineTo(0, h * 0.2)
      ctx.lineTo(-w / 2, h / 2)
      ctx.lineTo(-w / 2, -h / 2 + r)
      ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
      ctx.closePath()
      ctx.fill()
    }

    // Motif 3: Bintang kilau 4 sudut (editorial sparkle)
    const drawSparkle = (size) => {
      const r = size
      const inner = size * 0.24
      ctx.beginPath()
      ctx.moveTo(0, -r)
      ctx.quadraticCurveTo(inner, -inner, r, 0)
      ctx.quadraticCurveTo(inner, inner, 0, r)
      ctx.quadraticCurveTo(-inner, inner, -r, 0)
      ctx.quadraticCurveTo(-inner, -inner, 0, -r)
      ctx.closePath()
      ctx.fill()
    }

    const draw = (time) => {
      if (document.hidden || !width || !height) {
        animationId = requestAnimationFrame(draw)
        return
      }

      ctx.clearRect(0, 0, width, height)

      parallax.x += (parallaxTarget.x - parallax.x) * 0.06
      parallax.y += (parallaxTarget.y - parallax.y) * 0.06

      // Update gelombang klik pastel
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i]
        r.radius += 4.6
        r.alpha *= 0.95
        if (r.radius >= r.maxRadius || r.alpha < 0.02) {
          ripples.splice(i, 1)
        } else {
          ctx.beginPath()
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2)
          ctx.strokeStyle = `rgba(167, 139, 250, ${r.alpha * 0.45})`
          ctx.lineWidth = 1.4
          ctx.stroke()
        }
      }

      const motion = prefersReduced ? 0.15 : 1

      // 1. Update & gambar bentuk perpustakaan pastel (selalu kembali ke rumah fiksnya)
      for (const s of shapes) {
        const restX =
          s.homeRx * width +
          parallax.x * s.depth * motion +
          Math.sin(time * s.bobSpeedX + s.phase) * s.bobAmp * motion
        const restY =
          s.homeRy * height +
          parallax.y * s.depth * motion +
          Math.cos(time * s.bobSpeedY + s.phase) * s.bobAmp * motion

        let pushX = 0
        let pushY = 0
        let targetScale = 1
        let targetAngle = s.baseAngle + Math.sin(time * 0.00055 + s.phase) * 0.1 * motion

        if (mouse.x > -999) {
          const dx = restX - mouse.x
          const dy = restY - mouse.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < repelRadius && dist > 0.01) {
            const strength = 1 - dist / repelRadius
            const push = strength * strength * maxPush * s.depth
            pushX += (dx / dist) * push
            pushY += (dy / dist) * push
            targetScale = 1 + strength * 0.22
            targetAngle += (dx > 0 ? 1 : -1) * strength * 0.5
          }
        }

        for (const r of ripples) {
          const dx = restX - r.x
          const dy = restY - r.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          const diff = Math.abs(dist - r.radius)
          if (diff < 45 && dist > 0.01) {
            const wave = (1 - diff / 45) * r.alpha
            pushX += (dx / dist) * wave * 42
            pushY += (dy / dist) * wave * 42
            targetScale = Math.max(targetScale, 1 + wave * 0.25)
          }
        }

        const margin = s.size + 10
        const targetX = Math.max(margin, Math.min(width - margin, restX + pushX))
        const targetY = Math.max(margin, Math.min(height - margin, restY + pushY))

        s.vx = (s.vx + (targetX - s.x) * 0.1) * 0.78
        s.vy = (s.vy + (targetY - s.y) * 0.1) * 0.78
        s.x += s.vx
        s.y += s.vy
        s.angle += (targetAngle - s.angle) * 0.1
        s.scale += (targetScale - s.scale) * 0.12

        ctx.save()
        ctx.translate(s.x, s.y)
        ctx.rotate(s.angle)
        ctx.scale(s.scale, s.scale)

        const dynamicAlpha = Math.min(0.65, s.alpha + (s.scale - 1) * 0.7)
        ctx.fillStyle = `rgba(${s.color}, ${dynamicAlpha})`
        ctx.strokeStyle = `rgba(${s.color}, ${dynamicAlpha * 1.15})`

        if (s.type === 'circle') {
          ctx.beginPath()
          ctx.arc(0, 0, s.size, 0, Math.PI * 2)
          ctx.fill()
        } else if (s.type === 'ring') {
          ctx.lineWidth = 2.2
          ctx.beginPath()
          ctx.arc(0, 0, s.size, 0, Math.PI * 2)
          ctx.stroke()
        } else if (s.type === 'sparkle') {
          drawSparkle(s.size)
        } else if (s.type === 'bookmark') {
          drawBookmark(s.size)
        } else {
          drawBook(s.size, dynamicAlpha)
        }

        ctx.restore()
      }

      // 2. Rak Punggung Buku Interaktif di Bagian Bawah
      // Buku di dekat kursor terangkat halus seperti diambil dari rak, sisanya bergeser memberi ruang!
      if (showBottomBars) {
        const shelfReachY = 230
        for (const bar of bars) {
          const barCenterX = bar.x + bar.w / 2
          const dx = barCenterX - mouse.x
          const distX = Math.abs(dx)
          const nearShelf = mouse.x > -999 && mouse.y > height - shelfReachY

          let targetOffset = 0
          let targetHeight = bar.baseHeight
          let targetHighlight = 0

          if (nearShelf && distX < repelRadius) {
            const proximity = 1 - distX / repelRadius
            const verticalFactor = Math.min(1, (mouse.y - (height - shelfReachY)) / 140)
            const power = proximity * verticalFactor

            // Buku tepat dekat kursor terangkat naik (+30px), tetangganya sedikit menyamping
            targetHeight = bar.baseHeight + power * power * 30
            if (distX > 8) {
              targetOffset = Math.sign(dx) * (1 - proximity) * power * 24
            }
            targetHighlight = power
          }

          bar.offsetX += (targetOffset - bar.offsetX) * 0.14
          bar.currentHeight += (targetHeight - bar.currentHeight) * 0.14
          bar.highlight += (targetHighlight - bar.highlight) * 0.14

          const drawX = bar.x + bar.offsetX
          const drawY = height - bar.currentHeight
          const barAlpha = Math.min(0.58, bar.alpha + bar.highlight * 0.22)

          // Badan punggung buku dengan sudut atas membulat
          ctx.fillStyle = `rgba(${bar.color}, ${barAlpha})`
          ctx.beginPath()
          ctx.roundRect(drawX, drawY, bar.w, bar.currentHeight + 6, 4)
          ctx.fill()

          // Garis aksen pita buku klasik di dekat bagian atas punggung buku
          if (bar.currentHeight > 42) {
            ctx.fillStyle = `rgba(255, 255, 255, ${0.42 + bar.highlight * 0.3})`
            ctx.fillRect(drawX + 2, drawY + 9, bar.w - 4, 2)
            ctx.fillRect(drawX + 2, drawY + 14, bar.w - 4, 1.5)
          }
        }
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
  }, [shapeCount, repelRadius, maxPush, showBottomBars])

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
    />
  )
}

export default PastelFloatingShapes