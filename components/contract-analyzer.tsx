"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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

const sampleAnalysis: AnalysisResult = {
  riskScore: 68,
  summary:
    "This contract contains several clauses that may require attention. The liability limitations and termination provisions warrant review before signing.",
  clauses: [
    {
      id: "1",
      text: "The Provider shall not be liable for any indirect, incidental, or consequential damages arising from the services provided.",
      type: "risk",
      severity: "high",
      explanation:
        "This broad exclusion clause may exclude liability for foreseeable losses. Under Australian Consumer Law (ACL), such exclusions cannot apply to consumer guarantees.",
      suggestion:
        "Consider limiting the exclusion to unforeseeable losses only, and explicitly preserve ACL rights.",
    },
    {
      id: "2",
      text: "Either party may terminate this agreement with 7 days written notice.",
      type: "ok",
      severity: "low",
      explanation:
        "This is a reasonable mutual termination clause providing equal rights to both parties.",
    },
    {
      id: "3",
      text: "All disputes shall be resolved exclusively in the courts of [Unspecified Jurisdiction].",
      type: "unfair",
      severity: "medium",
      explanation:
        "Jurisdiction clause is incomplete and may be considered unfair under the ACL unfair contract terms provisions if it requires disputes to be resolved in an inconvenient location.",
      suggestion:
        "Specify Australian jurisdiction (e.g., 'the courts of New South Wales') and consider including a mediation step.",
    },
    {
      id: "4",
      text: "No warranty or representation regarding the services...",
      type: "missing",
      severity: "medium",
      explanation:
        "The contract lacks clear service level commitments or quality standards. This may create uncertainty about deliverables.",
      suggestion:
        "Add specific service level agreements (SLAs) and quality benchmarks.",
    },
  ],
}

const SEVERITY_CONFIG = {
  high: {
    border: "border-l-[3px] border-l-destructive",
    bg: "bg-destructive/5",
    badge: "bg-destructive/15 text-destructive border-destructive/30",
    glow: "hover:shadow-[0_0_20px_oklch(0.58_0.22_25/0.2)]",
    icon: TrendingDown,
    iconColor: "text-destructive",
  },
  medium: {
    border: "border-l-[3px] border-l-warning",
    bg: "bg-warning/5",
    badge: "bg-warning/15 text-warning border-warning/30",
    glow: "hover:shadow-[0_0_20px_oklch(0.8_0.16_65/0.2)]",
    icon: Minus,
    iconColor: "text-warning",
  },
  low: {
    border: "border-l-[3px] border-l-success",
    bg: "bg-success/5",
    badge: "bg-success/15 text-success border-success/30",
    glow: "hover:shadow-[0_0_20px_oklch(0.72_0.2_145/0.2)]",
    icon: TrendingUp,
    iconColor: "text-success",
  },
} as const

const TYPE_CONFIG = {
  risk: { icon: AlertTriangle, color: "text-destructive", label: "Risk Clause" },
  missing: { icon: AlertCircle, color: "text-warning", label: "Missing Clause" },
  unfair: { icon: XCircle, color: "text-destructive", label: "Unfair Clause" },
  ok: { icon: CheckCircle2, color: "text-success", label: "Acceptable Clause" },
} as const

export function ContractAnalyzer() {
  const [contractText, setContractText] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [expandedClause, setExpandedClause] = useState<string | null>(null)

  const handleAnalyze = () => {
    if (!contractText.trim()) return
    setIsAnalyzing(true)
    setTimeout(() => {
      setResult(sampleAnalysis)
      setIsAnalyzing(false)
    }, 2500)
  }

  const getRiskColor = (score: number) =>
    score >= 70 ? "text-destructive" : score >= 40 ? "text-warning" : "text-success"

  const getRiskLabel = (score: number) =>
    score >= 70 ? "HIGH RISK" : score >= 40 ? "MODERATE RISK" : "LOW RISK"

  const getRiskBorderColor = (score: number) =>
    score >= 70 ? "border-destructive/30 bg-destructive/5" : score >= 40 ? "border-warning/30 bg-warning/5" : "border-success/30 bg-success/5"

  return (
    <div className="flex h-full flex-col">
      {/* ── Header ── */}
      <header className="flex items-center justify-between border-b border-border/30 px-6 py-3.5 shrink-0 bg-gradient-to-r from-background/40 to-transparent backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="absolute inset-0 rounded-xl bg-gold/25 blur-md animate-pulse" />
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-gold to-gold-muted glow-gold border border-gold/20">
              <FileText className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>
          <div>
            <h1 className="text-base font-bold tracking-[0.05em] text-foreground">Contract Analyzer</h1>
            <p className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground/70">
              Risk Detection · Clause Analysis · Compliance
            </p>
          </div>
        </div>
        {result && (
          <Button
            variant="ghost"
            onClick={() => { setResult(null); setExpandedClause(null) }}
            className="gap-2 rounded-xl text-muted-foreground hover:bg-muted/40 hover:text-foreground text-[13px]"
          >
            <RefreshCw className="h-4 w-4" />
            New Analysis
          </Button>
        )}
      </header>

      <div className="flex-1 overflow-y-auto p-6 relative">
        <div className="mx-auto max-w-4xl">
          {!result ? (
            /* ── Upload / Input state ── */
            <div className="space-y-5">
              <div className="rounded-2xl border border-dashed border-border/40 glass-subtle overflow-hidden">
                <div className="p-8">
                  <div className="mb-6 flex items-center justify-center">
                    <div className="relative">
                      <div className="absolute inset-0 rounded-3xl bg-gold/15 blur-2xl animate-pulse" />
                      <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-gold/15 to-gold/5 border border-gold/20 animate-float">
                        <Upload className="h-9 w-9 text-gold drop-shadow-[0_0_10px_oklch(0.82_0.14_85/0.8)]" />
                      </div>
                    </div>
                  </div>
                  <p className="mb-1 text-center text-lg font-bold tracking-[0.03em] text-foreground">
                    Paste your contract text
                  </p>
                  <p className="mb-6 text-center text-[13px] text-muted-foreground leading-relaxed">
                    AI analysis for risks, unfair terms, and missing protections under Australian law
                  </p>
                  <Textarea
                    value={contractText}
                    onChange={(e) => setContractText(e.target.value)}
                    placeholder="Paste your contract, terms of service, or legal document here..."
                    className="min-h-[280px] resize-none rounded-xl border-border/40 bg-muted/20 text-[13px] leading-relaxed focus:border-gold/50 focus:shadow-[0_0_20px_oklch(0.82_0.14_85/0.1)] placeholder:text-muted-foreground/40 transition-all"
                  />
                </div>
              </div>

              <Button
                onClick={handleAnalyze}
                disabled={!contractText.trim() || isAnalyzing}
                className="w-full h-14 rounded-xl bg-gradient-to-r from-gold to-gold-muted text-primary-foreground text-[15px] font-bold tracking-[0.05em] transition-all hover:shadow-[0_0_30px_oklch(0.82_0.14_85/0.4)] hover:scale-[1.01] disabled:opacity-40 disabled:scale-100 disabled:shadow-none"
              >
                {isAnalyzing ? (
                  <div className="flex items-center gap-3">
                    <Brain className="h-5 w-5 animate-pulse" />
                    <span>Analyzing Contract...</span>
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map(i => (
                        <span
                          key={i}
                          className="h-2 w-2 rounded-full bg-primary-foreground/60 animate-bounce"
                          style={{ animationDelay: `${i * 0.15}s` }}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5" />
                    <span>Analyze Contract</span>
                    <Zap className="h-4 w-4" />
                  </div>
                )}
              </Button>
            </div>
          ) : (
            /* ── Results ── */
            <div className="space-y-5 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
              {/* ── Risk Score Card ── */}
              <Card className={cn("overflow-hidden border glass", getRiskBorderColor(result.riskScore))}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between gap-6">
                    <div className="space-y-3 flex-1">
                      <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                        Overall Risk Assessment
                      </p>

                      {/* Score display */}
                      <div className="flex items-baseline gap-2">
                        <span className={cn("text-6xl font-black tabular-nums", getRiskColor(result.riskScore))}>
                          {result.riskScore}
                        </span>
                        <span className="text-xl text-muted-foreground/50 font-mono">/100</span>
                      </div>

                      {/* Risk label badge */}
                      <div className={cn(
                        "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] border",
                        result.riskScore >= 70 ? "bg-destructive/15 text-destructive border-destructive/30 shadow-[0_0_12px_oklch(0.58_0.22_25/0.2)]" :
                        result.riskScore >= 40 ? "bg-warning/15 text-warning border-warning/30 shadow-[0_0_12px_oklch(0.8_0.16_65/0.2)]" :
                        "bg-success/15 text-success border-success/30 shadow-[0_0_12px_oklch(0.72_0.2_145/0.2)]"
                      )}>
                        {result.riskScore >= 70 ? (
                          <AlertTriangle className="h-3.5 w-3.5" />
                        ) : result.riskScore >= 40 ? (
                          <AlertCircle className="h-3.5 w-3.5" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        {getRiskLabel(result.riskScore)}
                      </div>
                    </div>

                    {/* Circular meter */}
                    <div className="flex-shrink-0">
                      <ConfidenceMeter
                        score={result.riskScore}
                        label="Risk Score"
                        size="lg"
                        variant="circular"
                        animated
                      />
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="mt-5 pt-4 border-t border-border/25">
                    <p className="text-[13px] text-foreground/80 leading-relaxed">{result.summary}</p>
                  </div>
                </CardContent>
              </Card>

              {/* ── Stats Grid ── */}
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: "High Risk", value: result.clauses.filter(c => c.severity === "high").length, colorClass: "text-destructive", bgClass: "bg-destructive/8 border-destructive/20", icon: AlertTriangle },
                  { label: "Moderate", value: result.clauses.filter(c => c.severity === "medium").length, colorClass: "text-warning", bgClass: "bg-warning/8 border-warning/20", icon: AlertCircle },
                  { label: "Low Risk", value: result.clauses.filter(c => c.severity === "low").length, colorClass: "text-success", bgClass: "bg-success/8 border-success/20", icon: CheckCircle2 },
                  { label: "Total Clauses", value: result.clauses.length, colorClass: "text-gold", bgClass: "bg-gold/8 border-gold/20", icon: FileText },
                ].map((stat, i) => (
                  <Card key={i} className={cn("glass border overflow-hidden hover-lift transition-all", stat.bgClass)}>
                    <CardContent className="p-4">
                      <div className="flex flex-col gap-2">
                        <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", stat.bgClass)}>
                          <stat.icon className={cn("h-4 w-4", stat.colorClass)} />
                        </div>
                        <p className={cn("text-3xl font-black tabular-nums leading-none", stat.colorClass)}>
                          {stat.value}
                        </p>
                        <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                          {stat.label}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* ── Clause Analysis ── */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-4">
                  <FileWarning className="h-4 w-4 text-gold" />
                  <h2 className="text-[13px] font-bold uppercase tracking-[0.1em] text-foreground">
                    Clause-by-Clause Analysis
                  </h2>
                  <div className="flex-1 h-px bg-gradient-to-r from-border/40 to-transparent ml-2" />
                </div>

                {result.clauses.map((clause, index) => {
                  const sev = SEVERITY_CONFIG[clause.severity]
                  const typeConf = TYPE_CONFIG[clause.type]
                  const TypeIcon = typeConf.icon
                  const SevIcon = sev.icon
                  const isExpanded = expandedClause === clause.id

                  return (
                    <div
                      key={clause.id}
                      className={cn(
                        "rounded-xl border border-border/35 glass-subtle overflow-hidden cursor-pointer transition-all duration-300",
                        sev.border,
                        sev.glow,
                        isExpanded && "border-border/50"
                      )}
                      style={{
                        animationDelay: `${index * 80}ms`,
                      }}
                      onClick={() => setExpandedClause(isExpanded ? null : clause.id)}
                    >
                      {/* Clause header */}
                      <div className="flex items-center justify-between px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-lg",
                            clause.severity === "high" ? "bg-destructive/15" :
                            clause.severity === "medium" ? "bg-warning/15" : "bg-success/15"
                          )}>
                            <TypeIcon className={cn("h-4 w-4", typeConf.color)} />
                          </div>
                          <div>
                            <p className="text-[13px] font-semibold text-foreground">
                              {typeConf.label}
                            </p>
                            {!isExpanded && (
                              <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1 max-w-[400px]">
                                {clause.text}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <div className={cn(
                            "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]",
                            sev.badge
                          )}>
                            <SevIcon className={cn("h-3 w-3", sev.iconColor)} />
                            {clause.severity}
                          </div>
                          <ChevronDown className={cn(
                            "h-4 w-4 text-muted-foreground transition-transform duration-300",
                            isExpanded && "rotate-180"
                          )} />
                        </div>
                      </div>

                      {/* Expanded content */}
                      <div className={cn(
                        "overflow-hidden transition-all duration-300",
                        isExpanded ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
                      )}>
                        <div className="border-t border-border/25 px-5 pb-5 pt-4 space-y-4">
                          {/* Clause text */}
                          <div className="code-block px-4 py-3.5">
                            <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-muted-foreground/70 mb-2">
                              Clause Text
                            </p>
                            <p className="text-[13px] italic text-foreground/80 leading-relaxed font-mono">
                              &ldquo;{clause.text}&rdquo;
                            </p>
                          </div>

                          {/* Analysis */}
                          <div>
                            <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.15em] text-muted-foreground/70">
                              Analysis
                            </p>
                            <p className="text-[13px] text-foreground/85 leading-relaxed">
                              {clause.explanation}
                            </p>
                          </div>

                          {/* Suggestion */}
                          {clause.suggestion && (
                            <div className="rounded-xl border border-gold/25 bg-gold/5 px-4 py-4">
                              <div className="flex items-center gap-2 mb-2">
                                <Scale className="h-3.5 w-3.5 text-gold" />
                                <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-gold">
                                  Suggested Improvement
                                </p>
                              </div>
                              <p className="text-[13px] text-foreground/85 leading-relaxed">
                                {clause.suggestion}
                              </p>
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
