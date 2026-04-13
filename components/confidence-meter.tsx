"use client"

import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"

interface ConfidenceMeterProps {
  score: number // 0-100
  label?: string
  size?: "sm" | "md" | "lg"
  variant?: "bar" | "circular"
  animated?: boolean
}

export function ConfidenceMeter({
  score,
  label = "Confidence",
  size = "md",
  variant = "bar",
  animated = true,
}: ConfidenceMeterProps) {
  const [displayScore, setDisplayScore] = useState(animated ? 0 : score)

  useEffect(() => {
    if (!animated) {
      setDisplayScore(score)
      return
    }

    const duration = 1000
    const steps = 60
    const stepDuration = duration / steps
    const increment = score / steps
    let current = 0

    const timer = setInterval(() => {
      current += increment
      if (current >= score) {
        setDisplayScore(score)
        clearInterval(timer)
      } else {
        setDisplayScore(Math.round(current))
      }
    }, stepDuration)

    return () => clearInterval(timer)
  }, [score, animated])

  const getColor = () => {
    if (displayScore >= 80) return "text-success"
    if (displayScore >= 60) return "text-gold"
    if (displayScore >= 40) return "text-warning"
    return "text-destructive"
  }

  const getBgColor = () => {
    if (displayScore >= 80) return "bg-success"
    if (displayScore >= 60) return "bg-gold"
    if (displayScore >= 40) return "bg-warning"
    return "bg-destructive"
  }

  const getGlowColor = () => {
    if (displayScore >= 80) return "shadow-[0_0_12px_oklch(0.72_0.2_145/0.5)]"
    if (displayScore >= 60) return "shadow-[0_0_12px_oklch(0.82_0.14_85/0.5)]"
    if (displayScore >= 40) return "shadow-[0_0_12px_oklch(0.8_0.16_65/0.5)]"
    return "shadow-[0_0_12px_oklch(0.6_0.22_25/0.5)]"
  }

  const getStrokeColor = () => {
    if (displayScore >= 80) return "stroke-success"
    if (displayScore >= 60) return "stroke-gold"
    if (displayScore >= 40) return "stroke-warning"
    return "stroke-destructive"
  }

  if (variant === "circular") {
    const circleSize = size === "sm" ? 48 : size === "md" ? 64 : 80
    const strokeWidth = size === "sm" ? 4 : size === "md" ? 5 : 6
    const radius = (circleSize - strokeWidth) / 2
    const circumference = 2 * Math.PI * radius
    const strokeDashoffset = circumference - (displayScore / 100) * circumference

    return (
      <div className="flex flex-col items-center gap-2">
        <div className="relative" style={{ width: circleSize, height: circleSize }}>
          {/* Glow effect */}
          <div
            className={cn(
              "absolute inset-0 rounded-full blur-md opacity-50 transition-all duration-500",
              getBgColor()
            )}
            style={{ transform: `scale(${0.5 + (displayScore / 100) * 0.5})` }}
          />

          <svg
            className="relative -rotate-90 drop-shadow-lg"
            width={circleSize}
            height={circleSize}
          >
            {/* Background circle */}
            <circle
              cx={circleSize / 2}
              cy={circleSize / 2}
              r={radius}
              fill="none"
              strokeWidth={strokeWidth}
              className="stroke-muted/30"
            />
            {/* Progress circle */}
            <circle
              cx={circleSize / 2}
              cy={circleSize / 2}
              r={radius}
              fill="none"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              className={cn(getStrokeColor(), "transition-all duration-500")}
              style={{
                strokeDasharray: circumference,
                strokeDashoffset,
                filter: `drop-shadow(0 0 6px currentColor)`,
              }}
            />
          </svg>

          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={cn(
                "font-bold tabular-nums",
                getColor(),
                size === "sm" ? "text-sm" : size === "md" ? "text-lg" : "text-2xl"
              )}
            >
              {displayScore}
            </span>
            <span className="text-[8px] uppercase tracking-wider text-muted-foreground">
              %
            </span>
          </div>
        </div>
        {label && (
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {label}
          </span>
        )}
      </div>
    )
  }

  return (
    <div className={cn("flex items-center gap-2", size === "sm" ? "gap-1.5" : "gap-2")}>
      <span
        className={cn(
          "text-muted-foreground uppercase tracking-wider",
          size === "sm" ? "text-[9px]" : size === "md" ? "text-[10px]" : "text-xs"
        )}
      >
        {label}
      </span>
      <div
        className={cn(
          "relative overflow-hidden rounded-full bg-muted/30",
          size === "sm" ? "h-1.5 w-16" : size === "md" ? "h-2 w-24" : "h-2.5 w-32"
        )}
      >
        {/* Animated shimmer background */}
        <div className="absolute inset-0 shimmer" />

        {/* Progress bar */}
        <div
          className={cn(
            "absolute inset-y-0 left-0 rounded-full transition-all duration-500",
            getBgColor(),
            getGlowColor()
          )}
          style={{ width: `${displayScore}%` }}
        />
      </div>
      <span
        className={cn(
          "font-bold tabular-nums",
          getColor(),
          size === "sm" ? "text-[10px]" : size === "md" ? "text-xs" : "text-sm"
        )}
      >
        {displayScore}%
      </span>
    </div>
  )
}
