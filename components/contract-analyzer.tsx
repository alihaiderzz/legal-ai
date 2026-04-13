"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Textarea } from "@/components/ui/textarea"
import { ConfidenceMeter } from "@/components/confidence-meter"
import {
  FileText,
  Upload,
  AlertTriangle,
  Shield,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Brain,
  Zap,
  ChevronDown,
  FileWarning,
  Scale,
  TrendingDown,
  TrendingUp,
  Minus,
} from "lucide-react"

interface ClauseAnalysis {
  id: string
  text: string
  type: "risk" | "missing" | "unfair" | "ok"
  severity: "high" | "medium" | "low"
  explanation: string
  suggestion?: string
}

interface AnalysisResult {
  riskScore: number
  clauses: ClauseAnalysis[]
  summary: string
}

const SAMPLE: AnalysisResult = {
  riskScore: 68,
  summary: "This contract contains several clauses that may require attention. The liability limitations and termination provisions warrant review before signing.",
  clauses: [
    {
      id: "1",
      text: "The Provider shall not be liable for any indirect, incidental, or consequential damages arising from the services provided.",
      type: "risk",
      severity: "high",
      explanation: "This broad exclusion clause may exclude liability for foreseeable losses. Under Australian Consumer Law (ACL), such exclusions cannot apply to consumer guarantees.",
      suggestion: "Consider limiting the exclusion to unforeseeable losses only, and explicitly preserve ACL rights.",
    },
    {
      id: "2",
      text: "Either party may terminate this agreement with 7 days written notice.",
      type: "ok",
      severity: "low",
      explanation: "This is a reasonable mutual termination clause providing equal rights to both parties.",
    },
    {
      id: "3",
      text: "All disputes shall be resolved exclusively in the courts of [Unspecified Jurisdiction].",
      type: "unfair",
      severity: "medium",
      explanation: "Jurisdiction clause is incomplete and may be considered unfair under the ACL unfair contract terms provisions.",
      suggestion: "Specify Australian jurisdiction (e.g., 'the courts of New South Wales') and consider including a mediation step.",
    },
    {
      id: "4",
      text: "No warranty or representation regarding the services...",
      type: "missing",
      severity: "medium",
      explanation: "The contract lacks clear service level commitments or quality standards. This may create uncertainty about deliverables.",
      suggestion: "Add specific service level agreements (SLAs) and quality benchmarks.",
    },
  ],
}

const SEV = {
  high:   { border: "border-l-[3px] border-l-[oklch(0.56_0.23_20)]", bg: "bg-[oklch(0.56_0.23_20/0.06)]", badge: "bg-[oklch(0.56_0.23_20/0.12)] text-[oklch(0.70_0.20_20)] border-[oklch(0.56_0.23_20/0.30)]", glow: "hover:shadow-[0_0_20px_oklch(0.56_0.23_20/0.15)]", Icon: TrendingDown, iconColor: "text-[oklch(0.70_0.20_20)]" },
  medium: { border: "border-l-[3px] border-l-[oklch(0.73_0.17_65)]",  bg: "bg-[oklch(0.73_0.17_65/0.05)]",  badge: "bg-[oklch(0.73_0.17_65/0.12)] text-[oklch(0.80_0.14_65)] border-[oklch(0.73_0.17_65/0.30)]",  glow: "hover:shadow-[0_0_20px_oklch(0.73_0.17_65/0.15)]",  Icon: Minus,       iconColor: "text-[oklch(0.80_0.14_65)]" },
  low:    { border: "border-l-[3px] border-l-[oklch(0.62_0.19_150)]", bg: "bg-[oklch(0.62_0.19_150/0.05)]", badge: "bg-[oklch(0.62_0.19_150/0.12)] text-[oklch(0.70_0.16_150)] border-[oklch(0.62_0.19_150/0.30)]", glow: "hover:shadow-[0_0_20px_oklch(0.62_0.19_150/0.15)]", Icon: TrendingUp,  iconColor: "text-[oklch(0.70_0.16_150)]" },
} as const

const TYPE_CONF = {
  risk:    { Icon: AlertTriangle, color: "text-[oklch(0.70_0.20_20)]",  label: "Risk Clause" },
  missing: { Icon: AlertCircle,   color: "text-[oklch(0.80_0.14_65)]",  label: "Missing Clause" },
  unfair:  { Icon: XCircle,       color: "text-[oklch(0.70_0.20_20)]",  label: "Unfair Clause" },
  ok:      { Icon: CheckCircle2,  color: "text-[oklch(0.70_0.16_150)]", label: "Acceptable Clause" },
} as const

export function ContractAnalyzer() {
  const [contractText, setContractText] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)

  const analyze = () => {
    if (!contractText.trim()) return
    setIsAnalyzing(true)
    setTimeout(() => { setResult(SAMPLE); setIsAnalyzing(false) }, 2500)
  }

  const riskColor = (s: number) => s >= 70 ? "text-[oklch(0.70_0.20_20)]" : s >= 40 ? "text-[oklch(0.80_0.14_65)]" : "text-[oklch(0.70_0.16_150)]"
  const riskLabel = (s: number) => s >= 70 ? "HIGH RISK" : s >= 40 ? "MODERATE RISK" : "LOW RISK"
  const riskBadgeCls = (s: number) => s >= 70
    ? "bg-[oklch(0.56_0.23_20/0.12)] text-[oklch(0.70_0.20_20)] border-[oklch(0.56_0.23_20/0.30)]"
    : s >= 40
    ? "bg-[oklch(0.73_0.17_65/0.12)] text-[oklch(0.80_0.14_65)] border-[oklch(0.73_0.17_65/0.30)]"
    : "bg-[oklch(0.62_0.19_150/0.12)] text-[oklch(0.70_0.16_150)] border-[oklch(0.62_0.19_150/0.30)]"

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header
        className="flex h-[62px] items-center justify-between border-b border-border/50 px-6 shrink-0"
        style={{ background: "oklch(0.095 0.027 245 / 0.95)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg flex-shrink-0"
            style={{ background: "linear-gradient(135deg, oklch(0.51 0.22 12), oklch(0.36 0.20 12))" }}
          >
            <FileText className="h-4 w-4 text-white" />
          </div>
          <div>
            <h1 className="text-[14px] font-bold tracking-[-0.02em] text-foreground">Contract Analyzer</h1>
            <p className="label-caps text-muted-fg" style={{ fontSize: "0.58rem" }}>
              Risk Detection · Clause Analysis · Compliance
            </p>
          </div>
        </div>
        {result && (
          <button
            onClick={() => { setResult(null); setExpanded(null) }}
            className="flex items-center gap-2 rounded-lg border border-border/50 px-3 py-2 text-[12px] text-muted-fg hover:border-border-hover hover:bg-bg-elevated hover:text-foreground transition-all"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            New Analysis
          </button>
        )}
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="mx-auto max-w-4xl">
          {!result ? (
            /* ── Input state ── */
            <div className="space-y-5">
              <div
                className="rounded-2xl border border-dashed border-border/50 p-8"
                style={{ background: "oklch(0.135 0.024 245)" }}
              >
                <div className="mb-6 flex justify-center">
                  <div className="relative">
                    <div className="absolute inset-0 rounded-2xl opacity-20 blur-2xl" style={{ background: "oklch(0.51 0.22 12)" }} />
                    <div
                      className="relative flex h-18 w-18 items-center justify-center rounded-2xl animate-float"
                      style={{ width: 72, height: 72, background: "linear-gradient(135deg, oklch(0.51 0.22 12 / 0.18), oklch(0.36 0.20 12 / 0.08))", border: "1px solid oklch(0.51 0.22 12 / 0.25)" }}
                    >
                      <Upload className="h-8 w-8 text-[oklch(0.64_0.185_12)]" />
                    </div>
                  </div>
                </div>

                <p className="mb-1 text-center text-[18px] font-bold tracking-[-0.02em] text-foreground">
                  Paste your contract text
                </p>
                <p className="mb-6 text-center text-[13px] text-muted-fg leading-relaxed">
                  AI analysis for risks, unfair terms, and missing protections under Australian law
                </p>

                <Textarea
                  value={contractText}
                  onChange={e => setContractText(e.target.value)}
                  placeholder="Paste your contract, terms of service, or legal document here..."
                  className="min-h-[260px] resize-none rounded-xl border-border/50 text-[13px] leading-relaxed placeholder:text-muted-fg/40 transition-all"
                  style={{ background: "oklch(0.110 0.026 245)" }}
                />
              </div>

              <button
                onClick={analyze}
                disabled={!contractText.trim() || isAnalyzing}
                className="btn-crimson w-full h-[52px] rounded-xl text-[14px] font-bold tracking-[-0.01em] disabled:opacity-40"
              >
                {isAnalyzing ? (
                  <span className="flex items-center justify-center gap-3">
                    <Brain className="h-5 w-5 animate-pulse" />
                    Analyzing Contract...
                    <span className="flex gap-1">
                      {[0,1,2].map(i => (
                        <span key={i} className="h-1.5 w-1.5 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                      ))}
                    </span>
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-3">
                    <Shield className="h-5 w-5" />
                    Analyze Contract
                    <Zap className="h-4 w-4" />
                  </span>
                )}
              </button>
            </div>
          ) : (
            /* ── Results ── */
            <div className="space-y-5 animate-in fade-in-0 slide-in-from-bottom-4 duration-400">

              {/* Risk Score Card */}
              <div
                className="rounded-2xl border border-border/50 p-6 card-accented overflow-hidden"
                style={{ background: "oklch(0.135 0.024 245)" }}
              >
                <div className="flex items-center justify-between gap-6">
                  <div className="space-y-3 flex-1">
                    <p className="label-caps text-muted-fg" style={{ fontSize: "0.6rem" }}>Overall Risk Assessment</p>
                    <div className="flex items-baseline gap-2">
                      <span className={cn("text-[64px] font-black tabular-nums leading-none", riskColor(result.riskScore))}>
                        {result.riskScore}
                      </span>
                      <span className="text-[20px] text-muted-fg/40 font-mono">/100</span>
                    </div>
                    <span className={cn("inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-bold", riskBadgeCls(result.riskScore))}>
                      {result.riskScore >= 70
                        ? <AlertTriangle className="h-3.5 w-3.5" />
                        : result.riskScore >= 40
                        ? <AlertCircle className="h-3.5 w-3.5" />
                        : <CheckCircle2 className="h-3.5 w-3.5" />
                      }
                      <span className="label-caps" style={{ fontSize: "0.62rem" }}>{riskLabel(result.riskScore)}</span>
                    </span>
                  </div>
                  <div className="flex-shrink-0">
                    <ConfidenceMeter score={result.riskScore} label="Risk Score" size="lg" variant="circular" animated />
                  </div>
                </div>
                <div className="mt-5 pt-4 border-t border-border/30">
                  <p className="text-[13px] text-foreground/75 leading-relaxed">{result.summary}</p>
                </div>
              </div>

              {/* Stats grid (PropertyPilot style) */}
              <div className="stat-grid grid-cols-4">
                {[
                  { label: "High Risk",     count: result.clauses.filter(c => c.severity === "high").length,   color: "text-[oklch(0.70_0.20_20)]",  Icon: AlertTriangle },
                  { label: "Moderate",      count: result.clauses.filter(c => c.severity === "medium").length, color: "text-[oklch(0.80_0.14_65)]",  Icon: AlertCircle },
                  { label: "Low Risk",      count: result.clauses.filter(c => c.severity === "low").length,    color: "text-[oklch(0.70_0.16_150)]", Icon: CheckCircle2 },
                  { label: "Total Clauses", count: result.clauses.length,                                      color: "text-[oklch(0.64_0.185_12)]", Icon: FileText },
                ].map((s, i) => (
                  <div key={i} className="stat-cell" style={{ background: "oklch(0.135 0.024 245)" }}>
                    <div className="stat-shimmer" />
                    <s.Icon className={cn("h-5 w-5 mb-3", s.color)} />
                    <p className={cn("text-[32px] font-black tabular-nums leading-none mb-1", s.color)}>{s.count}</p>
                    <p className="label-caps text-muted-fg" style={{ fontSize: "0.6rem" }}>{s.label}</p>
                  </div>
                ))}
              </div>

              {/* Clauses */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 mb-4">
                  <FileWarning className="h-4 w-4 text-[oklch(0.64_0.185_12)]" />
                  <h2 className="text-[13px] font-bold tracking-[-0.01em] text-foreground">Clause-by-Clause Analysis</h2>
                  <div className="flex-1 h-px bg-gradient-to-r from-border/40 to-transparent" />
                </div>

                {result.clauses.map((clause, idx) => {
                  const sev = SEV[clause.severity]
                  const typeConf = TYPE_CONF[clause.type]
                  const isOpen = expanded === clause.id
                  const SevIcon = sev.Icon
                  const TypeIcon = typeConf.Icon

                  return (
                    <div
                      key={clause.id}
                      className={cn(
                        "rounded-xl border border-border/40 cursor-pointer transition-all duration-250",
                        sev.border, sev.bg, sev.glow,
                        isOpen && "border-border/60"
                      )}
                      style={{ animationDelay: `${idx * 60}ms` }}
                      onClick={() => setExpanded(isOpen ? null : clause.id)}
                    >
                      <div className="flex items-center justify-between px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", sev.bg)}>
                            <TypeIcon className={cn("h-4 w-4", typeConf.color)} />
                          </div>
                          <div>
                            <p className="text-[13px] font-semibold text-foreground">{typeConf.label}</p>
                            {!isOpen && (
                              <p className="text-[11px] text-muted-fg mt-0.5 line-clamp-1 max-w-[420px]">{clause.text}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={cn("flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold", sev.badge)}>
                            <SevIcon className={cn("h-3 w-3", sev.iconColor)} />
                            <span className="label-caps" style={{ fontSize: "0.58rem" }}>{clause.severity}</span>
                          </span>
                          <ChevronDown className={cn("h-4 w-4 text-muted-fg transition-transform duration-250", isOpen && "rotate-180")} />
                        </div>
                      </div>

                      <div className={cn("overflow-hidden transition-all duration-300", isOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0")}>
                        <div className="border-t border-border/25 px-5 pb-5 pt-4 space-y-4">
                          <div className="code-block px-4 py-3.5">
                            <p className="label-caps text-muted-fg/60 mb-2" style={{ fontSize: "0.58rem" }}>Clause Text</p>
                            <p className="text-[13px] italic text-foreground/75 leading-relaxed">&ldquo;{clause.text}&rdquo;</p>
                          </div>
                          <div>
                            <p className="label-caps text-muted-fg/60 mb-2" style={{ fontSize: "0.58rem" }}>Analysis</p>
                            <p className="text-[13px] text-foreground/80 leading-relaxed">{clause.explanation}</p>
                          </div>
                          {clause.suggestion && (
                            <div
                              className="rounded-xl border border-[oklch(0.51_0.22_12/0.25)] px-4 py-4"
                              style={{ background: "oklch(0.51 0.22 12 / 0.07)" }}
                            >
                              <p className="flex items-center gap-2 label-caps text-[oklch(0.64_0.185_12)] mb-2" style={{ fontSize: "0.58rem" }}>
                                <Scale className="h-3.5 w-3.5" /> Suggested Improvement
                              </p>
                              <p className="text-[13px] text-foreground/80 leading-relaxed">{clause.suggestion}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
