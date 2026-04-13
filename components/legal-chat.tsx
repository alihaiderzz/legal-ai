"use client"

import { useState, useRef, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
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

const jurisdictionLabels: Record<string, string> = {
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

const sampleResponses = [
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
Yes, an employer can terminate during probation without providing detailed reasons, but must comply with notice requirements and cannot terminate for discriminatory or prohibited reasons.

**Key Citations:**
- *Fair Work Act 2009* (Cth) ss 382-384
- *Workplace Relations Amendment (Work Choices) Act 2005* (Cth)
- *Byrne v Australian Airlines Ltd* (1995) 185 CLR 410`,
    confidence: 92,
    citations: [
      "Fair Work Act 2009 (Cth) ss 382-384",
      "Byrne v Australian Airlines Ltd (1995) 185 CLR 410",
    ],
    keyIssues: ["Probationary period limitations apply", "General protections still active"],
    suggestedActions: ["Review employment contract terms", "Check for prohibited reasons"],
  },
  {
    content: `**Overview of Australian Consumer Law Protection**

Under the *Australian Consumer Law* (Schedule 2 of the *Competition and Consumer Act 2010* (Cth)), consumers have automatic guarantees when purchasing goods and services.

**Consumer Guarantees (Goods)**
Section 54 provides that goods must be of acceptable quality, meaning they are:
- Fit for purpose
- Acceptable in appearance and finish
- Free from defects
- Safe and durable

**Remedies Available**
Where a guarantee is not met, the consumer may be entitled to:

*Major Failure:* Reject goods and obtain refund, or keep goods and receive compensation (s 259)

*Minor Failure:* Require the supplier to repair within reasonable time (s 261)

**Recent Case Law:**
In *ACCC v Valve Corporation* [2017] FCA 224, the Federal Court confirmed that Australian Consumer Law applies to digital goods sold by overseas companies to Australian consumers.

**Practical Application:**
For your situation involving a faulty laptop purchased 3 months ago, you would likely be entitled to a repair, replacement, or refund depending on the severity of the fault.`,
    confidence: 88,
    citations: [
      "Competition and Consumer Act 2010 (Cth) Sch 2",
      "ACCC v Valve Corporation [2017] FCA 224",
      "Australian Consumer Law ss 54, 259, 261",
    ],
    keyIssues: ["Consumer guarantee violation detected", "Time-sensitive remedies available"],
    suggestedActions: ["Document the fault", "Contact retailer within reasonable time", "Consider ACCC complaint if unresolved"],
  },
]

function ThinkingAnimation() {
  return (
    <div className="flex justify-start animate-in fade-in-0 slide-in-from-bottom-2">
      <div className="glass border border-border/40 rounded-2xl rounded-tl-sm px-5 py-4 max-w-sm">
        {/* Header */}
        <div className="flex items-center gap-2.5 mb-3">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-gold/30 animate-ping" style={{ animationDuration: '1.5s' }} />
            <Brain className="relative h-4 w-4 text-gold" />
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-gold">
            Analyzing
          </span>
          <Activity className="h-3 w-3 text-gold/60 animate-pulse" />
        </div>

        {/* Thinking steps */}
        <div className="space-y-2">
          {["Parsing legal context...", "Searching case law...", "Synthesizing response..."].map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <div
                className="h-1.5 w-1.5 rounded-full bg-gold animate-bounce"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
              <span className="text-[11px] text-muted-foreground font-mono">{step}</span>
            </div>
          ))}
        </div>

        {/* Scanning bar */}
        <div className="mt-3 h-0.5 overflow-hidden rounded-full bg-muted/30">
          <div
            className="h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-gold to-transparent"
            style={{
              animation: "shimmer 1.2s infinite",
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
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isLoading])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const now = new Date()
    const timeStr = now.toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      jurisdiction,
      timestamp: timeStr,
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    setTimeout(() => {
      const responseData = sampleResponses[Math.floor(Math.random() * sampleResponses.length)]
      const now2 = new Date()
      const t2 = now2.toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: responseData.content,
        confidence: responseData.confidence,
        citations: responseData.citations,
        isPlainEnglish: plainEnglish,
        keyIssues: responseData.keyIssues,
        suggestedActions: responseData.suggestedActions,
        jurisdiction,
        timestamp: t2,
      }
      setMessages((prev) => [...prev, assistantMessage])
      setLatestAnalysis(assistantMessage)
      setShowIntelligence(true)
      setIsLoading(false)
    }, 2500)
  }

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const jLabel = jurisdictionLabels[jurisdiction] ?? jurisdiction

  return (
    <div className="flex h-full overflow-hidden">
      {/* ── Main Chat Area ── */}
      <div className="flex flex-1 flex-col min-w-0">

        {/* Header */}
        <header className="flex items-center justify-between border-b border-border/30 px-6 py-3.5 shrink-0 bg-gradient-to-r from-background/40 to-transparent backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-[0.05em] text-foreground">Legal Assistant</h1>
                {studentMode && (
                  <span className="rounded-full bg-gold/15 border border-gold/30 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.15em] text-gold">
                    IRAC
                  </span>
                )}
              </div>
              <p className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground/70">
                {studentMode ? "Academic Mode · IRAC Method" : "Professional Analysis · Real-time"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Plain English toggle */}
            <button
              onClick={() => setPlainEnglish(!plainEnglish)}
              className={cn(
                "flex items-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-medium transition-all border",
                plainEnglish
                  ? "border-gold/40 bg-gold/10 text-gold shadow-[0_0_12px_oklch(0.82_0.14_85/0.2)]"
                  : "border-border/40 text-muted-foreground hover:border-gold/30 hover:bg-gold/5 hover:text-foreground"
              )}
            >
              {plainEnglish ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
              <span className="hidden sm:inline">Plain English</span>
            </button>

            {/* Jurisdiction selector */}
            <JurisdictionSelector value={jurisdiction} onChange={setJurisdiction} />

            {/* Intelligence panel toggle */}
            <button
              onClick={() => setShowIntelligence(!showIntelligence)}
              className={cn(
                "flex items-center gap-1.5 rounded-xl px-3 py-2 text-[12px] font-medium transition-all border",
                showIntelligence
                  ? "border-gold/40 bg-gold/10 text-gold shadow-[0_0_12px_oklch(0.82_0.14_85/0.2)]"
                  : "border-border/40 text-muted-foreground hover:border-gold/30 hover:bg-gold/5 hover:text-foreground"
              )}
            >
              <Brain className="h-4 w-4" />
              <span className="hidden lg:inline">Intel Panel</span>
            </button>
          </div>
        </header>

        {/* Messages area */}
        <div className="relative flex-1 overflow-y-auto p-6">
          {messages.length === 0 ? (
            /* Empty state */
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="relative mb-8">
                <div className="absolute inset-0 rounded-3xl bg-gold/15 blur-3xl animate-pulse" />
                <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-gold/20 bg-gradient-to-br from-gold/15 to-gold/5 animate-float">
                  <BookOpen className="h-11 w-11 text-gold drop-shadow-[0_0_12px_oklch(0.82_0.14_85/0.8)]" />
                </div>
              </div>
              <h2 className="mb-2 text-2xl font-bold tracking-[0.04em] text-foreground">
                How can I assist you?
              </h2>
              <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-gold-dim font-medium">
                Legal Intelligence System · {jLabel} Jurisdiction
              </p>
              <p className="mb-10 max-w-md text-sm text-muted-foreground leading-relaxed">
                Ask legal questions, analyze contracts, or get help with citations.
                Expert Australian law analysis with verifiable references.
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
                    className="group relative rounded-xl border border-border/40 glass-subtle p-4 text-left transition-all hover:border-gold/35 hover-lift overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-gold/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                    <div className="relative">
                      <div className="flex items-center justify-between mb-2">
                        <span className="rounded-full bg-gold/10 border border-gold/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-gold-dim">
                          {item.tag}
                        </span>
                        <Zap className="h-3.5 w-3.5 text-gold opacity-0 transition-all group-hover:opacity-100" />
                      </div>
                      <p className="text-[13px] text-muted-foreground group-hover:text-foreground leading-snug transition-colors">
                        {item.q}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-5">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex animate-in fade-in-0 slide-in-from-bottom-3",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {message.role === "user" ? (
                    /* User bubble */
                    <div className="max-w-[78%]">
                      {/* Meta */}
                      <div className="flex items-center justify-end gap-2 mb-1.5">
                        {message.jurisdiction && (
                          <span className="flex items-center gap-1 rounded-full bg-gold/10 border border-gold/25 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.15em] text-gold-dim">
                            <Globe className="h-2.5 w-2.5" />
                            {jurisdictionLabels[message.jurisdiction] ?? message.jurisdiction}
                          </span>
                        )}
                        {message.timestamp && (
                          <span className="text-[9px] font-mono text-muted-foreground/50">{message.timestamp}</span>
                        )}
                      </div>
                      <div className="rounded-2xl rounded-br-sm bg-gradient-to-br from-gold to-gold-muted px-5 py-3.5 text-primary-foreground shadow-[0_0_20px_oklch(0.82_0.14_85/0.35)]">
                        <p className="text-[13px] leading-relaxed font-medium">{message.content}</p>
                      </div>
                    </div>
                  ) : (
                    /* Assistant bubble — intelligence log style */
                    <div className="max-w-[88%] w-full">
                      {/* Log header */}
                      <div className="flex items-center gap-3 mb-2">
                        <div className="flex items-center gap-1.5">
                          <div className="h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_6px_oklch(0.82_0.14_85/0.9)]" />
                          <span className="text-[9px] font-mono font-bold uppercase tracking-[0.2em] text-gold">
                            LEX_EDGE · ANALYSIS
                          </span>
                        </div>
                        {message.timestamp && (
                          <span className="text-[9px] font-mono text-muted-foreground/40">[{message.timestamp}]</span>
                        )}
                        {message.jurisdiction && (
                          <span className="rounded bg-muted/40 border border-border/30 px-1.5 py-0.5 text-[9px] font-mono text-muted-foreground/60">
                            JX:{(jurisdictionLabels[message.jurisdiction] ?? message.jurisdiction).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="glass border border-border/40 rounded-2xl rounded-tl-sm overflow-hidden log-bubble">
                        {/* Confidence + controls bar */}
                        {message.confidence && (
                          <div className="flex items-center justify-between border-b border-border/25 bg-muted/15 px-5 py-3">
                            <div className="flex items-center gap-4">
                              <ConfidenceMeter score={message.confidence} label="Confidence" size="sm" />
                              <div className="h-4 w-px bg-border/40" />
                              <div className="flex items-center gap-1.5">
                                <Activity className="h-3 w-3 text-success" />
                                <span className="text-[10px] font-medium text-success">Verified</span>
                              </div>
                            </div>
                            <button
                              onClick={() => copyToClipboard(message.content, message.id)}
                              className={cn(
                                "flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[10px] font-medium transition-all",
                                copiedId === message.id
                                  ? "border-success/40 bg-success/10 text-success copy-success-flash"
                                  : "border-border/35 text-muted-foreground hover:border-gold/35 hover:bg-gold/8 hover:text-gold"
                              )}
                            >
                              {copiedId === message.id ? (
                                <><Check className="h-3 w-3" /> Copied</>
                              ) : (
                                <><Copy className="h-3 w-3" /> Copy</>
                              )}
                            </button>
                          </div>
                        )}

                        {/* Content */}
                        <div className="px-5 py-4">
                          <div className="text-[13px] leading-7 text-foreground/90 whitespace-pre-wrap font-[450]">
                            {message.content}
                          </div>
                        </div>

                        {/* Citations */}
                        {message.citations && message.citations.length > 0 && (
                          <div className="border-t border-border/25 px-5 py-3.5 bg-muted/10">
                            <p className="mb-2.5 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-gold">
                              <BookOpen className="h-3 w-3" /> Legal Citations
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {message.citations.map((citation, i) => (
                                <button
                                  key={i}
                                  onClick={() => copyToClipboard(citation, `cite-${message.id}-${i}`)}
                                  className={cn(
                                    "group relative rounded-lg border px-3 py-1.5 font-mono text-[11px] transition-all",
                                    copiedId === `cite-${message.id}-${i}`
                                      ? "border-success/40 bg-success/10 text-success"
                                      : "border-border/30 bg-muted/20 text-muted-foreground hover:border-gold/35 hover:bg-gold/8 hover:text-gold"
                                  )}
                                >
                                  {copiedId === `cite-${message.id}-${i}` ? (
                                    <span className="flex items-center gap-1"><Check className="h-3 w-3" /> Copied</span>
                                  ) : citation}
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

              {/* Thinking animation */}
              {isLoading && <ThinkingAnimation />}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* ── Input ── */}
        <div className="border-t border-border/30 px-6 py-4 shrink-0 bg-gradient-to-t from-background/50 to-transparent backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
            <div className="relative">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a legal question, analyze text, or cite a case..."
                className="min-h-[64px] max-h-[200px] resize-none rounded-2xl border-border/40 bg-muted/20 pr-16 pl-5 py-4 text-[13px] leading-relaxed focus:border-gold/50 focus:ring-gold/15 focus:shadow-[0_0_20px_oklch(0.82_0.14_85/0.1)] placeholder:text-muted-foreground/50 transition-all"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    handleSubmit(e)
                  }
                }}
              />
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || isLoading}
                className="absolute bottom-3 right-3 h-10 w-10 rounded-xl bg-gradient-to-br from-gold to-gold-muted text-primary-foreground shadow-[0_0_16px_oklch(0.82_0.14_85/0.3)] hover:shadow-[0_0_24px_oklch(0.82_0.14_85/0.5)] hover:scale-105 disabled:opacity-40 disabled:shadow-none transition-all"
              >
                {isLoading ? (
                  <Sparkles className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            <div className="mt-2 flex items-center justify-center gap-4 text-[10px] text-muted-foreground/50">
              <span>
                <kbd className="rounded bg-muted/40 border border-border/30 px-1.5 py-0.5 font-mono text-[9px]">↵</kbd>
                {" "}Send
              </span>
              <span className="text-border/40">·</span>
              <span>
                <kbd className="rounded bg-muted/40 border border-border/30 px-1.5 py-0.5 font-mono text-[9px]">⇧↵</kbd>
                {" "}New line
              </span>
              <span className="text-border/40">·</span>
              <span>
                <kbd className="rounded bg-muted/40 border border-border/30 px-1.5 py-0.5 font-mono text-[9px]">/</kbd>
                {" "}Commands
              </span>
            </div>
          </form>
        </div>
      </div>

      {/* ── Intelligence Panel ── */}
      {showIntelligence && (
        <div className="w-[300px] border-l border-border/30 p-4 overflow-y-auto flex-shrink-0 animate-in slide-in-from-right-2 duration-300">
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
