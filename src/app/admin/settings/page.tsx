import { getSettings, getTelegramBindingStatus } from "@/app/actions/settings"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SettingsForm } from "./settings-form"
import { TelegramBindingCard } from "./telegram-binding-card"

export const dynamic = "force-dynamic"

export default async function SettingsPage() {
  const [settings, telegramStatus] = await Promise.all([
    getSettings(),
    getTelegramBindingStatus(),
  ])

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Settings</h1>
        <p className="text-zinc-400">Configure publishing behavior and thresholds</p>
      </div>

      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-lg text-zinc-200">Publishing Settings</CardTitle>
          <CardDescription className="text-zinc-500">
            Control when and how markets are published to social channels
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsForm initialSettings={settings} />
        </CardContent>
      </Card>

      <TelegramBindingCard 
        linked={telegramStatus.linked}
        subscriber={telegramStatus.subscriber}
        deepLink={telegramStatus.deepLink}
      />
    </div>
  )
}
