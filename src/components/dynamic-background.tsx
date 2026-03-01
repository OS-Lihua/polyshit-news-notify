"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { Particles } from "@/components/ui/particles"
import { BackgroundType } from "./background-switcher"

// Lazy load heavy WebGL components
const Aurora = dynamic(() => import("@/components/reactbits/backgrounds/aurora").then(m => m.Aurora), { ssr: false })
const Waves = dynamic(() => import("@/components/reactbits/backgrounds/waves").then(m => m.Waves), { ssr: false })
const Iridescence = dynamic(() => import("@/components/reactbits/backgrounds/iridescence").then(m => m.Iridescence), { ssr: false })

interface DynamicBackgroundProps {
  type: BackgroundType
}

export function DynamicBackground({ type }: DynamicBackgroundProps) {
  return (
    <div className="fixed inset-0 -z-10 bg-zinc-950 transition-colors duration-700">
      {type === "particles" && (
        <Particles
          className="absolute inset-0"
          quantity={30}
          ease={80}
          color="#34d399"
          size={0.4}
        />
      )}
      
      {type === "aurora" && (
        <div className="absolute inset-0 opacity-60">
          <Aurora
            colorStops={["#34d399", "#10b981", "#059669"]}
            blend={0.5}
            amplitude={1.0}
            speed={0.5}
          />
        </div>
      )}

      {type === "waves" && (
        <div className="absolute inset-0 opacity-40">
          <Waves
            lineColor="#34d399"
            backgroundColor="transparent"
            waveSpeedX={0.02}
            waveSpeedY={0.01}
            waveAmpX={40}
            waveAmpY={20}
            friction={0.9}
            tension={0.01}
            maxCursorMove={120}
            xGap={12}
            yGap={36}
          />
        </div>
      )}

      {type === "iridescence" && (
        <div className="absolute inset-0 opacity-30">
          <Iridescence
            color={[0.2, 0.8, 0.6]} // emerald-like RGB
            speed={0.7}
            amplitude={0.1}
            mouseReact={true}
          />
        </div>
      )}
    </div>
  )
}
