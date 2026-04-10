"use client";

import * as React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: LucideIcon;
  title: string;
  description: string;
  children?: React.ReactNode;
}

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ icon: Icon, title, description, children, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex flex-col items-center justify-center rounded-lg bg-white p-12 text-center shadow-subtle",
        className
      )}
      {...props}
    >
      {Icon && (
        <div className="w-12 h-12 rounded-full bg-uber-chip grid place-items-center mb-5">
          <Icon className="h-5 w-5 text-uber-body" />
        </div>
      )}
      <h3 className="text-[20px] font-bold text-black mb-1.5">{title}</h3>
      <p className="text-[14px] text-uber-body max-w-xs leading-relaxed">
        {description}
      </p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  )
);
EmptyState.displayName = "EmptyState";

export { EmptyState };
