"use client"

import { useState, useEffect, useCallback } from "react"
import { cn } from "@/lib/utils"
import {
  MessageSquare,
  FileText,
  Quote,
  Bookmark,
  Globe,
  GraduationCap,
  Search,
  Command,
  ArrowRight,
  Zap,
  Scale,
  Brain,
} from "lucide-react"

type View = "chat" | "contracts" | "citations" | "saved"

interface CommandBarProps {
  isOpen: boolean
  onClose: () => void
  onViewChange: (view: View) => void
  onStudentModeToggle: () => void
  studentMode: boolean
}

interface CommandItem {
  id: string
  label: string
  description?: string
  icon: React.ElementType
  action: () => void
  shortcut?: string
  category: "navigation" | "actions" | "settings"
  badge?: string
}

const CATEGORY_CONFIG = {
  navigation: { label: "Navigate", icon: ArrowRight },
  actions: { label: "Actions", icon: Zap },
  settings: { label: "Settings", icon: Brain },
}

export function CommandBar({
  isOpen,
  onClose,
  onViewChange,
  onStudentModeToggle,
  studentMode,
}: CommandBarProps) {
  const [search, setSearch] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)

  const commands: CommandItem[] = [
    {
      id: "chat",
      label: "Legal Assistant",
      description: "AI-powered legal chat",
      icon: MessageSquare,
      action: () => { onViewChange("chat"); onClose() },
      shortcut: "1",
      category: "navigation",
      badge: "Chat",
    },
    {
      id: "contracts",
      label: "Contract Analyzer",
      description: "Risk detection & clause analysis",
      icon: FileText,
      action: () => { onViewChange("contracts"); onClose() },
      shortcut: "2",
      category: "navigation",
      badge: "Risk",
    },
    {
      id: "citations",
      label: "Citation Generator",
      description: "AGLC4 & AustLII formatting",
      icon: Quote,
      action: () => { onViewChange("citations"); onClose() },
      shortcut: "3",
      category: "navigation",
      badge: "AGLC4",
    },
    {
      id: "saved",
      label: "Saved Documents",
      description: "Your research repository",
      icon: Bookmark,
      action: () => { onViewChange("saved"); onClose() },
      shortcut: "4",
      category: "navigation",
    },
    {
      id: "student-mode",
      label: studentMode ? "Disable Student Mode" : "Enable Student Mode",
      description: "Toggle IRAC academic analysis",
      icon: GraduationCap,
      action: () => { onStudentModeToggle(); onClose() },
      shortcut: "⌘S",
      category: "settings",
    },
    {
      id: "federal",
      label: "Switch to Federal Jurisdiction",
      description: "Commonwealth law focus",
      icon: Globe,
      action: () => onClose(),
      category: "actions",
    },
    {
      id: "state",
      label: "Switch to State Jurisdiction",
      description: "State & Territory law focus",
      icon: Globe,
      action: () => onClose(),
      category: "actions",
    },
  ]

  const filteredCommands = commands.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(search.toLowerCase()) ||
      cmd.description?.toLowerCase().includes(search.toLowerCase())
  )

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault()
          setSelectedIndex((prev) => prev < filteredCommands.length - 1 ? prev + 1 : 0)
          break
        case "ArrowUp":
          e.preventDefault()
          setSelectedIndex((prev) => prev > 0 ? prev - 1 : filteredCommands.length - 1)
          break
        case "Enter":
          e.preventDefault()
          if (filteredCommands[selectedIndex]) filteredCommands[selectedIndex].action()
          break
        case "Escape":
          e.preventDefault()
          onClose()
          break
      }
    },
    [isOpen, filteredCommands, selectedIndex, onClose]
  )

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [handleKeyDown])

  useEffect(() => { setSelectedIndex(0) }, [search])
  useEffect(() => { if (isOpen) { setSearch(""); setSelectedIndex(0) } }, [isOpen])

  if (!isOpen) return null

  const groupedCommands = {
    navigation: filteredCommands.filter((cmd) => cmd.category === "navigation"),
    actions: filteredCommands.filter((cmd) => cmd.category === "actions"),
    settings: filteredCommands.filter((cmd) => cmd.category === "settings"),
  }

  let currentIndex = -1

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-background/70 backdrop-blur-md animate-in fade-in-0 duration-200"
        onClick={onClose}
      />

      {/* Command palette */}
      <div className="fixed left-1/2 top-[18%] z-50 w-full max-w-[560px] -translate-x-1/2 animate-in fade-in-0 zoom-in-95 slide-in-from-top-4 duration-200">
        <div className="overflow-hidden rounded-2xl border border-border/40 glass-panel floating-panel">

          {/* Gold accent line top */}
          <div className="h-px w-full bg-gradient-to-r from-transparent via-gold/50 to-transparent" />

          {/* Search header */}
          <div className="flex items-center gap-3 border-b border-border/30 px-4 py-4">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gold/10 border border-gold/20 flex-shrink-0">
              <div className="absolute inset-0 rounded-xl bg-gold/5 animate-pulse-glow" />
              <Scale className="relative h-4 w-4 text-gold drop-shadow-[0_0_6px_oklch(0.82_0.14_85/0.9)]" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Type a command or search..."
              className="flex-1 bg-transparent text-[14px] font-medium text-foreground placeholder:text-muted-foreground/50 focus:outline-none tracking-[0.02em]"
              autoFocus
            />
            <div className="flex items-center gap-1.5">
              <kbd className="flex items-center gap-1 rounded-lg border border-border/40 bg-muted/40 px-2 py-1.5 font-mono text-[10px] text-muted-foreground">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
              <kbd className="rounded-lg border border-border/40 bg-muted/40 px-2 py-1.5 font-mono text-[10px] text-muted-foreground">
                ESC
              </kbd>
            </div>
          </div>

          {/* Commands */}
          <div className="max-h-[380px] overflow-y-auto p-2">
            {Object.entries(groupedCommands).map(([category, items]) => {
              if (items.length === 0) return null
              const catConf = CATEGORY_CONFIG[category as keyof typeof CATEGORY_CONFIG]

              return (
                <div key={category} className="mb-1 last:mb-0">
                  {/* Category label */}
                  <div className="flex items-center gap-2 px-3 py-2">
                    <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground/50">
                      {catConf.label}
                    </span>
                    <div className="flex-1 h-px bg-border/20" />
                  </div>

                  {items.map((cmd) => {
                    currentIndex++
                    const index = currentIndex
                    const Icon = cmd.icon
                    const isSelected = selectedIndex === index

                    return (
                      <button
                        key={cmd.id}
                        onClick={cmd.action}
                        onMouseEnter={() => setSelectedIndex(index)}
                        className={cn(
                          "group relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-all duration-150",
                          isSelected
                            ? "bg-gold/10 text-foreground shadow-[inset_0_0_20px_oklch(0.82_0.14_85/0.05)]"
                            : "text-muted-foreground hover:bg-muted/30 hover:text-foreground"
                        )}
                      >
                        {/* Active indicator */}
                        {isSelected && (
                          <div className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-gold shadow-[0_0_8px_oklch(0.82_0.14_85/0.8)]" />
                        )}

                        {/* Icon */}
                        <div className={cn(
                          "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border transition-all",
                          isSelected
                            ? "bg-gold/15 border-gold/30 text-gold shadow-[0_0_12px_oklch(0.82_0.14_85/0.2)]"
                            : "bg-muted/30 border-border/30 text-muted-foreground group-hover:border-border/50"
                        )}>
                          <Icon className={cn(
                            "h-4 w-4 transition-all",
                            isSelected && "drop-shadow-[0_0_6px_oklch(0.82_0.14_85/0.8)]"
                          )} />
                        </div>

                        {/* Label + desc */}
                        <div className="flex-1 min-w-0">
                          <p className={cn(
                            "text-[13px] font-semibold leading-tight tracking-[0.02em]",
                            isSelected ? "text-foreground" : "text-foreground/80"
                          )}>
                            {cmd.label}
                          </p>
                          {cmd.description && (
                            <p className="text-[11px] text-muted-foreground/60 mt-0.5 leading-tight">
                              {cmd.description}
                            </p>
                          )}
                        </div>

                        {/* Badge */}
                        {cmd.badge && (
                          <span className={cn(
                            "rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em]",
                            isSelected
                              ? "bg-gold/15 border-gold/30 text-gold"
                              : "bg-muted/30 border-border/30 text-muted-foreground/60"
                          )}>
                            {cmd.badge}
                          </span>
                        )}

                        {/* Shortcut */}
                        {cmd.shortcut && (
                          <kbd className={cn(
                            "rounded-lg border px-2 py-1 font-mono text-[10px] transition-all",
                            isSelected
                              ? "border-gold/30 bg-gold/10 text-gold-dim"
                              : "border-border/30 bg-muted/30 text-muted-foreground/50"
                          )}>
                            {cmd.shortcut}
                          </kbd>
                        )}

                        {/* Arrow */}
                        <ArrowRight className={cn(
                          "h-3.5 w-3.5 flex-shrink-0 transition-all duration-200",
                          isSelected
                            ? "translate-x-0 opacity-100 text-gold"
                            : "-translate-x-2 opacity-0"
                        )} />
                      </button>
                    )
                  })}
                </div>
              )
            })}

            {filteredCommands.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-muted/20 border border-border/30">
                  <Search className="h-5 w-5 text-muted-foreground/40" />
                </div>
                <p className="text-[13px] font-medium text-muted-foreground/60">No commands found</p>
                <p className="text-[11px] text-muted-foreground/40 mt-1">Try a different search term</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-border/25 px-4 py-2.5 bg-muted/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-[10px] text-muted-foreground/50">
                <span className="flex items-center gap-1.5">
                  <kbd className="rounded bg-muted/50 border border-border/30 px-1.5 py-0.5 font-mono text-[9px]">↑↓</kbd>
                  Navigate
                </span>
                <span className="flex items-center gap-1.5">
                  <kbd className="rounded bg-muted/50 border border-border/30 px-1.5 py-0.5 font-mono text-[9px]">↵</kbd>
                  Execute
                </span>
                <span className="flex items-center gap-1.5">
                  <kbd className="rounded bg-muted/50 border border-border/30 px-1.5 py-0.5 font-mono text-[9px]">esc</kbd>
                  Close
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-gold/60">
                <div className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
                <span className="font-semibold tracking-wider uppercase">LexEdge AI</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
