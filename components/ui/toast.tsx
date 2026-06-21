"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type ToastMessage = {
  title: string;
  description?: string;
};

export function useToast() {
  const [toast, setToast] = React.useState<ToastMessage | null>(null);
  return {
    toast,
    showToast: setToast,
    clearToast: () => setToast(null)
  };
}

export function Toast({ toast, className }: { toast: ToastMessage | null; className?: string }) {
  if (!toast) return null;
  return (
    <div className={cn("fixed bottom-4 right-4 z-50 rounded-lg border bg-background p-4 shadow-soft", className)}>
      <div className="font-medium">{toast.title}</div>
      {toast.description ? <div className="text-sm text-muted-foreground">{toast.description}</div> : null}
    </div>
  );
}

export function Toaster() {
  return null;
}
