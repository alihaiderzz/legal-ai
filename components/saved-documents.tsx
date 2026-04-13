"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Bookmark,
  FileText,
  MessageSquare,
  Quote,
  Trash2,
  Clock,
  Search,
  FolderOpen,
  Star,
  MoreHorizontal,
  ExternalLink,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface SavedDocument {
  id: string
  title: string
  type: "chat" | "contract" | "citation"
  preview: string
  savedAt: Date
  starred?: boolean
}

const sampleDocuments: SavedDocument[] = [
  {
    id: "1",
    title: "Employment Termination Query",
    type: "chat",
    preview:
      "Discussion about probationary period termination rights under the Fair Work Act 2009...",
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
    starred: true,
  },
  {
    id: "2",
    title: "SaaS Terms of Service",
    type: "contract",
    preview: "Analysis of software license agreement with risk score of 68/100...",
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
  },
  {
    id: "3",
    title: "Consumer Law Citations",
    type: "citation",
    preview: "AGLC4 citations for Australian Consumer Law research...",
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
    starred: true,
  },
  {
    id: "4",
    title: "Property Settlement Research",
    type: "chat",
    preview:
      "Family law property settlement principles under the Family Law Act 1975...",
    savedAt: new Date(Date.now() - 1000 * 60 * 60 * 72),
  },
]

export function SavedDocuments() {
  const [documents, setDocuments] = useState(sampleDocuments)
  const [searchQuery, setSearchQuery] = useState("")
  const [filter, setFilter] = useState<"all" | "starred">("all")

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch =
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.preview.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filter === "all" || (filter === "starred" && doc.starred)
    return matchesSearch && matchesFilter
  })

  const getTypeIcon = (type: SavedDocument["type"]) => {
    switch (type) {
      case "chat":
        return <MessageSquare className="h-4 w-4" />
      case "contract":
        return <FileText className="h-4 w-4" />
      case "citation":
        return <Quote className="h-4 w-4" />
    }
  }

  const getTypeColor = (type: SavedDocument["type"]) => {
    switch (type) {
      case "chat":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30"
      case "contract":
        return "bg-gold/10 text-gold border-gold/30"
      case "citation":
        return "bg-success/10 text-success border-success/30"
    }
  }

  const getTypeLabel = (type: SavedDocument["type"]) => {
    switch (type) {
      case "chat":
        return "Chat"
      case "contract":
        return "Contract"
      case "citation":
        return "Citation"
    }
  }

  const formatDate = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const days = Math.floor(hours / 24)

    if (hours < 1) return "Just now"
    if (hours < 24) return `${hours}h ago`
    if (days === 1) return "Yesterday"
    return `${days} days ago`
  }

  const handleDelete = (id: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== id))
  }

  const handleToggleStar = (id: string) => {
    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === id ? { ...doc, starred: !doc.starred } : doc
      )
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border/50 glass-subtle px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 rounded-xl bg-gold/30 blur-md animate-pulse" />
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-gold to-gold-muted glow-gold">
              <Bookmark className="h-5 w-5 text-primary-foreground" />
            </div>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground tracking-wide">Saved Documents</h1>
            <p className="text-[10px] uppercase tracking-wider text-gold-muted">
              {documents.length} Total Items
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 rounded-xl bg-muted/30 p-1 border border-border/50">
          <button
            onClick={() => setFilter("all")}
            className={cn(
              "rounded-lg px-4 py-1.5 text-sm font-medium transition-all",
              filter === "all"
                ? "bg-gold/20 text-gold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            All
          </button>
          <button
            onClick={() => setFilter("starred")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-medium transition-all",
              filter === "starred"
                ? "bg-gold/20 text-gold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Star className="h-3.5 w-3.5" />
            Starred
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 grid-pattern">
        <div className="mx-auto max-w-3xl space-y-6">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search saved documents..."
              className="h-12 rounded-xl border-border/50 glass pl-12 focus:border-gold/50 focus:ring-gold/20"
            />
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Chats", value: documents.filter(d => d.type === "chat").length, icon: MessageSquare, color: "text-blue-400" },
              { label: "Contracts", value: documents.filter(d => d.type === "contract").length, icon: FileText, color: "text-gold" },
              { label: "Citations", value: documents.filter(d => d.type === "citation").length, icon: Quote, color: "text-success" },
            ].map((stat, i) => (
              <Card key={i} className="glass border-border/50">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg bg-muted/30", stat.color)}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className={cn("text-2xl font-bold tabular-nums", stat.color)}>{stat.value}</p>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Documents List */}
          {filteredDocuments.length > 0 ? (
            <div className="space-y-3">
              {filteredDocuments.map((doc, index) => (
                <Card
                  key={doc.id}
                  className="group glass border-border/50 overflow-hidden hover-lift animate-in fade-in-0 slide-in-from-bottom-2 cursor-pointer"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="mb-2 flex items-center gap-2 flex-wrap">
                          <span className={cn(
                            "flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium",
                            getTypeColor(doc.type)
                          )}>
                            {getTypeIcon(doc.type)}
                            {getTypeLabel(doc.type)}
                          </span>
                          <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {formatDate(doc.savedAt)}
                          </span>
                          {doc.starred && (
                            <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                          )}
                        </div>
                        <h3 className="mb-1 font-semibold text-foreground truncate">{doc.title}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                          {doc.preview}
                        </p>
                      </div>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 shrink-0 text-muted-foreground opacity-0 transition-all hover:text-foreground group-hover:opacity-100"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="glass border-border/50">
                          <DropdownMenuItem className="gap-2">
                            <ExternalLink className="h-4 w-4" />
                            Open
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="gap-2"
                            onClick={() => handleToggleStar(doc.id)}
                          >
                            <Star className={cn("h-4 w-4", doc.starred && "fill-current")} />
                            {doc.starred ? "Unstar" : "Star"}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="gap-2 text-destructive focus:text-destructive"
                            onClick={() => handleDelete(doc.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="relative mb-6">
                <div className="absolute inset-0 rounded-3xl bg-muted/30 blur-2xl" />
                <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-muted/20 border border-border/30">
                  <FolderOpen className="h-10 w-10 text-muted-foreground" />
                </div>
              </div>
              <h3 className="mb-2 text-xl font-bold text-foreground">
                {searchQuery ? "No results found" : "No saved documents"}
              </h3>
              <p className="max-w-sm text-sm text-muted-foreground leading-relaxed">
                {searchQuery
                  ? "Try a different search term"
                  : "Your saved chats, contract analyses, and citations will appear here"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
