"use client"

import { useState, useTransition } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { generateTelegramDeepLink, unlinkTelegram, updateUserPreferences } from "@/app/actions/settings"
import { MessageCircle, Unlink, Loader2, ExternalLink } from "lucide-react"
import type { Source } from "@prisma/client"

interface TelegramBindingCardProps {
  linked: boolean
  subscriber: {
    chatId: string
    username: string | null
    firstName: string | null
    threshold: number
    sources: Source[]
  } | null
  deepLink: string | null
}

export function TelegramBindingCard({ linked, subscriber, deepLink: initialDeepLink }: TelegramBindingCardProps) {
  const [deepLink, setDeepLink] = useState<string | null>(initialDeepLink)
  const [isPending, startTransition] = useTransition()
  
  const [threshold, setThreshold] = useState(subscriber ? Math.round(subscriber.threshold * 100) : 90)
  const [sources, setSources] = useState<Source[]>(subscriber?.sources || ["POLYMARKET", "KALSHI", "OPINION"])

  const handleGenerateLink = () => {
    startTransition(async () => {
      try {
        const link = await generateTelegramDeepLink()
        setDeepLink(link)
      } catch (error) {
        console.error(error)
      }
    })
  }

  const handleUnlink = () => {
    startTransition(async () => {
      try {
        await unlinkTelegram()
        window.location.reload()
      } catch (error) {
        console.error(error)
      }
    })
  }

  const handleSavePreferences = () => {
    startTransition(async () => {
      try {
        await updateUserPreferences({ threshold, sources })
      } catch (error) {
        console.error(error)
      }
    })
  }

  const toggleSource = (source: Source) => {
    setSources(prev => 
      prev.includes(source) 
        ? prev.filter(s => s !== source)
        : [...prev, source]
    )
  }

  if (linked && subscriber) {
    return (
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-lg text-zinc-200 flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-emerald-400" />
            Telegram Connected
          </CardTitle>
          <CardDescription className="text-zinc-500">
            Linked to @{subscriber.username || subscriber.firstName || subscriber.chatId}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-zinc-300 block mb-2">
                Probability Threshold
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="50"
                  max="99"
                  value={threshold}
                  onChange={(e) => setThreshold(parseInt(e.target.value))}
                  className="flex-1 h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <span className="text-sm font-mono text-zinc-300 w-12 text-right">{threshold}%</span>
              </div>
              <p className="text-xs text-zinc-500 mt-1">
                Only receive alerts for markets with ≥{threshold}% certainty
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-zinc-300 block mb-2">
                Market Sources
              </label>
              <div className="flex flex-wrap gap-2">
                {(["POLYMARKET", "KALSHI", "OPINION"] as Source[]).map((source) => (
                  <button
                    key={source}
                    onClick={() => toggleSource(source)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      sources.includes(source)
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : "bg-zinc-800 text-zinc-400 border border-zinc-700 hover:border-zinc-600"
                    }`}
                  >
                    {source.charAt(0) + source.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button
              onClick={handleSavePreferences}
              disabled={isPending}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Save Preferences
            </Button>
            <Button
              variant="outline"
              onClick={handleUnlink}
              disabled={isPending}
              className="border-red-500/30 text-red-400 hover:bg-red-500/10"
            >
              <Unlink className="w-4 h-4 mr-2" />
              Unlink
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-zinc-900/50 border-zinc-800">
      <CardHeader>
        <CardTitle className="text-lg text-zinc-200 flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-zinc-400" />
          Telegram
        </CardTitle>
        <CardDescription className="text-zinc-500">
          Link your Telegram account to sync settings and receive personalized alerts
        </CardDescription>
      </CardHeader>
      <CardContent>
        {deepLink ? (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-zinc-800/50 border border-zinc-700">
              <p className="text-sm text-zinc-400 mb-3">
                Click the button below to open Telegram and link your account:
              </p>
              <a
                href={deepLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full h-11 px-4 rounded-lg bg-[#2AABEE] hover:bg-[#229ED9] text-white font-medium transition-colors"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                </svg>
                Open Telegram
                <ExternalLink className="w-4 h-4" />
              </a>
              <p className="text-xs text-zinc-500 mt-3 text-center">
                Link expires in 10 minutes
              </p>
            </div>
            <Button
              variant="outline"
              onClick={handleGenerateLink}
              disabled={isPending}
              className="w-full border-zinc-700 text-zinc-300 hover:bg-zinc-800"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Generate New Link
            </Button>
          </div>
        ) : (
          <Button
            onClick={handleGenerateLink}
            disabled={isPending}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <MessageCircle className="w-4 h-4 mr-2" />
            )}
            Connect Telegram
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
