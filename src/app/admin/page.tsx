import { getMarketStats } from "@/app/actions/markets"
import { getPublicationStats } from "@/app/actions/publish"
import { getConnectionStatus } from "@/app/actions/settings"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const dynamic = "force-dynamic"

export default async function AdminDashboard() {
  const [marketStats, pubStats, connections] = await Promise.all([
    getMarketStats(),
    getPublicationStats(),
    getConnectionStatus(),
  ])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Dashboard</h1>
        <p className="text-zinc-400">Overview of your prediction market aggregation</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Markets"
          value={marketStats.total}
          description="Markets tracked across all platforms"
          icon="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
        <StatCard
          title="YES Confirmed"
          value={marketStats.yesConfirmed}
          description="Markets with 90%+ probability"
          icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          valueColor="text-emerald-400"
        />
        <StatCard
          title="NO Confirmed"
          value={marketStats.noConfirmed}
          description="Markets with 10%- probability"
          icon="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
          valueColor="text-red-400"
        />
        <StatCard
          title="Publications (24h)"
          value={pubStats.last24h}
          description="Successful posts in last 24 hours"
          icon="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          valueColor="text-blue-400"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-zinc-200">Markets by Platform</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <PlatformRow label="Polymarket" value={marketStats.bySource.POLYMARKET || 0} color="bg-blue-500" />
              <PlatformRow label="Kalshi" value={marketStats.bySource.KALSHI || 0} color="bg-green-500" />
              <PlatformRow label="Opinion" value={marketStats.bySource.OPINION || 0} color="bg-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900/50 border-zinc-800">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-zinc-200">Publishing Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${connections.twitter.configured ? "bg-emerald-500" : "bg-zinc-600"}`} />
                  <span className="text-sm text-zinc-300">Twitter</span>
                </div>
                <span className="text-xs text-zinc-500">
                  {connections.twitter.configured ? "Configured" : "Not configured"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${connections.telegram.configured ? "bg-emerald-500" : "bg-zinc-600"}`} />
                  <span className="text-sm text-zinc-300">Telegram</span>
                </div>
                <span className="text-xs text-zinc-500">
                  {connections.telegram.configured ? "Configured" : "Not configured"}
                </span>
              </div>
              <div className="pt-3 border-t border-zinc-800">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-xl font-bold text-emerald-400">{pubStats.success}</p>
                    <p className="text-xs text-zinc-500">Success</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-red-400">{pubStats.failed}</p>
                    <p className="text-xs text-zinc-500">Failed</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold text-zinc-400">{pubStats.pending}</p>
                    <p className="text-xs text-zinc-500">Pending</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  description,
  icon,
  valueColor = "text-zinc-100",
}: {
  title: string
  value: number
  description: string
  icon: string
  valueColor?: string
}) {
  return (
    <Card className="bg-zinc-900/50 border-zinc-800">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-zinc-400">{title}</CardTitle>
        <svg className="w-4 h-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
        </svg>
      </CardHeader>
      <CardContent>
        <div className={`text-3xl font-bold ${valueColor}`}>{value.toLocaleString()}</div>
        <p className="text-xs text-zinc-500 mt-1">{description}</p>
      </CardContent>
    </Card>
  )
}

function PlatformRow({ label, value, color }: { label: string; value: number; color: string }) {
  const maxValue = 100
  const percentage = Math.min((value / maxValue) * 100, 100)

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="text-zinc-300">{label}</span>
        <span className="text-zinc-400 font-mono">{value}</span>
      </div>
      <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  )
}
