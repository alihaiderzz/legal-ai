"use client"

import { useState, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Textarea } from "@/components/ui/textarea"
import { ConfidenceMeter } from "@/components/confidence-meter"
import { IntelligencePanel } from "@/components/intelligence-panel"
import { JurisdictionSelector, type Jurisdiction } from "@/components/jurisdiction-selector"
import {
  Send,
  Sparkles,
  Copy,
  Check,
  ToggleLeft,
  ToggleRight,
  BookOpen,
  Brain,
  Zap,
  Globe,
  Activity,
  Scale,
} from "lucide-react"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  confidence?: number
  citations?: string[]
  isPlainEnglish?: boolean
  keyIssues?: string[]
  suggestedActions?: string[]
  jurisdiction?: string
  timestamp?: string
}

interface LegalChatProps {
  studentMode: boolean
}

const JURISDICTION_LABELS: Record<string, string> = {
  federal: "Commonwealth",
  state: "State",
  nsw: "NSW",
  vic: "VIC",
  qld: "QLD",
  wa: "WA",
  sa: "SA",
  tas: "TAS",
  nt: "NT",
  act: "ACT",
  international: "International",
}

const SAMPLE_RESPONSES = [
  {
    content: `**Issue**
The question concerns whether an employer can lawfully terminate an employee during the probationary period without providing reasons.

**Rule**
Under the *Fair Work Act 2009* (Cth), employees who have completed the minimum employment period are protected from unfair dismissal. The minimum employment period is:
- 6 months for employers with 15 or more employees
- 12 months for small business employers (fewer than 15 employees)

Section 382 of the Act specifies these qualifying periods.

**Application**
During the probationary period (typically the first 6 months), employees generally do not have access to unfair dismissal remedies. However, employers must still:
1. Not terminate for a prohibited reason under the *General Protections* provisions (Part 3-1)
2. Provide proper notice as per the employment contract or NES
3. Pay all outstanding entitlements

**Conclusion**
Yes, an employer can terminate during probation without providing detailed reasons, but must comply with notice requirements and cannot terminate for discriminatory or prohibited reasons.`,
    confidence: 92,
    citations: ["Fair Work Act 2009 (Cth) ss 382-384", "Byrne v Australian Airlines Ltd (1995) 185 CLR 410"],
    keyIssues: ["Probationary period limitations apply", "General protections still active"],
    suggestedActions: ["Review employment contract terms", "Check for prohibited reasons"],
  },
  {
    content: `**Overview of Australian Consumer Law Protection**

Under the *Australian Consumer Law* (Schedule 2 of the *Competition and Consumer Act 2010* (Cth)), consumers have automatic guarantees when purchasing goods and services.

**Consumer Guarantees (Goods)**
Section 54 provides that goods must be of acceptable quality, meaning they are:
- Fit for purpose and acceptable in appearance and finish
- Free from defects, safe and durable

**Remedies Available**
*Major Failure:* Reject goods and obtain refund, or keep goods and receive compensation (s 259)
*Minor Failure:* Require the supplier to repair within reasonable time (s 261)

**Recent Case Law**
In *ACCC v Valve Corporation* [2017] FCA 224, the Federal Court confirmed that Australian Consumer Law applies to digital goods sold by overseas companies to Australian consumers.`,
    confidence: 88,
    citations: ["Competition and Consumer Act 2010 (Cth) Sch 2", "ACCC v Valve Corporation [2017] FCA 224", "Australian Consumer Law ss 54, 259, 261"],
    keyIssues: ["Consumer guarantee violation detected", "Time-sensitive remedies available"],
    suggestedActions: ["Document the fault", "Contact retailer within reasonable time", "Consider ACCC complaint if unresolved"],
  },
]

function ThinkingBubble() {
  return (
    <div className="flex justify-start animate-in fade-in-0 slide-in-from-bottom-2 duration-300">
      <div
        className="rounded-2xl rounded-tl-sm border border-border/50 px-5 py-4 max-w-xs"
        style={{ background: "oklch(0.135 0.024 245)" }}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="relative h-4 w-4">
            <div className="absolute inset-0 rounded-full bg-[oklch(0.51_0.22_12)] opacity-30 animate-ping" />
            <Brain className="relative h-4 w-4 text-[oklch(0.64_0.185_12)]" />
          </div>
          <span className="label-caps text-[oklch(0.64_0.185_12)]" style={{ fontSize: "0.6rem" }}>
            Analyzing
          </span>
          <Activity className="h-3 w-3 text-muted-fg animate-pulse" />
        </div>
        <div className="space-y-2">
          {["Parsing legal context...", "Searching case law...", "Synthesizing response..."].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <span
                className="h-1.5 w-1.5 rounded-full bg-[oklch(0.51_0.22_12)] animate-bounce"
                style={{ animationDelay: `${i * 0.18}s` }}
              />
              <span className="font-mono text-[11px] text-muted-fg">{s}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 h-px overflow-hidden rounded-full bg-border/40">
          <div
            className="h-full w-1/2 rounded-full"
            style={{
              background: "linear-gradient(to right, transparent, oklch(0.51 0.22 12), transparent)",
              animation: "shimmer 1.4s infinite",
              backgroundSize: "300% 100%",
            }}
          />
        </div>
      </div>
    </div>
  )
}

export function LegalChat({ studentMode }: LegalChatProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [jurisdiction, setJurisdiction] = useState<Jurisdiction>("federal")
  const [plainEnglish, setPlainEnglish] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [showIntelligence, setShowIntelligence] = useState(false)
  const [latestAnalysis, setLatestAnalysis] = useState<Message | null>(null)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const ts = new Date().toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit", hour12: false })
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      jurisdiction,
      timestamp: ts,
    }
    setMessages(p => [...p, userMsg])
    setInput("")
    setIsLoading(true)

    setTimeout(() => {
      const data = SAMPLE_RESPONSES[Math.floor(Math.random() * SAMPLE_RESPONSES.length)]
      const ts2 = new Date().toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit", hour12: false })
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.content,
        confidence: data.confidence,
        citations: data.citations,
        isPlainEnglish: plainEnglish,
        keyIssues: data.keyIssues,
        suggestedActions: data.suggestedActions,
        jurisdiction,
        timestamp: ts2,
      }
      setMessages(p => [...p, aiMsg])
      setLatestAnalysis(aiMsg)
      setShowIntelligence(true)
      setIsLoading(false)
    }, 2600)
  }

  const copy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const jLabel = JURISDICTION_LABELS[jurisdiction] ?? jurisdiction

  return (
    <div className="flex h-full overflow-hidden">
      {/* ── Chat area ── */}
      <div className="flex flex-1 flex-col min-w-0">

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
              <Scale className="h-4 w-4 text-white" />
            </div>
            <div>
              <h1 className="text-[14px] font-bold tracking-[-0.02em] text-foreground">Legal Assistant</h1>
              <p className="label-caps text-muted-fg" style={{ fontSize: "0.58rem" }}>
                {studentMode ? "IRAC Mode · Academic" : `${jLabel} Jurisdiction · Professional`}
              </p>
            </div>
            {studentMode && (
              <span className="section-eyebrow" style={{ fontSize: "0.58rem" }}>IRAC</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPlainEnglish(p => !p)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] font-medium border transition-all",
                plainEnglish
                  ? "border-[oklch(0.51_0.22_12/0.4)] bg-[oklch(0.51_0.22_12/0.12)] text-[oklch(0.64_0.185_12)]"
                  : "border-border/50 text-muted-fg hover:border-border-hover hover:bg-bg-elevated hover:text-foreground"
              )}
            >
              {plainEnglish ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
              <span className="hidden sm:inline">Plain English</span>
            </button>

            <JurisdictionSelector value={jurisdiction} onChange={setJurisdiction} />

            <button
              onClick={() => setShowIntelligence(p => !p)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] font-medium border transition-all",
                showIntelligence
                  ? "border-[oklch(0.51_0.22_12/0.4)] bg-[oklch(0.51_0.22_12/0.12)] text-[oklch(0.64_0.185_12)]"
                  : "border-border/50 text-muted-fg hover:border-border-hover hover:bg-bg-elevated hover:text-foreground"
              )}
            >
              <Brain className="h-4 w-4" />
              <span className="hidden lg:inline">Intel Panel</span>
            </button>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {messages.length === 0 ? (
            /* ── Empty state ── */
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="relative mb-8">
                <div
                  className="absolute inset-0 rounded-2xl blur-2xl opacity-30"
                  style={{ background: "oklch(0.51 0.22 12)" }}
                />
                <div
                  className="relative flex h-20 w-20 items-center justify-center rounded-2xl animate-float"
                  style={{ background: "linear-gradient(135deg, oklch(0.51 0.22 12 / 0.2), oklch(0.36 0.20 12 / 0.1))", border: "1px solid oklch(0.51 0.22 12 / 0.25)" }}
                >
                  <BookOpen className="h-9 w-9 text-[oklch(0.64_0.185_12)]" />
                </div>
              </div>

              <h2 className="mb-1 text-[26px] font-bold tracking-[-0.03em] text-foreground">
                How can I assist you?
              </h2>
              <p className="mb-1 label-caps text-muted-fg" style={{ fontSize: "0.62rem" }}>
                {jLabel} Jurisdiction · Legal Intelligence System
              </p>
              <p className="mb-10 max-w-md text-[13px] text-muted-fg leading-relaxed mt-2">
                Ask legal questions, analyze contracts, or get help with citations.
                Expert Australian law with verifiable references.
              </p>

              <div className="grid max-w-2xl gap-3 md:grid-cols-2">
                {[
                  { q: "What are my rights if I'm terminated during probation?", tag: "Employment" },
                  { q: "Explain the Australian Consumer Law guarantees", tag: "Consumer" },
                  { q: "What constitutes negligence under tort law?", tag: "Tort" },
                  { q: "Summarize defamation law in NSW", tag: "Civil" },
                ].map((item, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(item.q)}
                    className="group relative rounded-xl border border-border/50 text-left p-4 card-lift card-accented overflow-hidden"
                    style={{ background: "oklch(0.135 0.024 245)" }}
                  >
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="section-eyebrow" style={{ fontSize: "0.58rem" }}>{item.tag}</span>
                      <Zap className="h-3.5 w-3.5 text-muted-fg opacity-0 group-hover:opacity-60 transition-all" />
                    </div>
                    <p className="text-[13px] text-muted-fg group-hover:text-foreground leading-snug transition-colors">
                      {item.q}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-5">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex animate-in fade-in-0 slide-in-from-bottom-2 duration-300",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {msg.role === "user" ? (
                    /* User bubble */
                    <div className="max-w-[76%]">
                      <div className="mb-1.5 flex items-center justify-end gap-2">
                        {msg.jurisdiction && (
                          <span className="flex items-center gap-1 rounded-full border border-[oklch(0.51_0.22_12/0.3)] bg-[oklch(0.51_0.22_12/0.1)] px-2 py-0.5 label-caps text-[oklch(0.64_0.185_12)]" style={{ fontSize: "0.58rem" }}>
                            <Globe className="h-2.5 w-2.5" />
                            {JURISDICTION_LABELS[msg.jurisdiction] ?? msg.jurisdiction}
                          </span>
                        )}
                        {msg.timestamp && (
                          <span className="font-mono text-[10px] text-dim-fg">{msg.timestamp}</span>
                        )}
                      </div>
                      <div
                        className="rounded-2xl rounded-br-sm px-5 py-3.5"
                        style={{
                          background: "linear-gradient(135deg, oklch(0.51 0.22 12), oklch(0.40 0.21 12))",
                          boxShadow: "0 4px 20px oklch(0.51 0.22 12 / 0.30)",
                        }}
                      >
                        <p className="text-[13px] leading-relaxed text-white font-medium">{msg.content}</p>
                      </div>
                    </div>
                  ) : (
                    /* AI bubble */
                    <div className="w-full max-w-[90%]">
                      {/* Meta row */}
                      <div className="flex items-center gap-2 mb-2">
                        <div className="h-px flex-1" style={{ background: "linear-gradient(to right, oklch(0.51 0.22 12 / 0.4), transparent)" }} />
                        <span className="label-caps text-[oklch(0.64_0.185_12)]" style={{ fontSize: "0.58rem" }}>
                          LexEdge · Response
                        </span>
                        {msg.timestamp && (
                          <span className="font-mono text-[10px] text-dim-fg">[{msg.timestamp}]</span>
                        )}
                        {msg.jurisdiction && (
                          <span className="rounded border border-border/40 bg-bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted-fg">
                            {(JURISDICTION_LABELS[msg.jurisdiction] ?? msg.jurisdiction).toUpperCase()}
                          </span>
                        )}
                        <div className="h-px flex-1" style={{ background: "linear-gradient(to left, oklch(0.51 0.22 12 / 0.4), transparent)" }} />
                      </div>

                      <div
                        className="rounded-2xl rounded-tl-sm border border-border/40 overflow-hidden"
                        style={{ background: "oklch(0.135 0.024 245)" }}
                      >
                        {/* Confidence bar */}
                        {msg.confidence && (
                          <div className="flex items-center justify-between border-b border-border/30 bg-bg-surface/50 px-5 py-3">
                            <div className="flex items-center gap-4">
                              <ConfidenceMeter score={msg.confidence} label="Confidence" size="sm" />
                              <div className="flex items-center gap-1.5 text-[oklch(0.62_0.19_150)]">
                                <Activity className="h-3 w-3" />
                                <span className="text-[10px] font-medium">Verified</span>
                              </div>
                            </div>
                            <button
                              onClick={() => copy(msg.content, msg.id)}
                              className={cn(
                                "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[10px] font-medium transition-all",
                                copiedId === msg.id
                                  ? "border-[oklch(0.62_0.19_150/0.4)] bg-[oklch(0.62_0.19_150/0.1)] text-[oklch(0.62_0.19_150)] copy-success-flash"
                                  : "border-border/40 text-muted-fg hover:border-border-hover hover:bg-bg-overlay hover:text-foreground"
                              )}
                            >
                              {copiedId === msg.id ? <><Check className="h-3 w-3" /> Copied</> : <><Copy className="h-3 w-3" /> Copy</>}
                            </button>
                          </div>
                        )}

                        {/* Content */}
                        <div className="px-5 py-4">
                          <div className="text-[13px] leading-[1.8] text-foreground/90 whitespace-pre-wrap">
                            {msg.content}
                          </div>
                        </div>

                        {/* Citations */}
                        {msg.citations && msg.citations.length > 0 && (
                          <div className="border-t border-border/30 px-5 py-3.5 bg-bg-surface/30">
                            <p className="mb-2.5 flex items-center gap-1.5 label-caps text-[oklch(0.64_0.185_12)]" style={{ fontSize: "0.6rem" }}>
                              <BookOpen className="h-3 w-3" /> Legal Citations
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {msg.citations.map((cite, i) => (
                                <button
                                  key={i}
                                  onClick={() => copy(cite, `cite-${msg.id}-${i}`)}
                                  className={cn(
                                    "rounded-lg border px-3 py-1.5 font-mono text-[11px] transition-all",
                                    copiedId === `cite-${msg.id}-${i}`
                                      ? "border-[oklch(0.62_0.19_150/0.4)] bg-[oklch(0.62_0.19_150/0.1)] text-[oklch(0.62_0.19_150)]"
                                      : "border-border/35 bg-bg-surface/40 text-muted-fg hover:border-border-hover hover:bg-bg-overlay hover:text-foreground"
                                  )}
                                >
                                  {copiedId === `cite-${msg.id}-${i}` ? <span className="flex items-center gap-1"><Check className="h-3 w-3" /> Copied</span> : cite}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {isLoading && <ThinkingBubble />}
              <div ref={endRef} />
            </div>
          )}
        </div>

        {/* ── Input ── */}
        <div
          className="border-t border-border/50 px-6 py-4 shrink-0"
          style={{ background: "oklch(0.095 0.027 245 / 0.90)" }}
        >
          <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
            <div className="relative">
              <Textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Ask a legal question or paste text for analysis..."
                className="min-h-[60px] max-h-[180px] resize-none rounded-xl border-border/50 pr-14 pl-5 py-4 text-[13px] leading-relaxed placeholder:text-muted-fg/40 transition-all"
                style={{ background: "oklch(0.135 0.024 245)" }}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    handleSubmit(e)
                  }
                }}
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-lg disabled:opacity-35 transition-all btn-crimson"
              >
                {isLoading ? <Sparkles className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
            <div className="mt-2 flex items-center justify-center gap-4 label-caps text-dim-fg/50" style={{ fontSize: "0.58rem" }}>
              <span><kbd className="rounded bg-bg-overlay border border-border/30 px-1.5 py-0.5 font-mono text-[9px]">↵</kbd> Send</span>
              <span className="text-border/40">·</span>
              <span><kbd className="rounded bg-bg-overlay border border-border/30 px-1.5 py-0.5 font-mono text-[9px]">⇧↵</kbd> New line</span>
              <span className="text-border/40">·</span>
              <span><kbd className="rounded bg-bg-overlay border border-border/30 px-1.5 py-0.5 font-mono text-[9px]">/</kbd> Commands</span>
            </div>
          </form>
        </div>
      </div>

      {/* ── Intelligence Panel ── */}
      {showIntelligence && (
        <div
          className="w-[288px] border-l border-border/50 p-4 overflow-y-auto flex-shrink-0 animate-in slide-in-from-right-2 duration-300"
          style={{ background: "oklch(0.095 0.027 245)" }}
        >
          <IntelligencePanel
            riskScore={latestAnalysis ? 35 : 0}
            confidenceScore={latestAnalysis?.confidence ?? 0}
            keyIssues={latestAnalysis?.keyIssues ?? []}
            suggestedActions={latestAnalysis?.suggestedActions ?? []}
            jurisdiction={jLabel}
          />
        </div>
      )}
    </div>
  )
}
