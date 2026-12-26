"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

// Tinted background, border and text for one toast type, taken from a theme colour.
const tone = (type: string, color: string) => ({
  [`--${type}-bg`]: `color-mix(in oklab, var(${color}) 8%, var(--popover))`,
  [`--${type}-border`]: `color-mix(in oklab, var(${color}) 30%, var(--popover))`,
  [`--${type}-text`]: `var(${color})`,
})

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
          ...tone("success", "--success"),
          ...tone("error", "--destructive"),
          ...tone("warning", "--warning"),
          ...tone("info", "--primary"),
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
