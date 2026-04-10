"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CheckCircle, AlertCircle, AlertTriangle } from "lucide-react";

export interface ToastProps {
  message: string;
  type?: "success" | "error" | "warning";
  onDismiss?: () => void;
}

const iconMap = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
};

const Toast = React.forwardRef<HTMLDivElement, ToastProps>(
  ({ message, type = "success", onDismiss }, ref) => {
    React.useEffect(() => {
      const timer = setTimeout(() => onDismiss?.(), 3000);
      return () => clearTimeout(timer);
    }, [onDismiss]);

    const Icon = iconMap[type];

    return (
      <motion.div
        ref={ref}
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 16, opacity: 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className={cn(
          "fixed bottom-6 right-6 flex items-center gap-2.5 px-4 py-3 rounded-lg text-[14px] font-medium shadow-medium z-50",
          type === "error"
            ? "bg-black text-white"
            : "bg-white text-black border border-border"
        )}
      >
        <Icon className="w-4 h-4 flex-shrink-0" />
        {message}
      </motion.div>
    );
  }
);
Toast.displayName = "Toast";

export { Toast };
