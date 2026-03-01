"use client"

import * as React from "react"
import { useMemo } from "react"
import { motion } from "framer-motion"
import { Market, Source } from "@prisma/client"
import { formatDistanceToNow } from "date-fns"
import { ExternalLink, BarChart3, Clock } from "lucide-react"
import { CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { StateBadge } from "@/components/state-badge"
import { CountUp } from "@/components/reactbits/text/count-up"
import { SpotlightCard } from "@/components/reactbits/animations/spotlight-card"
import { ShimmerButton } from "@/components/ui/shimmer-button"
import { cn } from "@/lib/utils"

interface MarketCardProps {
  market: Market
  index?: number
}

const sourceColors = {
  [Source.POLYMARKET]: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  [Source.KALSHI]: "text-green-400 bg-green-400/10 border-green-400/20",
  [Source.OPINION]: "text-orange-400 bg-orange-400/10 border-orange-400/20",
}

const sourceNames = {
  [Source.POLYMARKET]: "Polymarket",
  [Source.KALSHI]: "Kalshi",
  [Source.OPINION]: "Opinion",
}

export function MarketCard({ market, index = 0 }: MarketCardProps) {
  const isYes = market.probability > 0.5
  const probabilityPercent = Math.round(market.probability * 100)
  
  const barHeights = useMemo(() => {
    return [0.3, 0.5, 0.7, 0.4, 0.9].map(v => Math.max(20, v * 100))
  }, [])
  
  // Format volume (e.g. $1.2M, $500K)
  const formatVolume = (vol: number) => {
    if (vol >= 1000000) return `$${(vol / 1000000).toFixed(1)}M`
    if (vol >= 1000) return `$${(vol / 1000).toFixed(1)}K`
    return `$${vol.toFixed(0)}`
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="h-full"
    >
      <SpotlightCard 
        className="h-full flex flex-col group shadow-lg shadow-black/40 backdrop-blur-sm"
        spotlightColor={isYes ? "rgba(52, 211, 153, 0.2)" : "rgba(248, 113, 113, 0.2)"}
      >
        <CardHeader className="p-4 pb-2 space-y-2 relative z-10">
          <div className="flex justify-between items-start gap-2">
            <Badge variant="outline" className={cn("text-xs font-medium px-2 py-0.5 rounded-sm border", sourceColors[market.source])}>
              {sourceNames[market.source]}
            </Badge>
            <StateBadge state={market.state} className="text-[10px] px-1.5 h-5" />
          </div>
          <h3 className="font-semibold text-base leading-tight text-zinc-100 line-clamp-2 min-h-[2.5em] group-hover:text-white transition-colors">
            {market.question}
          </h3>
        </CardHeader>

        <CardContent className="p-4 pt-2 flex-1 relative z-10">
          <div className="flex items-end justify-between mb-4">
            <div className="flex flex-col">
              <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider mb-1">Probability</span>
              <div className={cn(
                "text-4xl font-bold tracking-tighter flex items-baseline",
                isYes ? "text-emerald-400" : "text-red-400"
              )}>
                <CountUp 
                  to={probabilityPercent} 
                  duration={1.5}
                  className={cn(isYes ? "text-emerald-400" : "text-red-400")} 
                />
                <span className="text-xl ml-0.5">%</span>
              </div>
            </div>
            
            <div className="flex gap-1 items-end h-8 pb-1">
               {barHeights.map((height, i) => (
                 <div 
                    key={i} 
                    className={cn(
                      "w-1.5 rounded-full opacity-60",
                      isYes ? "bg-emerald-500" : "bg-red-500"
                    )}
                    style={{ 
                      height: `${height}%`,
                      opacity: 0.2 + (i * 0.15) 
                    }} 
                 />
               ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs text-zinc-400">
            <div className="flex items-center gap-1.5 bg-zinc-950/50 p-2 rounded-md border border-zinc-800/50">
              <BarChart3 className="w-3.5 h-3.5 text-zinc-500" />
              <span>Vol: <span className="text-zinc-300 font-mono">{formatVolume(market.volume)}</span></span>
            </div>
            <div className="flex items-center gap-1.5 bg-zinc-950/50 p-2 rounded-md border border-zinc-800/50">
              <Clock className="w-3.5 h-3.5 text-zinc-500" />
              <span className="truncate">
                {market.endDate ? formatDistanceToNow(new Date(market.endDate), { addSuffix: true }) : "No Expiry"}
              </span>
            </div>
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0 mt-auto relative z-10">
          <a href={market.sourceUrl || "#"} target="_blank" rel="noopener noreferrer" className="w-full">
            <ShimmerButton 
              className="w-full h-9 text-xs shadow-none"
              background="rgba(39, 39, 42, 0.4)"
              borderRadius="8px"
              shimmerSize="0.1em"
              shimmerDuration="3s"
            >
              <span className="flex items-center gap-2 text-zinc-300 group-hover/btn:text-white">
                View on {sourceNames[market.source]}
                <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </ShimmerButton>
          </a>
        </CardFooter>
      </SpotlightCard>
    </motion.div>
  )
}
