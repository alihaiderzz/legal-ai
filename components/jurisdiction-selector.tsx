"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Globe } from "lucide-react"

export type Jurisdiction =
  | "federal"
  | "state"
  | "nsw"
  | "vic"
  | "qld"
  | "wa"
  | "sa"
  | "tas"
  | "nt"
  | "act"
  | "international"

interface JurisdictionSelectorProps {
  value: Jurisdiction
  onChange: (value: Jurisdiction) => void
}

const jurisdictions = [
  { value: "federal", label: "Federal", sublabel: "Commonwealth Law" },
  { value: "nsw", label: "NSW", sublabel: "New South Wales" },
  { value: "vic", label: "VIC", sublabel: "Victoria" },
  { value: "qld", label: "QLD", sublabel: "Queensland" },
  { value: "wa", label: "WA", sublabel: "Western Australia" },
  { value: "sa", label: "SA", sublabel: "South Australia" },
  { value: "tas", label: "TAS", sublabel: "Tasmania" },
  { value: "nt", label: "NT", sublabel: "Northern Territory" },
  { value: "act", label: "ACT", sublabel: "Australian Capital Territory" },
  { value: "international", label: "INT", sublabel: "International Comparison" },
]

export function JurisdictionSelector({
  value,
  onChange,
}: JurisdictionSelectorProps) {
  const currentJurisdiction = jurisdictions.find((j) => j.value === value)

  return (
    <div className="flex items-center gap-2">
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-10 w-auto min-w-[140px] rounded-xl border-border/50 bg-muted/30 px-3 text-sm transition-all hover:border-gold/30 focus:border-gold/50 focus:ring-gold/20 [&>span]:flex [&>span]:items-center [&>span]:gap-2">
          <Globe className="h-4 w-4 text-gold shrink-0" />
          <SelectValue placeholder="Jurisdiction">
            <span className="font-medium">{currentJurisdiction?.label}</span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="glass border-border/50 rounded-xl">
          {jurisdictions.map((j) => (
            <SelectItem
              key={j.value}
              value={j.value}
              className="rounded-lg focus:bg-gold/10 focus:text-foreground cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-gold w-8">{j.label}</span>
                <span className="text-muted-foreground">{j.sublabel}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
