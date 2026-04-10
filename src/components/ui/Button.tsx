"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Spinner } from "./Spinner";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap text-[14px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:ring-offset-1 disabled:pointer-events-none disabled:opacity-40 active:shadow-pressed",
  {
    variants: {
      variant: {
        default:
          "bg-black text-white rounded-pill hover:bg-black/90",
        secondary:
          "bg-uber-chip text-black rounded-pill hover:bg-uber-hover",
        white:
          "bg-white text-black rounded-pill hover:bg-uber-hover shadow-float",
        ghost:
          "text-uber-body rounded-pill hover:bg-uber-chip",
        destructive:
          "bg-black text-white rounded-pill hover:bg-black/90",
        outline:
          "border border-black bg-white text-black rounded-pill hover:bg-uber-chip",
      },
      size: {
        default: "h-10 px-4 py-[10px]",
        sm: "h-9 px-3.5 text-[13px]",
        lg: "h-11 px-6",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading, disabled, children, ...props }, ref) => (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={isLoading || disabled}
      ref={ref}
      {...props}
    >
      {isLoading ? (
        <div className="flex items-center gap-1.5">
          <Spinner size="sm" />
          {children}
        </div>
      ) : (
        children
      )}
    </button>
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };
