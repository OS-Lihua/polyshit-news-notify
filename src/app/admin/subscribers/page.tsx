import { getSubscribers, getSubscriberStats } from "@/app/actions/subscribers"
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
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { SubscriberActions } from "./actions"

export const dynamic = "force-dynamic"

interface Subscriber {
  id: string
  type: string
  title: string | null
  username: string | null
  firstName: string | null
  chatId: string
  isActive: boolean
  createdAt: Date
}

export default async function SubscribersPage() {
  const [subscribersData, stats] = await Promise.all([
    getSubscribers(),
    getSubscriberStats(),
  ])
  
  const subscribers = subscribersData as unknown as Subscriber[]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Telegram Subscribers</h1>
        <p className="text-zinc-400">Manage your Telegram bot subscribers and channels</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Total Subscribers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-100">{stats.total}</div>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Active
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-400">{stats.active}</div>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Inactive
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-500">{stats.inactive}</div>
          </CardContent>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Groups & Channels
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-400">
              {(stats.byType["GROUP"] || 0) + 
               (stats.byType["SUPERGROUP"] || 0) + 
               (stats.byType["CHANNEL"] || 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="rounded-lg border border-zinc-800 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-zinc-800 hover:bg-transparent">
              <TableHead className="text-zinc-400">Type</TableHead>
              <TableHead className="text-zinc-400">Name / Title</TableHead>
              <TableHead className="text-zinc-400">Username</TableHead>
              <TableHead className="text-zinc-400">Chat ID</TableHead>
              <TableHead className="text-zinc-400">Status</TableHead>
              <TableHead className="text-zinc-400">Created</TableHead>
              <TableHead className="text-zinc-400 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {subscribers.length === 0 ? (
              <TableRow className="border-zinc-800">
                <TableCell colSpan={7} className="text-center py-12 text-zinc-500">
                  No subscribers yet
                </TableCell>
              </TableRow>
            ) : (
              subscribers.map((sub) => (
                <TableRow key={sub.id} className="border-zinc-800 hover:bg-zinc-900/50">
                  <TableCell>
                    <TypeBadge type={sub.type} />
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-zinc-200">
                      {sub.title || sub.firstName || "Unknown"}
                    </div>
                  </TableCell>
                  <TableCell>
                    {sub.username ? (
                      <a 
                        href={`https://t.me/${sub.username}`} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-blue-400 hover:underline"
                      >
                        @{sub.username}
                      </a>
                    ) : (
                      <span className="text-zinc-600">-</span>
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-zinc-500">
                    {sub.chatId}
                  </TableCell>
                  <TableCell>
                    <StatusBadge isActive={sub.isActive} />
                  </TableCell>
                  <TableCell className="text-sm text-zinc-400">
                    {formatDistanceToNow(new Date(sub.createdAt), { addSuffix: true })}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end">
                      <SubscriberActions id={sub.id} isActive={sub.isActive} />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

function TypeBadge({ type }: { type: string }) {
  const styles: Record<string, string> = {
    PRIVATE: "bg-zinc-800 text-zinc-400 border-zinc-700",
    GROUP: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    SUPERGROUP: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
    CHANNEL: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  }

  return (
    <Badge variant="outline" className={styles[type] || "bg-zinc-800 text-zinc-400"}>
      {type}
    </Badge>
  )
}

function StatusBadge({ isActive }: { isActive: boolean }) {
  if (isActive) {
    return (
      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
        ACTIVE
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/20">
      INACTIVE
    </Badge>
  )
}
