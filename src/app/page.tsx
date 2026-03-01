import { Suspense } from "react"
import { MarketFeedWrapper } from "@/components/market-feed-wrapper"
import { syncAndGetMarkets } from "@/lib/polymarket/realtime-sync"

export const dynamic = "force-dynamic"
export const revalidate = 0

export default async function Home() {
  // 每次访问都实时同步并获取最新高概率市场
  const markets = await syncAndGetMarkets()

  return (
    <div className="relative min-h-screen">
      <Suspense fallback={<LoadingSkeleton />}>
        <MarketFeedWrapper initialMarkets={markets} />
      </Suspense>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <>
      <div className="h-16 border-b border-zinc-800 bg-zinc-950/80" />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-10">
          <div className="h-10 w-64 bg-zinc-800 rounded animate-pulse mb-2" />
          <div className="h-6 w-96 bg-zinc-800/50 rounded animate-pulse mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-[250px] w-full rounded-xl bg-zinc-900/50 animate-pulse border border-zinc-800" />
            ))}
          </div>
        </div>
      </main>
    </>
  )
}

