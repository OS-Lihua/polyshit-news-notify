import React from "react"
import { Badge } from "@/components/ui/badge"
import { Check, X, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import { MarketState } from "@prisma/client"

interface StateBadgeProps {
  state: MarketState
  className?: string
}

export function StateBadge({ state, className }: StateBadgeProps) {
  switch (state) {
    case "YES_CONFIRMED":
      return (
        <Badge 
          className={cn("bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25 border-emerald-500/50 transition-colors", className)}
          variant="outline"
        >
          <Check className="w-3 h-3 mr-1" />
          YES
        </Badge>
      )
    case "NO_CONFIRMED":
      return (
        <Badge 
          className={cn("bg-red-500/15 text-red-500 hover:bg-red-500/25 border-red-500/50 transition-colors", className)}
          variant="outline"
        >
          <X className="w-3 h-3 mr-1" />
          NO
        </Badge>
      )
    case "PENDING":
    default:
      return (
        <Badge 
          className={cn("bg-zinc-500/15 text-zinc-400 hover:bg-zinc-500/25 border-zinc-500/50 transition-colors", className)}
          variant="outline"
        >
          <Clock className="w-3 h-3 mr-1" />
          PENDING
        </Badge>
      )
  }
}
