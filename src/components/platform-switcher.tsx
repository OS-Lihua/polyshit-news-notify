"use client"

import * as React from "react"
import { Check, ChevronsUpDown, LineChart, BarChart2, MessageSquare, Globe } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Source } from "@prisma/client"

export type FilterSource = Source | "ALL"

interface PlatformSwitcherProps {
  currentSource?: FilterSource
  onSourceChange: (source: FilterSource) => void
}

const platforms = [
  {
    value: "ALL",
    label: "All Platforms",
    icon: Globe,
    color: "text-blue-500"
  },
  {
    value: "POLYMARKET",
    label: "Polymarket",
    icon: LineChart,
    color: "text-blue-400"
  },
  {
    value: "KALSHI",
    label: "Kalshi",
    icon: BarChart2,
    color: "text-green-400"
  },
  {
    value: "OPINION",
    label: "Opinion",
    icon: MessageSquare,
    color: "text-orange-400"
  }
] as const

export function PlatformSwitcher({ currentSource = "ALL", onSourceChange }: PlatformSwitcherProps) {
  const [open, setOpen] = React.useState(false)

  const selectedPlatform = platforms.find((platform) => platform.value === currentSource) || platforms[0]
  const Icon = selectedPlatform.icon

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-[180px] justify-between bg-zinc-900/50 border-zinc-800 text-zinc-100 hover:bg-zinc-800 hover:text-zinc-50 hover:border-zinc-700 transition-all duration-200"
        >
          <div className="flex items-center gap-2">
            <Icon className={cn("h-4 w-4 shrink-0", selectedPlatform.color)} />
            <span className="truncate">{selectedPlatform.label}</span>
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[180px] p-1 bg-zinc-950 border-zinc-800 shadow-xl shadow-black/50">
        <div className="flex flex-col gap-0.5">
          {platforms.map((platform) => (
            <Button
              key={platform.value}
              variant="ghost"
              className={cn(
                "justify-start h-9 px-2 font-normal hover:bg-zinc-900 hover:text-zinc-50 text-zinc-400 transition-colors",
                currentSource === platform.value && "bg-zinc-900 text-zinc-50 font-medium"
              )}
              onClick={() => {
                onSourceChange(platform.value as FilterSource)
                setOpen(false)
              }}
            >
              <platform.icon className={cn("mr-2 h-4 w-4", platform.color)} />
              <span className="flex-1 text-left">{platform.label}</span>
              {currentSource === platform.value && (
                <Check className="ml-2 h-3 w-3 text-zinc-50" />
              )}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
