import { useEffect, useRef } from 'react'

const CursorGlow = () => {
  const dotRef = useRef(null)
  const ringRef = useRef(null)
  const pos = useRef({ x: -50, y: -50 })
  const ringPos = useRef({ x: -50, y: -50 })
  const target = useRef({ x: -50, y: -50 })

  useEffect(() => {
    if ('ontouchstart' in window) return

    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    const onMove = (e) => {
      target.current = { x: e.clientX, y: e.clientY }
    }
    const onLeave = () => {
      target.current = { x: -50, y: -50 }
    }

    let raf
    const animate = () => {
      // Dot follows fast
      pos.current.x += (target.current.x - pos.current.x) * 0.25
      pos.current.y += (target.current.y - pos.current.y) * 0.25
      dot.style.transform = `translate(${pos.current.x - 4}px, ${pos.current.y - 4}px)`

      // Ring follows slower
      ringPos.current.x += (target.current.x - ringPos.current.x) * 0.1
      ringPos.current.y += (target.current.y - ringPos.current.y) * 0.1
      ring.style.transform = `translate(${ringPos.current.x - 16}px, ${ringPos.current.y - 16}px)`

      raf = requestAnimationFrame(animate)
    }

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseleave', onLeave)
    raf = requestAnimationFrame(animate)

    return () => {
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      cancelAnimationFrame(raf)
    }
  }, [])

  if (typeof window !== 'undefined' && 'ontouchstart' in window) return null

  return (
    <>
      {/* Dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999]"
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: '#8B5CF6',
          willChange: 'transform',
        }}
      />
      {/* Ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 pointer-events-none z-[9998]"
        style={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          border: '1.5px solid rgba(139, 92, 246, 0.35)',
          willChange: 'transform',
          transition: 'width 0.2s, height 0.2s',
        }}
      />
    </>
  )
}

export default CursorGlow
