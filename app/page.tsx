"use client"

import { useState, useEffect, useCallback } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { LegalChat } from "@/components/legal-chat"
import { ContractAnalyzer } from "@/components/contract-analyzer"
import { CitationGenerator } from "@/components/citation-generator"
import { SavedDocuments } from "@/components/saved-documents"
import { CommandBar } from "@/components/command-bar"
import { CursorGlow } from "@/components/cursor-glow"

type View = "chat" | "contracts" | "citations" | "saved"

export default function Home() {
  const [currentView, setCurrentView] = useState<View>("chat")
  const [studentMode, setStudentMode] = useState(false)
  const [commandBarOpen, setCommandBarOpen] = useState(false)

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault()
      setCommandBarOpen(true)
      return
    }
    if (
      e.key === "/" &&
      !commandBarOpen &&
      document.activeElement?.tagName !== "INPUT" &&
      document.activeElement?.tagName !== "TEXTAREA"
    ) {
      e.preventDefault()
      setCommandBarOpen(true)
      return
    }
    if (
      document.activeElement?.tagName !== "INPUT" &&
      document.activeElement?.tagName !== "TEXTAREA"
    ) {
      switch (e.key) {
        case "1": setCurrentView("chat"); break
        case "2": setCurrentView("contracts"); break
        case "3": setCurrentView("citations"); break
        case "4": setCurrentView("saved"); break
        case "s":
          if (e.metaKey || e.ctrlKey) {
            e.preventDefault()
            setStudentMode(p => !p)
          }
          break
      }
    }
  }, [commandBarOpen])

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [handleKeyDown])

  const renderView = () => {
    switch (currentView) {
      case "chat":      return <LegalChat studentMode={studentMode} />
      case "contracts": return <ContractAnalyzer />
      case "citations": return <CitationGenerator />
      case "saved":     return <SavedDocuments />
      default:          return <LegalChat studentMode={studentMode} />
    }
  }

  return (
    <>
      <CursorGlow />

      {/* Ambient orbs */}
      <div
        className="pointer-events-none fixed top-[-120px] left-[-80px] w-[480px] h-[480px] rounded-full opacity-[0.06] blur-[100px]"
        style={{ background: "oklch(0.51 0.22 12)" }}
        aria-hidden
      />
      <div
        className="pointer-events-none fixed bottom-[-100px] right-[-60px] w-[400px] h-[400px] rounded-full opacity-[0.04] blur-[80px]"
        style={{ background: "oklch(0.42 0.165 290)" }}
        aria-hidden
      />

      <div className="flex h-screen overflow-hidden bg-background">
        <AppSidebar
          currentView={currentView}
          onViewChange={setCurrentView}
          studentMode={studentMode}
          onStudentModeToggle={() => setStudentMode(p => !p)}
          onCommandBarOpen={() => setCommandBarOpen(true)}
        />
        <main className="flex-1 overflow-hidden grid-pattern relative">
          {renderView()}
        </main>
      </div>

      <CommandBar
        isOpen={commandBarOpen}
        onClose={() => setCommandBarOpen(false)}
        onViewChange={setCurrentView}
        onStudentModeToggle={() => setStudentMode(p => !p)}
        studentMode={studentMode}
      />
    </>
  )
}
