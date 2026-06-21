import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = ["Address", "Household", "Major Loads", "Inventory", "Forecast"];

export function GuidedSetupWizard({ current = 5 }: { current?: number }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="grid gap-3 md:grid-cols-5">
        {steps.map((step, index) => {
          const done = index + 1 <= current;
          return (
            <div key={step} className={cn("flex items-center gap-2 rounded-md px-3 py-2", done ? "bg-primary/15" : "bg-muted")}>
              {done ? <CheckCircle2 className="h-4 w-4 text-yellow-700" /> : <Circle className="h-4 w-4 text-muted-foreground" />}
              <span className="text-sm font-medium">{step}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
