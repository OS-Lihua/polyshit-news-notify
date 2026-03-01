"use client"

import { useState, useTransition } from "react"
import { deleteSubscriber, toggleSubscriberStatus } from "@/app/actions/subscribers"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Loader2, Trash2 } from "lucide-react"
import { toast } from "sonner"

interface SubscriberActionsProps {
  id: string
  isActive: boolean
}

export function SubscriberActions({ id, isActive: initialIsActive }: SubscriberActionsProps) {
  const [isPending, startTransition] = useTransition()
  const [isActive, setIsActive] = useState(initialIsActive)

  const handleToggle = () => {
    const newState = !isActive
    setIsActive(newState)
    
    startTransition(async () => {
      try {
        await toggleSubscriberStatus(id)
        toast.success(newState ? "Subscriber activated" : "Subscriber deactivated")
      } catch {
        setIsActive(!newState)
        toast.error("Failed to update status")
      }
    })
  }

  const handleDelete = () => {
    if (!confirm("Are you sure you want to delete this subscriber?")) return

    startTransition(async () => {
      try {
        await deleteSubscriber(id)
        toast.success("Subscriber deleted")
      } catch {
        toast.error("Failed to delete subscriber")
      }
    })
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2">
        <Switch
          checked={isActive}
          onCheckedChange={handleToggle}
          disabled={isPending}
          className="data-[state=checked]:bg-emerald-500"
        />
        <span className="text-xs text-zinc-500 w-12">
          {isActive ? "Active" : "Inactive"}
        </span>
      </div>
      
      <Button
        variant="ghost"
        size="icon-xs"
        onClick={handleDelete}
        disabled={isPending}
        className="text-zinc-500 hover:text-red-400 hover:bg-red-500/10"
      >
        {isPending ? (
          <Loader2 className="h-3 w-3 animate-spin" />
        ) : (
          <Trash2 className="h-3 w-3" />
        )}
      </Button>
    </div>
  )
}
