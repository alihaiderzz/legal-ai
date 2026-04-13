"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Quote,
  Copy,
  Check,
  Search,
  BookOpen,
  Scale,
  FileText,
  Sparkles,
  Zap,
  Brain,
  ExternalLink,
  Hash,
} from "lucide-react"

interface Citation {
  id: string
  type: "case" | "legislation" | "journal"
  aglc4: string
  austlii?: string
  summary?: string
}

const sampleCitations: Citation[] = [
  {
    id: "1",
    type: "case",
    aglc4: "Mabo v Queensland (No 2) (1992) 175 CLR 1",
    austlii: "Mabo v Queensland (No 2) [1992] HCA 23; (1992) 175 CLR 1",
    summary: "Landmark High Court decision recognising native title in Australia.",
  },
  {
    id: "2",
    type: "legislation",
    aglc4: "Competition and Consumer Act 2010 (Cth) sch 2 ('Australian Consumer Law')",
    summary: "Principal legislation governing consumer protection in Australia.",
  },
  {
    id: "3",
    type: "case",
    aglc4: "Donoghue v Stevenson [1932] AC 562",
    austlii: "Donoghue v Stevenson [1932] UKHL 100",
    summary: "Established the modern law of negligence and the 'neighbour principle'.",
  },
  {
    id: "4",
    type: "journal",
    aglc4: "Adrienne Stone, 'The Limits of Constitutional Text and Structure: Standards of Review and the Freedom of Political Communication' (1999) 23 Melbourne University Law Review 668",
    summary: "Analysis of implied freedom of political communication.",
  },
  {
    id: "5",
    type: "legislation",
    aglc4: "Fair Work Act 2009 (Cth) ss 382-384",
    summary: "Provisions regarding unfair dismissal remedies and qualifying periods.",
  },
]

const TYPE_CONFIG = {
  case: {
    icon: Scale,
    label: "Case Law",
    color: "text-gold",
    bg: "bg-gold/10",
    border: "border-gold/30",
    dot: "bg-gold",
  },
  legislation: {
    icon: BookOpen,
    label: "Legislation",
    color: "text-success",
    bg: "bg-success/10",
    border: "border-success/30",
    dot: "bg-success",
  },
  journal: {
    icon: FileText,
    label: "Journal Article",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    dot: "bg-blue-400",
  },
} as const

function CopyButton({
  text,
  id,
  copiedId,
  onCopy,
  variant = "default",
}: {
  text: string
  id: string
  copiedId: string | null
  onCopy: (text: string, id: string) => void
  variant?: "default" | "subtle"
}) {
  const copied = copiedId === id
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onCopy(text, id) }}
      className={cn(
        "group relative flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] transition-all duration-200 overflow-hidden",
        copied
          ? "border-success/40 bg-success/12 text-success shadow-[0_0_10px_oklch(0.72_0.2_145/0.2)] copy-success-flash"
          : variant === "default"
          ? "border-border/35 text-muted-foreground hover:border-gold/40 hover:bg-gold/8 hover:text-gold hover:shadow-[0_0_10px_oklch(0.82_0.14_85/0.15)]"
          : "border-border/25 text-muted-foreground/60 hover:border-gold/30 hover:bg-gold/5 hover:text-gold"
      )}
    >
      {/* Flash overlay */}
      {copied && (
        <span className="absolute inset-0 rounded-lg bg-success/10 animate-ping opacity-30" style={{ animationDuration: '0.5s', animationIterationCount: 1 }} />
      )}
      <span className="relative flex items-center gap-1.5">
        {copied ? (
          <><Check className="h-3 w-3" /> Copied!</>
        ) : (
          <><Copy className="h-3 w-3 group-hover:scale-110 transition-transform" /> Copy</>
        )}
      </span>
    </button>
  )
}

function CodeBlock({ content, label, index }: { content: string; label?: string; index?: number }) {
  return (
    <div className="code-block group relative">
      {/* Terminal dot row */}
      <div className="flex items-center gap-1.5 border-b border-border/30 px-4 py-2.5 bg-muted/10">
        <span className="h-2 w-2 rounded-full bg-destructive/60" />
        <span className="h-2 w-2 rounded-full bg-warning/60" />
        <span className="h-2 w-2 rounded-full bg-success/60" />
        {label && (
          <span className="ml-3 text-[9px] font-mono font-bold uppercase tracking-[0.2em] text-muted-foreground/60">
            {label}
          </span>
        )}
        {index !== undefined && (
          <div className="ml-auto flex items-center gap-1 text-muted-foreground/40">
            <Hash className="h-3 w-3" />
            <span className="text-[9px] font-mono">{String(index + 1).padStart(2, "0")}</span>
          </div>
        )}
      </div>
      <div className="px-4 py-3.5 font-mono text-[13px] leading-relaxed text-foreground/90">
        {content}
      </div>
    </div>
  )
}

export function CitationGenerator() {
  const [searchQuery, setSearchQuery] = useState("")
  const [paragraphInput, setParagraphInput] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [citations, setCitations] = useState<Citation[]>([])
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("topic")

  const handleSearch = () => {
    const query = activeTab === "topic" ? searchQuery : paragraphInput
    if (!query.trim()) return
    setIsSearching(true)
    setTimeout(() => {
      setCitations(sampleCitations)
      setIsSearching(false)
    }, 2000)
  }

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2500)
  }

  return (
    <div className="flex h-full flex-col">
      {/* ── Header ── */}
      <header className="flex items-center justify-between border-b border-border/30 px-6 py-3.5 shrink-0 bg-gradient-to-r from-background/40 to-transparent backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="absolute inset-0 rounded-xl bg-gold/25 blur-md animate-pulse" />
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-gold to-gold-muted glow-gold border border-gold/20">
              <Quote className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>
          <div>
            <h1 className="text-base font-bold tracking-[0.05em] text-foreground">Citation Generator</h1>
            <p className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground/70">
              AGLC4 · AustLII · Auto-formatted
            </p>
          </div>
        </div>
        {citations.length > 0 && (
          <div className="flex items-center gap-2 rounded-full bg-gold/10 border border-gold/25 px-3 py-1.5">
            <div className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
            <span className="text-[11px] font-semibold text-gold">{citations.length} citations found</span>
          </div>
        )}
      </header>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-3xl space-y-5">
          {/* ── Search Card ── */}
          <Card className="glass border-border/35 overflow-hidden">
            <CardContent className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="mb-6 w-full grid grid-cols-2 bg-muted/25 p-1 rounded-xl border border-border/30">
                  <TabsTrigger
                    value="topic"
                    className="rounded-lg text-[12px] font-medium tracking-[0.02em] data-[state=active]:bg-gold/15 data-[state=active]:text-gold data-[state=active]:shadow-[0_0_12px_oklch(0.82_0.14_85/0.15)] data-[state=active]:border-gold/30 transition-all"
                  >
                    <Search className="mr-2 h-3.5 w-3.5" />
                    Search by Topic
                  </TabsTrigger>
                  <TabsTrigger
                    value="paragraph"
                    className="rounded-lg text-[12px] font-medium tracking-[0.02em] data-[state=active]:bg-gold/15 data-[state=active]:text-gold data-[state=active]:shadow-[0_0_12px_oklch(0.82_0.14_85/0.15)] data-[state=active]:border-gold/30 transition-all"
                  >
                    <FileText className="mr-2 h-3.5 w-3.5" />
                    From Paragraph
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="topic" className="mt-0">
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50" />
                      <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Enter a legal topic (e.g., negligence, consumer law, native title)"
                        className="h-12 rounded-xl border-border/40 bg-muted/20 pl-12 text-[13px] focus:border-gold/50 focus:shadow-[0_0_16px_oklch(0.82_0.14_85/0.1)] placeholder:text-muted-foreground/40 transition-all"
                        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                      />
                    </div>
                    <Button
                      onClick={handleSearch}
                      disabled={!searchQuery.trim() || isSearching}
                      className="h-12 px-5 rounded-xl bg-gradient-to-r from-gold to-gold-muted text-primary-foreground font-semibold text-[13px] hover:shadow-[0_0_20px_oklch(0.82_0.14_85/0.4)] hover:scale-[1.02] disabled:opacity-40 transition-all"
                    >
                      {isSearching ? <Sparkles className="h-4 w-4 animate-spin" /> : <><Zap className="mr-2 h-4 w-4" />Generate</>}
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="paragraph" className="mt-0 space-y-4">
                  <Textarea
                    value={paragraphInput}
                    onChange={(e) => setParagraphInput(e.target.value)}
                    placeholder="Paste a paragraph and we'll identify relevant citations..."
                    className="min-h-[150px] resize-none rounded-xl border-border/40 bg-muted/20 text-[13px] leading-relaxed focus:border-gold/50 focus:shadow-[0_0_16px_oklch(0.82_0.14_85/0.1)] placeholder:text-muted-foreground/40 transition-all"
                  />
                  <Button
                    onClick={handleSearch}
                    disabled={!paragraphInput.trim() || isSearching}
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-gold to-gold-muted text-primary-foreground font-semibold text-[13px] hover:shadow-[0_0_20px_oklch(0.82_0.14_85/0.4)] hover:scale-[1.01] disabled:opacity-40 transition-all"
                  >
                    {isSearching ? (
                      <div className="flex items-center gap-3">
                        <Brain className="h-5 w-5 animate-pulse" />
                        <span>Extracting Citations...</span>
                        <div className="flex gap-1.5">
                          {[0, 1, 2].map(i => (
                            <span key={i} className="h-2 w-2 rounded-full bg-primary-foreground/60 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <><Quote className="mr-2 h-4 w-4" />Find Citations</>
                    )}
                  </Button>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* ── Results ── */}
          {citations.length > 0 && (
            <div className="space-y-4 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-3 mb-2">
                <BookOpen className="h-4 w-4 text-gold" />
                <h2 className="text-[13px] font-bold uppercase tracking-[0.1em] text-foreground">
                  Generated Citations
                </h2>
                <div className="flex-1 h-px bg-gradient-to-r from-border/40 to-transparent ml-1" />
              </div>

              {citations.map((citation, index) => {
                const conf = TYPE_CONFIG[citation.type]
                const Icon = conf.icon

                return (
                  <Card
                    key={citation.id}
                    className="glass border-border/35 overflow-hidden hover-lift transition-all duration-300 animate-in fade-in-0 slide-in-from-bottom-2"
                    style={{ animationDelay: `${index * 80}ms` }}
                  >
                    <CardContent className="p-0">
                      {/* Type header */}
                      <div className="flex items-center justify-between border-b border-border/25 bg-muted/15 px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1", conf.bg, conf.border)}>
                            <Icon className={cn("h-3.5 w-3.5", conf.color)} />
                            <span className={cn("text-[10px] font-bold uppercase tracking-[0.12em]", conf.color)}>
                              {conf.label}
                            </span>
                          </div>
                          <div className={cn("h-1.5 w-1.5 rounded-full", conf.dot, "animate-pulse")} />
                        </div>
                        {/* Copy all button */}
                        <CopyButton
                          text={`${citation.aglc4}${citation.austlii ? `\n${citation.austlii}` : ""}`}
                          id={`all-${citation.id}`}
                          copiedId={copiedId}
                          onCopy={copyToClipboard}
                          variant="subtle"
                        />
                      </div>

                      <div className="space-y-4 p-4">
                        {/* AGLC4 Block */}
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-[9px] font-black uppercase tracking-[0.2em] text-gold">AGLC4</span>
                              <span className="rounded bg-gold/10 border border-gold/20 px-1.5 py-0.5 text-[8px] font-mono text-gold-dim">Primary</span>
                            </div>
                            <CopyButton
                              text={citation.aglc4}
                              id={`aglc4-${citation.id}`}
                              copiedId={copiedId}
                              onCopy={copyToClipboard}
                            />
                          </div>
                          <CodeBlock content={citation.aglc4} label="aglc4-format" index={index} />
                        </div>

                        {/* AustLII Block */}
                        {citation.austlii && (
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/70">AustLII</span>
                                <span className="rounded bg-muted/30 border border-border/30 px-1.5 py-0.5 text-[8px] font-mono text-muted-foreground/50">Secondary</span>
                              </div>
                              <CopyButton
                                text={citation.austlii}
                                id={`austlii-${citation.id}`}
                                copiedId={copiedId}
                                onCopy={copyToClipboard}
                                variant="subtle"
                              />
                            </div>
                            <div className="code-block">
                              <div className="px-4 py-3 font-mono text-[13px] leading-relaxed text-foreground/65">
                                {citation.austlii}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Summary */}
                        {citation.summary && (
                          <div className="flex items-start gap-3 rounded-xl border border-border/25 bg-muted/10 px-4 py-3">
                            <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground/50" />
                            <p className="text-[12px] text-muted-foreground leading-relaxed">{citation.summary}</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}

          {/* ── Empty state ── */}
          {citations.length === 0 && !isSearching && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="relative mb-8">
                <div className="absolute inset-0 rounded-3xl bg-gold/12 blur-2xl animate-pulse" />
                <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-gold/20 bg-gradient-to-br from-gold/12 to-gold/5 animate-float">
                  <BookOpen className="h-9 w-9 text-gold drop-shadow-[0_0_10px_oklch(0.82_0.14_85/0.8)]" />
                </div>
              </div>
              <h3 className="mb-2 text-xl font-bold tracking-[0.04em] text-foreground">Find Legal Citations</h3>
              <p className="text-[9px] uppercase tracking-[0.2em] text-gold-dim mb-4">AGLC4 · AustLII · Auto-formatted</p>
              <p className="max-w-sm text-[13px] text-muted-foreground leading-relaxed">
                Enter a topic or paste a paragraph to generate properly formatted AGLC4
                citations for Australian cases, legislation, and academic sources.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
