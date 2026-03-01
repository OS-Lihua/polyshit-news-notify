import { getPublicationHistory } from "@/app/actions/publish"
import { formatDistanceToNow } from "date-fns"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export const dynamic = "force-dynamic"

export default async function HistoryPage() {
  const { publications, total } = await getPublicationHistory({ limit: 50 })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Publication History</h1>
        <p className="text-zinc-400">Track all published market notifications</p>
      </div>

      <div className="rounded-lg border border-zinc-800 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-transparent">
              <TableHead className="text-zinc-400">Market</TableHead>
              <TableHead className="text-zinc-400">Channel</TableHead>
              <TableHead className="text-zinc-400">Direction</TableHead>
              <TableHead className="text-zinc-400">Status</TableHead>
              <TableHead className="text-zinc-400">Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {publications.length === 0 ? (
              <TableRow className="border-zinc-800">
                <TableCell colSpan={5} className="text-center py-12 text-zinc-500">
                  No publications yet
                </TableCell>
              </TableRow>
            ) : (
              publications.map((pub) => (
                <TableRow key={pub.id} className="border-zinc-800 hover:bg-zinc-900/50">
                  <TableCell className="max-w-xs">
                    <p className="text-sm text-zinc-200 truncate" title={pub.market.question}>
                      {pub.market.question}
                    </p>
                    <p className="text-xs text-zinc-500">{pub.market.source}</p>
                  </TableCell>
                  <TableCell>
                    <ChannelBadge channel={pub.channel} />
                  </TableCell>
                  <TableCell>
                    <DirectionBadge direction={pub.direction} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={pub.status} error={pub.error} />
                  </TableCell>
                  <TableCell className="text-sm text-zinc-400">
                    {formatDistanceToNow(new Date(pub.createdAt), { addSuffix: true })}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {total > 50 && (
        <p className="text-sm text-zinc-500 text-center">
          Showing 50 of {total} publications
        </p>
      )}
    </div>
  )
}

function ChannelBadge({ channel }: { channel: string }) {
  const colors: Record<string, string> = {
    TWITTER: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    TELEGRAM: "bg-sky-500/10 text-sky-400 border-sky-500/20",
    EMAIL: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  }

  return (
    <Badge variant="outline" className={colors[channel] || "bg-zinc-800 text-zinc-400"}>
      {channel}
    </Badge>
  )
}

function DirectionBadge({ direction }: { direction: string }) {
  if (direction === "YES") {
    return (
      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
        YES
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/20">
      NO
    </Badge>
  )
}

function StatusBadge({ status, error }: { status: string; error: string | null }) {
  const styles: Record<string, string> = {
    SUCCESS: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    FAILED: "bg-red-500/10 text-red-400 border-red-500/20",
    PENDING: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  }

  return (
    <div className="flex items-center gap-2">
      <Badge variant="outline" className={styles[status] || ""}>
        {status}
      </Badge>
      {error && (
        <span className="text-xs text-red-400 truncate max-w-[100px]" title={error}>
          {error}
        </span>
      )}
    </div>
  )
}
