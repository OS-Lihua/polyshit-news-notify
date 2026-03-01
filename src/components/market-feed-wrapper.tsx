"use client"

import * as React from "react"
import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import { LayoutDashboard, LogOut } from "lucide-react"
import { Market } from "@prisma/client"
import { MarketFeed } from "@/components/market-feed"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { BackgroundSwitcher, BackgroundType } from "./background-switcher"
import { DynamicBackground } from "./dynamic-background"
import { BlobCursor } from "@/components/reactbits/animations/blob-cursor"
import { BlurText } from "@/components/reactbits/text/blur-text"
import { ShinyText } from "@/components/reactbits/text/shiny-text"

export type FilterSource = "ALL" | "POLYMARKET" | "KALSHI" | "OPINION"

interface MarketFeedWrapperProps {
  initialMarkets: Market[]
}

export function MarketFeedWrapper({ initialMarkets }: MarketFeedWrapperProps) {
  const [source, setSource] = React.useState<FilterSource>("ALL")
  const [background, setBackground] = React.useState<BackgroundType>("particles")
  const [isDesktop, setIsDesktop] = React.useState(false)
  const { data: session } = useSession()
  
  React.useEffect(() => {
    // Check for saved preference
    const saved = localStorage.getItem("background-preference") as BackgroundType
    if (saved && ["particles", "aurora", "waves", "iridescence"].includes(saved)) {
      setBackground(saved)
    }

    // Check if desktop for BlobCursor
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 1024)
    checkDesktop()
    window.addEventListener("resize", checkDesktop)
    return () => window.removeEventListener("resize", checkDesktop)
  }, [])

  const handleBackgroundChange = (type: BackgroundType) => {
    setBackground(type)
    localStorage.setItem("background-preference", type)
  }
  
  const filteredMarkets = React.useMemo(() => {
    if (source === "ALL") return initialMarkets
    return initialMarkets.filter(m => m.source === source)
  }, [initialMarkets, source])

  const getInitials = (name?: string | null) => {
    if (!name) return "U"
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <>
      <DynamicBackground type={background} />
      {isDesktop && <BlobCursor fillColor="#34d399" />}
      
      <header className="sticky top-0 z-50 w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md supports-[backdrop-filter]:bg-zinc-950/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="bg-emerald-500/10 p-1.5 rounded-lg group-hover:bg-emerald-500/20 transition-colors">
                <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
                PolyShit
              </span>
            </Link>
          </div>
          <div className="flex items-center gap-3 md:gap-4">
            <BackgroundSwitcher current={background} onChange={handleBackgroundChange} />
            <PlatformFilter currentSource={source} onSourceChange={setSource} />
            {session ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="hidden sm:flex focus:outline-none select-none">
                  <Avatar className="h-9 w-9 border border-zinc-800 transition-all hover:border-emerald-500/50 hover:ring-2 hover:ring-emerald-500/20">
                    <AvatarImage src={session.user?.image || ""} alt={session.user?.name || "User"} />
                    <AvatarFallback className="bg-zinc-900 text-zinc-400 text-xs font-bold">
                      {getInitials(session.user?.name)}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-zinc-950 border-zinc-800 text-zinc-400">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none text-zinc-100">{session.user?.name}</p>
                      <p className="text-xs leading-none text-muted-foreground truncate">{session.user?.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-zinc-800" />
                  <DropdownMenuItem asChild className="focus:bg-zinc-900 focus:text-emerald-400 cursor-pointer">
                    <Link href="/admin" className="flex items-center w-full">
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      <span>Admin Dashboard</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-zinc-800" />
                  <DropdownMenuItem
                    className="text-red-400 focus:bg-red-500/10 focus:text-red-400 cursor-pointer"
                    onClick={() => signOut()}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sign out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/auth/signin" className="hidden sm:flex items-center gap-2 h-9 px-4 rounded-lg border border-zinc-800 text-xs font-semibold text-emerald-400 hover:bg-zinc-900 transition-colors">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8 relative z-10">
        <section className="mb-10">
          <div className="flex flex-col gap-2 mb-6">
            <div className="overflow-hidden">
              <BlurText 
                text="High-Conviction Markets" 
                className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent"
                delay={100}
                animateBy="words" 
                direction="top"
              />
            </div>
            <div className="text-zinc-400 text-lg max-w-2xl">
              Real-time aggregation of <ShinyText text="Prediction Market News" className="text-emerald-400/80 font-medium" speed={3} /> with 90%+ certainty. When markets speak, we broadcast.
            </div>
          </div>
          <MarketFeed markets={filteredMarkets} />
        </section>
      </main>
    </>
  )
}

function PlatformFilter({ currentSource, onSourceChange }: { currentSource: FilterSource; onSourceChange: (s: FilterSource) => void }) {
  const [open, setOpen] = React.useState(false)
  
  const platforms = [
    { value: "ALL", label: "All Platforms", color: "text-blue-500" },
    { value: "POLYMARKET", label: "Polymarket", color: "text-blue-400" },
    { value: "KALSHI", label: "Kalshi", color: "text-green-400" },
    { value: "OPINION", label: "Opinion", color: "text-orange-400" },
  ] as const

  const selected = platforms.find(p => p.value === currentSource) || platforms[0]

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 h-9 px-3 rounded-lg border border-zinc-800 bg-zinc-900/50 text-sm text-zinc-100 hover:bg-zinc-800 transition-colors"
      >
        <span className={selected.color}>{selected.label}</span>
        <svg className="w-4 h-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
        </svg>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 w-44 rounded-lg border border-zinc-800 bg-zinc-950 shadow-xl p-1 z-50">
            {platforms.map(p => (
              <button
                key={p.value}
                onClick={() => { onSourceChange(p.value as FilterSource); setOpen(false) }}
                className={`flex items-center gap-2 w-full h-9 px-3 rounded-md text-sm text-left hover:bg-zinc-900 transition-colors ${currentSource === p.value ? "bg-zinc-900 text-zinc-50" : "text-zinc-400"}`}
              >
                <span className={p.color}>{p.label}</span>
                {currentSource === p.value && (
                  <svg className="w-3 h-3 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
