"use client"

import * as React from "react"
import { AnimatePresence } from "framer-motion"
import { Market } from "@prisma/client"
import { MarketCard } from "@/components/market-card"
import { SearchX } from "lucide-react"

interface MarketFeedProps {
  markets: Market[]
  isLoading?: boolean
}

export function MarketFeed({ markets, isLoading = false }: MarketFeedProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-[250px] w-full rounded-xl bg-zinc-900/50 animate-pulse border border-zinc-800" />
        ))}
      </div>
    )
  }

  if (markets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <div className="bg-zinc-900/50 p-6 rounded-full border border-zinc-800">
          <SearchX className="w-10 h-10 text-zinc-500" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-zinc-200">No markets found</h3>
          <p className="text-zinc-500 max-w-sm mx-auto">
            We couldn&apos;t find any markets matching your criteria. Try adjusting your filters.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <AnimatePresence mode="popLayout">
        {markets.map((market, index) => (
          <MarketCard key={market.id} market={market} index={index} />
        ))}
      </AnimatePresence>
    </div>
  )
}
