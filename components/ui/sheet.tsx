"use client";

import * as React from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Sheet({
  trigger,
  title,
  children,
  side = "right"
}: {
  trigger: React.ReactNode;
  title: string;
  children: React.ReactNode;
  side?: "right" | "left";
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <span onClick={() => setOpen(true)}>{trigger}</span>
      {open ? (
        <div className="fixed inset-0 z-50 bg-slate-950/30">
          <aside
            className={cn(
              "fixed top-0 h-full w-full max-w-md overflow-y-auto bg-background p-6 shadow-soft",
              side === "right" ? "right-0" : "left-0"
            )}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{title}</h2>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close sheet">
                <X className="h-4 w-4" />
              </Button>
            </div>
            {children}
          </aside>
        </div>
      ) : null}
    </>
  );
}
