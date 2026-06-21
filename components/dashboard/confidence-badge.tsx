import { Badge } from "@/components/ui/badge";
import { confidenceLabel } from "@/lib/energy-engine/explainability";

export function ConfidenceBadge({ score }: { score: number }) {
  const label = confidenceLabel(score);
  const variant = label === "High" ? "battery" : label === "Medium" ? "warning" : "outline";
  return (
    <Badge variant={variant}>
      {label} confidence ({Math.round(score)}%)
    </Badge>
  );
}
