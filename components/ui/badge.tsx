import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", {
  variants: {
    variant: {
      default: "bg-slate-900 text-white",
      secondary: "bg-secondary text-secondary-foreground",
      outline: "border bg-background text-foreground",
      solar: "bg-solar/20 text-yellow-900",
      battery: "bg-battery/15 text-green-800",
      grid: "bg-grid/15 text-blue-800",
      savings: "bg-savings/15 text-purple-800",
      warning: "bg-amber-100 text-amber-900"
    }
  },
  defaultVariants: {
    variant: "default"
  }
});

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
