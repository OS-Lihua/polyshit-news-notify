"use client"

import * as React from "react"
import { Settings2, Check } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"

export type BackgroundType = "particles" | "aurora" | "waves" | "iridescence"

interface BackgroundSwitcherProps {
  current: BackgroundType
  onChange: (type: BackgroundType) => void
}

const backgrounds: { id: BackgroundType; label: string }[] = [
  { id: "particles", label: "Particles" },
  { id: "aurora", label: "Aurora" },
  { id: "waves", label: "Waves" },
  { id: "iridescence", label: "Iridescence" },
]

export function BackgroundSwitcher({ current, onChange }: BackgroundSwitcherProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="icon" 
          className="h-9 w-9 rounded-lg border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:bg-zinc-800 hover:text-emerald-400 transition-colors"
        >
          <Settings2 className="h-4 w-4" />
          <span className="sr-only">Customize Background</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 bg-zinc-950 border-zinc-800 text-zinc-400">
        <DropdownMenuLabel className="text-zinc-500 text-xs font-medium uppercase tracking-wider">
          Background
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-zinc-800" />
        {backgrounds.map((bg) => (
          <DropdownMenuItem
            key={bg.id}
            onClick={() => onChange(bg.id)}
            className="flex items-center justify-between cursor-pointer focus:bg-zinc-900 focus:text-emerald-400"
          >
            <span>{bg.label}</span>
            {current === bg.id && <Check className="h-4 w-4 text-emerald-500" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
