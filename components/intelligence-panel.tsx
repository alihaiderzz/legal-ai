"use client"

import { cn } from "@/lib/utils"
import { ConfidenceMeter } from "@/components/confidence-meter"
import {
  AlertTriangle,
  CheckCircle,
  Lightbulb,
  TrendingUp,
  Shield,
  FileWarning,
  Scale,
  Activity,
  Zap,
  Brain,
} from "lucide-react"

interface IntelligencePanelProps {
  riskScore?: number
  confidenceScore?: number
  keyIssues?: string[]
  suggestedActions?: string[]
  jurisdiction?: string
  className?: string
}

export function IntelligencePanel({
  riskScore = 0,
  confidenceScore = 0,
  keyIssues = [],
  suggestedActions = [],
  jurisdiction = "Federal",
  className,
}: IntelligencePanelProps) {
  const getRiskLevel = (score: number) => {
    if (score >= 70) return { label: "HIGH", color: "text-destructive", bg: "bg-destructive/10", border: "border-destructive/25", glow: "shadow-[0_0_12px_oklch(0.58_0.22_25/0.2)]" }
    if (score >= 40) return { label: "MEDIUM", color: "text-warning", bg: "bg-warning/10", border: "border-warning/25", glow: "shadow-[0_0_12px_oklch(0.8_0.16_65/0.2)]" }
    return { label: "LOW", color: "text-success", bg: "bg-success/10", border: "border-success/25", glow: "shadow-[0_0_12px_oklch(0.72_0.2_145/0.2)]" }
  }

  const risk = getRiskLevel(riskScore)

  return (
    <div className={cn("space-y-3", className)}>
      {/* ── Panel Header ── */}
      <div className="flex items-center gap-2.5 rounded-xl border border-border/35 glass-subtle px-4 py-3">
        <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-gold/10 border border-gold/20 flex-shrink-0">
          <Shield className="h-4 w-4 text-gold drop-shadow-[0_0_6px_oklch(0.82_0.14_85/0.8)]" />
          <div className="absolute inset-0 rounded-lg bg-gold/5 animate-pulse-glow" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[12px] font-bold tracking-[0.06em] text-foreground">Legal Intelligence</h3>
          <p className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground/60 flex items-center gap-1 mt-0.5">
            <Globe className="h-2.5 w-2.5" />
            {jurisdiction} Jurisdiction
          </p>
        </div>
        <div className="flex items-center gap-1">
          <div className="h-1.5 w-1.5 rounded-full bg-success animate-ping" style={{ animationDuration: '2s' }} />
          <span className="text-[9px] text-success font-semibold uppercase tracking-wider">Live</span>
        </div>
      </div>

      {/* ── Scores Row ── */}
      <div className="grid grid-cols-2 gap-2">
        {/* Risk Score */}
        <div className={cn(
          "rounded-xl border p-3 space-y-2 transition-all",
          risk.bg, risk.border, riskScore > 0 && risk.glow
        )}>
          <div className="flex items-center justify-between">
            <span className="text-[9px] uppercase tracking-[0.15em] text-muted-foreground/70 font-semibold">
              Risk Score
            </span>
            <span className={cn(
              "rounded-full px-2 py-0.5 text-[8px] font-black uppercase tracking-wider border",
              risk.bg, risk.color, risk.border
            )}>
              {risk.label}
            </span>
          </div>
          <div className="flex justify-center">
            <ConfidenceMeter score={riskScore} label="" size="sm" variant="circular" animated />
          </div>
        </div>

        {/* AI Confidence */}
        <div className="rounded-xl border border-border/30 bg-muted/10 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[9px] uppercase tracking-[0.15em] text-muted-foreground/70 font-semibold">
              AI Confidence
            </span>
            <Brain className="h-3 w-3 text-gold/60" />
          </div>
          <div className="flex justify-center">
            <ConfidenceMeter score={confidenceScore} label="" size="sm" variant="circular" animated />
          </div>
        </div>
      </div>

      {/* ── Key Issues ── */}
      {keyIssues.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 px-1">
            <FileWarning className="h-3.5 w-3.5 text-warning" />
            <span className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground/70 font-bold">
              Key Issues Detected
            </span>
            <span className="ml-auto rounded-full bg-warning/15 border border-warning/25 px-2 py-0.5 text-[9px] font-bold text-warning">
              {keyIssues.length}
            </span>
          </div>
          <div className="space-y-1.5">
            {keyIssues.map((issue, i) => (
              <div
                key={i}
                className="flex items-start gap-2.5 rounded-lg bg-warning/5 border border-warning/20 px-3 py-2.5 transition-all hover:border-warning/35 hover:bg-warning/8"
              >
                <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-warning" />
                <span className="text-[11px] text-foreground/85 leading-tight">{issue}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Suggested Actions ── */}
      {suggestedActions.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2 px-1">
            <Lightbulb className="h-3.5 w-3.5 text-gold" />
            <span className="text-[9px] uppercase tracking-[0.18em] text-muted-foreground/70 font-bold">
              Suggested Actions
            </span>
          </div>
          <div className="space-y-1.5">
            {suggestedActions.map((action, i) => (
              <div
                key={i}
                className="flex items-start gap-2.5 rounded-lg bg-gold/5 border border-gold/18 px-3 py-2.5 transition-all hover:border-gold/30 hover:bg-gold/8"
              >
                <CheckCircle className="mt-0.5 h-3 w-3 shrink-0 text-gold" />
                <span className="text-[11px] text-foreground/85 leading-tight">{action}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Status Footer ── */}
      <div className="rounded-xl border border-border/25 bg-muted/15 px-3 py-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-success animate-ping opacity-60" style={{ animationDuration: '2.5s' }} />
              <div className="relative h-2 w-2 rounded-full bg-success" />
            </div>
            <span className="text-[10px] text-muted-foreground/70 font-medium">Analysis complete</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-gold/70">
            <TrendingUp className="h-3 w-3" />
            <span>Just now</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// Inline Globe icon to avoid extra import
function Globe({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  )
}
