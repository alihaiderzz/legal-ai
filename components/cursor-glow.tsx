"use client"

import { useEffect, useRef } from "react"

export function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const glow = glowRef.current
    if (!glow) return

    let raf: number

    const handleMouseMove = (e: MouseEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        glow.style.left = `${e.clientX}px`
        glow.style.top = `${e.clientY}px`
      })
    }

    window.addEventListener("mousemove", handleMouseMove, { passive: true })
    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div
      ref={glowRef}
      className="pointer-events-none fixed z-[9999] -translate-x-1/2 -translate-y-1/2"
      style={{
        width: "500px",
        height: "500px",
        background:
          "radial-gradient(circle, oklch(0.51 0.22 12 / 0.04) 0%, oklch(0.51 0.22 12 / 0.01) 40%, transparent 70%)",
        borderRadius: "50%",
        willChange: "left, top",
      }}
      aria-hidden
    />
  )
}
