import { HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import type { ExplainedNumber } from "@/lib/energy-engine/types";

export function AssumptionDrawer({ title, result }: { title: string; result: ExplainedNumber }) {
  return (
    <Sheet
      title={`Where did ${title} come from?`}
      trigger={
        <Button variant="ghost" size="sm">
          <HelpCircle className="h-4 w-4" />
          Source
        </Button>
      }
    >
      <div className="space-y-5 text-sm">
        <div>
          <p className="text-muted-foreground">Result</p>
          <p className="text-2xl font-semibold">
            {result.value} {result.unit}
          </p>
        </div>
        <div>
          <p className="font-medium">Formula</p>
          <p className="mt-1 rounded-md bg-muted p-3 font-mono text-xs">{result.formula}</p>
        </div>
        <div>
          <p className="font-medium">Inputs</p>
          <dl className="mt-2 space-y-2">
            {Object.entries(result.inputs).map(([key, value]) => (
              <div key={key} className="flex justify-between gap-4 border-b pb-2">
                <dt className="text-muted-foreground">{key}</dt>
                <dd className="text-right font-medium">{String(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{result.source}</Badge>
          <Badge variant={result.confidenceScore >= 80 ? "battery" : "warning"}>{Math.round(result.confidenceScore)}% confidence</Badge>
        </div>
        {result.warnings.length ? (
          <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-amber-900">
            {result.warnings.map((warning) => (
              <p key={warning}>{warning}</p>
            ))}
          </div>
        ) : null}
      </div>
    </Sheet>
  );
}
