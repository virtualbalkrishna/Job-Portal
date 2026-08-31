/* ============================================================
   Label Component (shadcn/ui)
   ============================================================
   Purpose:
     Accessible form label built on Radix UI's Label primitive.
     Handles disabled state via CSS (group-data-[disabled=true])
     and peer-disabled styling when used alongside inputs.
   
   Props:
     - className : additional Tailwind classes
     - All native <label> props are forwarded
   ============================================================ */

import * as React from "react"
import { Label as LabelPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function Label({
  className,
  ...props
}) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props} />
  );
}

export { Label }
