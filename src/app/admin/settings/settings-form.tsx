"use client"

import { useState, useTransition } from "react"
import { updateSettings } from "@/app/actions/settings"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"

interface SettingsFormProps {
  initialSettings: {
    threshold: number
    twitterEnabled: boolean
    telegramEnabled: boolean
    autoPublish: boolean
  }
}

export function SettingsForm({ initialSettings }: SettingsFormProps) {
  const [isPending, startTransition] = useTransition()
  const [settings, setSettings] = useState(initialSettings)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(async () => {
      try {
        await updateSettings(settings)
        toast.success("Settings saved successfully")
      } catch {
        toast.error("Failed to save settings")
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="threshold" className="text-zinc-300">Probability Threshold (%)</Label>
        <div className="flex items-center gap-4">
          <Input
            id="threshold"
            type="number"
            min={50}
            max={99}
            value={settings.threshold}
            onChange={(e) => setSettings({ ...settings, threshold: parseInt(e.target.value) || 90 })}
            className="w-24 bg-zinc-950 border-zinc-800 text-zinc-100"
          />
          <span className="text-sm text-zinc-500">
            Markets with ≥{settings.threshold}% or ≤{100 - settings.threshold}% probability will be published
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between p-4 rounded-lg border border-zinc-800 bg-zinc-950/50">
          <div>
            <p className="font-medium text-zinc-200">Auto-publish</p>
            <p className="text-sm text-zinc-500">Automatically publish when thresholds are reached</p>
          </div>
          <Switch
            checked={settings.autoPublish}
            onCheckedChange={(checked) => setSettings({ ...settings, autoPublish: checked })}
          />
        </div>

        <div className="flex items-center justify-between p-4 rounded-lg border border-zinc-800 bg-zinc-950/50">
          <div>
            <p className="font-medium text-zinc-200">Twitter Publishing</p>
            <p className="text-sm text-zinc-500">Post to Twitter when markets confirm</p>
          </div>
          <Switch
            checked={settings.twitterEnabled}
            onCheckedChange={(checked) => setSettings({ ...settings, twitterEnabled: checked })}
          />
        </div>

        <div className="flex items-center justify-between p-4 rounded-lg border border-zinc-800 bg-zinc-950/50">
          <div>
            <p className="font-medium text-zinc-200">Telegram Publishing</p>
            <p className="text-sm text-zinc-500">Post to Telegram channel when markets confirm</p>
          </div>
          <Switch
            checked={settings.telegramEnabled}
            onCheckedChange={(checked) => setSettings({ ...settings, telegramEnabled: checked })}
          />
        </div>
      </div>

      <Button
        type="submit"
        disabled={isPending}
        className="bg-emerald-500 hover:bg-emerald-600 text-zinc-900 font-medium"
      >
        {isPending ? "Saving..." : "Save Settings"}
      </Button>
    </form>
  )
}
