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
  Circle,
} from "lucide-react"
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
  { id: "chat" as View,      label: "Legal Assistant",    icon: MessageSquare, shortcut: "1", sub: "AI Chat" },
  { id: "contracts" as View, label: "Contract Analyzer",  icon: FileText,      shortcut: "2", sub: "Risk Detection" },
  { id: "citations" as View, label: "Citation Generator", icon: Quote,         shortcut: "3", sub: "AGLC4 Format" },
  { id: "saved" as View,     label: "Saved Documents",    icon: Bookmark,      shortcut: "4", sub: "Repository" },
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
          "relative flex h-full flex-col border-r border-border/60 transition-all duration-300 ease-out",
          "bg-[oklch(0.095_0.027_245)]",
          collapsed ? "w-[64px]" : "w-[256px]"
        )}
        style={{ flexShrink: 0 }}
      >
        {/* Top crimson accent line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[oklch(0.51_0.22_12/0.7)] to-transparent" />

        {/* ── Logo ── */}
        <div className={cn(
          "flex h-[62px] items-center border-b border-border/50",
          collapsed ? "justify-center px-0" : "px-5 gap-3"
        )}>
          <div className="relative flex-shrink-0">
            <div className="absolute inset-0 rounded-lg bg-[oklch(0.51_0.22_12/0.25)] blur-md" />
            <div
              className="relative flex h-9 w-9 items-center justify-center rounded-lg"
              style={{ background: "linear-gradient(135deg, oklch(0.51 0.22 12), oklch(0.36 0.20 12))" }}
            >
              <Scale className="h-[18px] w-[18px] text-white" />
            </div>
          </div>
          {!collapsed && (
            <div>
              <p className="text-[14px] font-bold tracking-[-0.02em] text-foreground">LexEdge AI</p>
              <p className="label-caps text-[oklch(0.51_0.22_12)] opacity-80" style={{ fontSize: "0.6rem" }}>
                Legal Intelligence
              </p>
            </div>
          )}
        </div>

        {/* ── Command bar shortcut ── */}
        <div className={cn("border-b border-border/40 p-3", collapsed && "px-2")}>
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onCommandBarOpen}
                  className="flex w-full items-center justify-center rounded-lg p-2.5 text-muted-foreground hover:bg-bg-overlay hover:text-foreground transition-all"
                >
                  <Command className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">Quick actions (⌘K)</TooltipContent>
            </Tooltip>
          ) : (
            <button
              onClick={onCommandBarOpen}
              className="flex w-full items-center gap-2.5 rounded-lg border border-border/50 bg-bg-elevated/40 px-3 py-2 text-[13px] text-muted-fg hover:border-border-hover hover:bg-bg-elevated hover:text-foreground transition-all"
            >
              <Command className="h-3.5 w-3.5 shrink-0" />
              <span className="flex-1 text-left">Quick actions...</span>
              <kbd className="rounded-md bg-bg-overlay border border-border/50 px-1.5 py-0.5 font-mono text-[10px] text-dim-fg">
                /
              </kbd>
            </button>
          )}
        </div>

        {/* ── Nav ── */}
        <nav className={cn("flex-1 py-3 space-y-0.5 overflow-y-auto", collapsed ? "px-2" : "px-3")}>
          {!collapsed && (
            <p className="label-caps px-2 mb-2 text-dim-fg" style={{ fontSize: "0.6rem" }}>Modules</p>
          )}

          {navItems.map((item) => {
            const Icon = item.icon
            const active = currentView === item.id

            return collapsed ? (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => onViewChange(item.id)}
                    className={cn(
                      "group relative flex w-full items-center justify-center rounded-lg p-3 transition-all",
                      active
                        ? "bg-[oklch(0.51_0.22_12/0.15)] text-[oklch(0.64_0.185_12)]"
                        : "text-muted-fg hover:bg-bg-elevated hover:text-foreground"
                    )}
                  >
                    {active && (
                      <div className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[oklch(0.51_0.22_12)]" />
                    )}
                    <Icon className={cn(
                      "h-[18px] w-[18px] transition-all group-hover:scale-110",
                      active && "text-[oklch(0.64_0.185_12)]"
                    )} />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" className="glass border-border/50">
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-fg">{item.sub}</p>
                  </div>
                </TooltipContent>
              </Tooltip>
            ) : (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={cn(
                  "group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition-all",
                  active
                    ? "bg-[oklch(0.51_0.22_12/0.12)] text-[oklch(0.64_0.185_12)]"
                    : "text-muted-fg hover:bg-bg-elevated hover:text-foreground"
                )}
              >
                {/* Active left bar */}
                {active && (
                  <div className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-[oklch(0.51_0.22_12)]" />
                )}
                <Icon className={cn(
                  "h-[17px] w-[17px] shrink-0 transition-all group-hover:scale-110",
                  active ? "text-[oklch(0.64_0.185_12)]" : ""
                )} />
                <div className="flex-1 text-left">
                  <p className={cn("font-medium leading-tight", active && "text-[oklch(0.64_0.185_12)]")}>
                    {item.label}
                  </p>
                </div>
                <kbd className={cn(
                  "rounded bg-bg-overlay border border-border/40 px-1.5 py-0.5 font-mono text-[10px] transition-all",
                  active ? "opacity-50 text-[oklch(0.51_0.22_12)]" : "opacity-0 group-hover:opacity-40 text-dim-fg"
                )}>
                  {item.shortcut}
                </kbd>
              </button>
            )
          })}
        </nav>

        {/* ── Divider ── */}
        <div className="divider mx-3" />

        {/* ── AI Status ── */}
        <div className={cn("py-3", collapsed ? "px-2" : "px-3")}>
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex justify-center py-1.5">
                  <div className="relative">
                    <div className="absolute inset-0 rounded-full bg-[oklch(0.62_0.19_150)] opacity-30" style={{ animation: "ping-subtle 2s ease-in-out infinite" }} />
                    <div className="relative h-2.5 w-2.5 rounded-full bg-[oklch(0.62_0.19_150)]" />
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent side="right">AI System Online</TooltipContent>
            </Tooltip>
          ) : (
            <div className="flex items-center gap-2.5 rounded-lg border border-[oklch(0.62_0.19_150/0.2)] bg-[oklch(0.62_0.19_150/0.06)] px-3 py-2">
              <div className="relative flex-shrink-0">
                <div className="absolute inset-0 rounded-full bg-[oklch(0.62_0.19_150)] opacity-30" style={{ animation: "ping-subtle 2s ease-in-out infinite" }} />
                <Zap className="relative h-3.5 w-3.5 text-[oklch(0.62_0.19_150)]" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[oklch(0.62_0.19_150)]">AI System Online</p>
                <p className="text-[9px] text-[oklch(0.62_0.19_150/0.6)] label-caps" style={{ fontSize: "0.55rem" }}>
                  All models ready
                </p>
              </div>
            </div>
          )}
        </div>

        {/* ── Student Mode ── */}
        <div className={cn("pb-3", collapsed ? "px-2" : "px-3")}>
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={onStudentModeToggle}
                  className={cn(
                    "group relative flex w-full items-center justify-center rounded-lg p-3 transition-all",
                    studentMode
                      ? "bg-[oklch(0.51_0.22_12/0.12)] text-[oklch(0.64_0.185_12)]"
                      : "text-muted-fg hover:bg-bg-elevated hover:text-foreground"
                  )}
                >
                  {studentMode && (
                    <div className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[oklch(0.51_0.22_12)]" />
                  )}
                  <GraduationCap className="h-[18px] w-[18px] transition-all group-hover:scale-110" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">
                Student Mode {studentMode ? "(ON)" : "(OFF)"}
              </TooltipContent>
            </Tooltip>
          ) : (
            <button
              onClick={onStudentModeToggle}
              className={cn(
                "group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition-all",
                studentMode
                  ? "bg-[oklch(0.51_0.22_12/0.12)] text-[oklch(0.64_0.185_12)]"
                  : "text-muted-fg hover:bg-bg-elevated hover:text-foreground"
              )}
            >
              {studentMode && (
                <div className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-[oklch(0.51_0.22_12)]" />
              )}
              <GraduationCap className="h-[17px] w-[17px] shrink-0 transition-all group-hover:scale-110" />
              <span className="flex-1 text-left font-medium">Student Mode</span>
              <span className={cn(
                "rounded-full px-2 py-0.5 text-[9px] font-bold label-caps border transition-all",
                studentMode
                  ? "bg-[oklch(0.51_0.22_12/0.15)] text-[oklch(0.64_0.185_12)] border-[oklch(0.51_0.22_12/0.30)]"
                  : "bg-bg-overlay text-dim-fg border-border/40"
              )} style={{ fontSize: "0.6rem" }}>
                {studentMode ? "ON" : "OFF"}
              </span>
            </button>
          )}
        </div>

        {/* ── Collapse toggle ── */}
        <div className={cn("border-t border-border/40 py-3", collapsed ? "px-2" : "px-3")}>
          <button
            onClick={() => setCollapsed(c => !c)}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[12px] text-muted-fg hover:bg-bg-elevated hover:text-foreground transition-all",
              collapsed && "justify-center px-0"
            )}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>
        </div>

        {/* ── Disclaimer ── */}
        {!collapsed && (
          <div className="px-5 pb-4">
            <p className="text-[10px] leading-relaxed text-dim-fg/60 tracking-wide">
              For informational purposes only. Not legal advice.
            </p>
          </div>
        )}
      </aside>
    </TooltipProvider>
  )
}
