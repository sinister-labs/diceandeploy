import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { TableEntry } from "@/types/tables";

interface ResultCardProps {
  tableName: string;
  die: string;
  rollValue: number;
  entry: TableEntry;
  compact?: boolean;
}

export function ResultCard({
  tableName,
  die,
  rollValue,
  entry,
  compact = false,
}: ResultCardProps) {

  if (compact) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-base">{tableName}</CardTitle>
              <CardDescription className="text-sm">{die}</CardDescription>
            </div>
            <Badge variant="outline" className="text-lg font-bold">
              {rollValue}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            <p className="font-semibold">{entry.label}</p>
            <p className="text-sm text-muted-foreground">{entry.description}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{tableName}</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{die}</Badge>
            <Badge variant="outline" className="text-xl font-bold px-3 py-1">
              {rollValue}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold">{entry.label}</h3>
          <p className="text-muted-foreground">{entry.description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
