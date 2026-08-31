/* ============================================================
   Toaster Component (shadcn/ui + sonner)
   ============================================================
   Purpose:
     Configures the global toast notification system using
     the `sonner` library. Integrates with next-themes for
     dark/light mode support.
   
   Features:
     - Custom icons for success, info, warning, error, and loading
     - Theme-aware (light/dark/system via next-themes)
     - CSS custom properties for styling consistency
   
   Usage:
     Place <Toaster /> once in the root layout.
     Then call toast("message") / toast.success("msg") anywhere.
   ============================================================ */

import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner";
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({
  ...props
}) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme}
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
      /* CSS custom properties mapped to theme variables */
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)"
        }
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props} />
  );
}

export { Toaster }
