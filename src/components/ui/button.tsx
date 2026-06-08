import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all focus-ring disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground shadow-[0_8px_24px_-8px_hsl(var(--primary)/0.6)] hover:brightness-110",
        accent:
          "bg-accent text-accent-foreground shadow-[0_8px_24px_-8px_hsl(var(--accent)/0.6)] hover:brightness-110",
        secondary: "glass text-foreground hover:bg-white/[0.07]",
        outline: "border border-white/15 bg-transparent hover:bg-white/[0.05]",
        ghost: "hover:bg-white/[0.06] text-muted-foreground hover:text-foreground",
        gradient:
          "bg-gradient-to-b from-[#6FE9FF] to-[#3FC9EC] text-[#06141d] font-semibold shadow-[0_6px_22px_-8px_rgba(82,229,255,0.55)] hover:from-[#8BEFFF] hover:to-[#52E5FF]",
      },
      size: {
        sm: "h-9 px-3.5",
        md: "h-11 px-5",
        lg: "h-13 px-7 text-base rounded-2xl",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  ),
);
Button.displayName = "Button";

export { buttonVariants };
