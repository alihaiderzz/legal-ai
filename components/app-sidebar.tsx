"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import {
  MessageSquare,
  FileText,
  Quote,
  GraduationCap,
  Scale,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Command,
  Zap,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type View = "chat" | "contracts" | "citations" | "saved"

interface AppSidebarProps {
  currentView: View
  onViewChange: (view: View) => void
  studentMode: boolean
  onStudentModeToggle: () => void
  onCommandBarOpen: () => void
}

const navItems = [
  { id: "chat" as View, label: "Legal Assistant", icon: MessageSquare, shortcut: "1", desc: "AI Chat" },
  { id: "contracts" as View, label: "Contract Analyzer", icon: FileText, shortcut: "2", desc: "Risk Detection" },
  { id: "citations" as View, label: "Citation Generator", icon: Quote, shortcut: "3", desc: "AGLC4 Format" },
  { id: "saved" as View, label: "Saved Documents", icon: Bookmark, shortcut: "4", desc: "Repository" },
]

export function AppSidebar({
  currentView,
  onViewChange,
  studentMode,
  onStudentModeToggle,
  onCommandBarOpen,
}: AppSidebarProps) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          "relative flex h-full flex-col rounded-2xl glass-panel floating-panel transition-all duration-300 ease-out overflow-hidden",
          collapsed ? "w-[68px]" : "w-[264px]"
        )}
      >
        {/* Gold accent line top */}
        <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />

        {/* Subtle right edge glow */}
        <div className="absolute right-0 top-0 h-full w-px bg-gradient-to-b from-gold/0 via-gold/15 to-gold/0" />

        {/* ── Logo ── */}
        <div className="flex h-16 items-center border-b border-border/30 px-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {/* Logo mark */}
            <div className="relative flex-shrink-0">
              <div className="absolute inset-0 rounded-xl bg-gold/25 blur-lg animate-pulse-glow" />
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-gold to-gold-muted glow-gold border border-gold/20">
                <Scale className="h-5 w-5 text-primary-foreground" />
              </div>
            </div>

            {!collapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-bold tracking-[0.08em] text-foreground whitespace-nowrap text-gold-gradient">
                  LexEdge AI
                </span>
                <span className="text-[9px] tracking-[0.2em] text-gold-dim font-medium uppercase whitespace-nowrap">
                  Legal Intelligence
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ── Command Bar Trigger ── */}
        <div className="border-b border-border/30 p-3 shrink-0">
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onCommandBarOpen}
                  className="group flex w-full items-center justify-center rounded-xl border border-border/40 bg-muted/20 p-2.5 text-muted-foreground transition-all hover:border-gold/40 hover:bg-gold/5 hover:text-gold hover:shadow-[0_0_12px_oklch(0.82_0.14_85/0.15)]"
                >
                  <Command className="h-4 w-4 transition-transform group-hover:scale-110 group-hover:rotate-12" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="glass border-border/50">
                <p className="text-xs">Command Bar <kbd className="ml-1 rounded bg-muted px-1 py-0.5 font-mono text-[10px]">Ctrl+K</kbd></p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <button
              onClick={onCommandBarOpen}
              className="group flex w-full items-center gap-2.5 rounded-xl border border-border/40 bg-muted/20 px-3 py-2.5 text-sm text-muted-foreground transition-all hover:border-gold/40 hover:bg-gold/5 hover:text-foreground hover:shadow-[0_0_12px_oklch(0.82_0.14_85/0.1)]"
            >
              <Command className="h-4 w-4 shrink-0 transition-transform group-hover:scale-110 group-hover:rotate-12" />
              <span className="flex-1 text-left text-[13px]">Quick actions...</span>
              <kbd className="rounded-md bg-muted/60 px-2 py-1 font-mono text-[10px] text-muted-foreground border border-border/40">
                /
              </kbd>
            </button>
          )}
        </div>

        {/* ── Navigation ── */}
        <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
          {!collapsed && (
            <p className="mb-2 px-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted-foreground/60">
              Modules
            </p>
          )}

          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentView === item.id

            return collapsed ? (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => onViewChange(item.id)}
                    className={cn(
                      "group relative flex w-full items-center justify-center rounded-xl p-3 transition-all duration-200",
                      isActive
                        ? "bg-gold/12 text-gold shadow-[0_0_20px_oklch(0.82_0.14_85/0.25)]"
                        : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                    )}
                  >
                    {isActive && (
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-gold/10 to-gold/5 animate-pulse-glow" />
                    )}
                    <Icon
                      className={cn(
                        "relative h-5 w-5 transition-all duration-200 group-hover:scale-115",
                        isActive
                          ? "drop-shadow-[0_0_10px_oklch(0.82_0.14_85/0.8)]"
                          : "group-hover:drop-shadow-[0_0_6px_oklch(0.82_0.14_85/0.4)]"
                      )}
                    />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" className="glass border-border/50">
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <kbd className="ml-2 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">{item.shortcut}</kbd>
                </TooltipContent>
              </Tooltip>
            ) : (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={cn(
                  "group relative flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all duration-200",
                  isActive
                    ? "bg-gold/10 text-gold shadow-[0_0_20px_oklch(0.82_0.14_85/0.2),inset_0_0_20px_oklch(0.82_0.14_85/0.05)]"
                    : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                )}
              >
                {isActive && (
                  <>
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-gold/10 via-gold/5 to-transparent" />
                    <div className="absolute left-0 top-1/2 h-7 w-[3px] -translate-y-1/2 rounded-full bg-gradient-to-b from-gold to-gold-muted shadow-[0_0_12px_oklch(0.82_0.14_85/0.8)]" />
                  </>
                )}
                <Icon
                  className={cn(
                    "relative h-[18px] w-[18px] shrink-0 transition-all duration-200 group-hover:scale-110",
                    isActive
                      ? "drop-shadow-[0_0_8px_oklch(0.82_0.14_85/0.9)]"
                      : "group-hover:drop-shadow-[0_0_5px_oklch(0.82_0.14_85/0.4)]"
                  )}
                />
                <div className="relative flex-1 min-w-0 text-left">
                  <p className={cn("text-[13px] font-medium leading-tight tracking-[0.02em]", isActive && "text-gold")}>
                    {item.label}
                  </p>
                  {isActive && (
                    <p className="text-[10px] text-gold-dim tracking-wider uppercase font-medium">{item.desc}</p>
                  )}
                </div>
                <kbd className={cn(
                  "relative rounded-md bg-muted/40 px-1.5 py-0.5 font-mono text-[10px] border border-border/30 transition-all",
                  "opacity-0 group-hover:opacity-100",
                  isActive && "opacity-60 text-gold-dim border-gold/20"
                )}>
                  {item.shortcut}
                </kbd>
              </button>
            )
          })}
        </nav>

        {/* ── Divider ── */}
        <div className="divider-gold mx-3" />

        {/* ── AI Status ── */}
        <div className="p-3 shrink-0">
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center justify-center py-2">
                  <div className="relative">
                    <div className="absolute inset-0 rounded-full bg-success/30 animate-ping" style={{ animationDuration: '2s' }} />
                    <div className="relative h-2.5 w-2.5 rounded-full bg-success shadow-[0_0_8px_oklch(0.72_0.2_145/0.8)]" />
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent side="right" className="glass border-border/50">
                <p className="text-xs">AI System Online</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <div className="flex items-center gap-2.5 rounded-xl bg-success/5 border border-success/15 px-3 py-2.5">
              <div className="relative flex-shrink-0">
                <div className="absolute inset-0 rounded-full bg-success/40 animate-ping" style={{ animationDuration: '2s' }} />
                <Zap className="relative h-3.5 w-3.5 text-success drop-shadow-[0_0_6px_oklch(0.72_0.2_145/0.8)]" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-success tracking-wide">AI System Online</p>
                <p className="text-[9px] text-success/60 tracking-wider uppercase">All models ready</p>
              </div>
            </div>
          )}
        </div>

        {/* ── Student Mode ── */}
        <div className="px-3 pb-3 shrink-0">
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onStudentModeToggle}
                  className={cn(
                    "group relative flex w-full items-center justify-center rounded-xl p-3 transition-all",
                    studentMode
                      ? "bg-gold/12 text-gold shadow-[0_0_16px_oklch(0.82_0.14_85/0.2)]"
                      : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                  )}
                >
                  <GraduationCap className="h-[18px] w-[18px] transition-all group-hover:scale-110" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right" className="glass border-border/50">
                <p className="text-xs">Student Mode {studentMode ? "(Active)" : "(Off)"}</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <button
              onClick={onStudentModeToggle}
              className={cn(
                "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all",
                studentMode
                  ? "bg-gold/10 text-gold"
                  : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
              )}
            >
              {studentMode && (
                <div className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-full bg-gold shadow-[0_0_10px_oklch(0.82_0.14_85/0.8)]" />
              )}
              <GraduationCap className="relative h-[18px] w-[18px] shrink-0 transition-all group-hover:scale-110" />
              <span className="relative text-[13px] font-medium tracking-[0.02em]">Student Mode</span>
              <span className={cn(
                "relative ml-auto rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] transition-all border",
                studentMode
                  ? "bg-gold/20 text-gold border-gold/30 shadow-[0_0_8px_oklch(0.82_0.14_85/0.3)]"
                  : "bg-muted/40 text-muted-foreground border-border/30"
              )}>
                {studentMode ? "ON" : "OFF"}
              </span>
            </button>
          )}
        </div>

        {/* ── Collapse Toggle ── */}
        <div className="px-3 pb-3 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              "w-full text-muted-foreground hover:bg-muted/40 hover:text-foreground rounded-xl",
              collapsed ? "justify-center px-0" : "justify-end gap-2"
            )}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <span className="text-[11px] tracking-wider">Collapse</span>
                <ChevronLeft className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>

        {/* ── Disclaimer ── */}
        {!collapsed && (
          <div className="border-t border-border/20 px-4 py-3 shrink-0">
            <p className="text-[9px] leading-relaxed text-muted-foreground/50 tracking-wide">
              For informational purposes only. Not legal advice. Consult a qualified legal professional.
            </p>
          </div>
        )}
      </aside>
    </TooltipProvider>
  )
}
