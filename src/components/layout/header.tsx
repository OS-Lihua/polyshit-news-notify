"use client"

import Link from "next/link"
import { FilterSource, PlatformSwitcher } from "@/components/platform-switcher"
import { LogIn, TrendingUp } from "lucide-react"
import { ShimmerButton } from "@/components/ui/shimmer-button"

interface HeaderProps {
  currentSource?: FilterSource
  onSourceChange?: (source: FilterSource) => void
}

export function Header({ currentSource = "ALL", onSourceChange = () => {} }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md supports-[backdrop-filter]:bg-zinc-950/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-emerald-500/10 p-1.5 rounded-lg group-hover:bg-emerald-500/20 transition-colors">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="text-xl font-black tracking-tight bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
              PolyShit
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-3 md:gap-4">
          <PlatformSwitcher currentSource={currentSource} onSourceChange={onSourceChange} />
          
          <div className="hidden sm:block">
            <ShimmerButton 
              className="h-9 px-4 shadow-none" 
              background="rgba(24, 24, 27, 0.5)" 
              shimmerColor="#34d399" 
              borderRadius="8px"
              shimmerDuration="3s"
            >
              <span className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <LogIn className="w-3.5 h-3.5" />
                Sign In
              </span>
            </ShimmerButton>
          </div>
        </div>
      </div>
    </header>
  )
}
