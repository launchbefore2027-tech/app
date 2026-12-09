import * as React from "react"
import * as CheckboxPrimitive from "@radix-ui/react-checkbox"
import { cn } from "@/lib/utils"
import { CheckIcon } from "@radix-ui/react-icons"

type CheckboxProps = React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> & {
  size?: "sm" | "md" | "lg"
  variant?: "default" | "outline"
  "aria-label"?: string
}

const sizeClasses = {
  sm: "h-3.5 w-3.5", // slightly increased to allow icon space
  md: "h-4 w-4",
  lg: "h-5 w-5",
}

const iconSizeClasses = {
  sm: "h-2.5 w-2.5",
  md: "h-3 w-3",
  lg: "h-4 w-4",
}

const variantClasses = {
  default: "border-input data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
  outline: "border-ring data-[state=checked]:bg-ring data-[state=checked]:text-background",
}

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(({ className, size = "md", variant = "default", ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    className={cn(
      "peer shrink-0 rounded-sm border shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 flex items-center justify-center",
      sizeClasses[size],
      variantClasses[variant],
      className
    )}
    {...props}
  >
    <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
      <CheckIcon className={iconSizeClasses[size]} />
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
))

Checkbox.displayName = "Checkbox"

export { Checkbox }
