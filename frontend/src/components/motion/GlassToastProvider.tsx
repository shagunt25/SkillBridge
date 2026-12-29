import { useEffect } from "react"
import { toast } from "sonner"
import { Toaster } from "@/components/ui/sonner"
import { onSlowRequest, onSlowRequestSettled } from "@/api/client"

interface ToastInput {
  title: string
  description?: string
  tone?: "success" | "error" | "info" | "warning"
}

export function useToast() {
  return {
    toast: ({ title, description, tone = "info" }: ToastInput) => {
      if (tone === "success") return toast.success(title, { description })
      if (tone === "error") return toast.error(title, { description })
      if (tone === "warning") return toast.warning(title, { description })
      return toast.info(title, { description })
    },
  }
}

export function GlassToastProvider() {
  useEffect(() => {
    const unsubscribeStart = onSlowRequest(() => {
      toast.info("Waking up server / Analyzing with AI...", { id: "slow-request", duration: 3600 })
    })
    const unsubscribeSettled = onSlowRequestSettled(() => toast.dismiss("slow-request"))
    return () => {
      unsubscribeStart()
      unsubscribeSettled()
    }
  }, [])

  return (
    <Toaster
      position="bottom-right"
      closeButton
      duration={3600}
      visibleToasts={4}
      className="glass-toast"
      toastOptions={{ classNames: { toast: "glass-toast" } }}
    />
  )
}
