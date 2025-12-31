import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dices } from "lucide-react";
import { parseDieNotation, rollDice } from "@/lib/dice";

interface DiceRollProps {
  tableName: string;
  die: string;
  onRoll: (rollValue: number) => void;
  currentRoll: number | null;
}

export function DiceRoll({ tableName, die, onRoll, currentRoll }: DiceRollProps) {
  const [isRolling, setIsRolling] = useState(false);

  const handleRoll = () => {
    setIsRolling(true);
    const sides = parseDieNotation(die);

    // Simulate rolling animation
    setTimeout(() => {
      const result = rollDice(sides);
      onRoll(result);
      setIsRolling(false);
    }, 500);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{tableName}</span>
          <Badge variant="secondary">{die}</Badge>
        </CardTitle>
        <CardDescription>
          {currentRoll === null ? "Klicke den Button um zu würfeln" : "Nochmal würfeln oder zum nächsten Schritt"}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        {currentRoll !== null && (
          <div className="text-6xl font-bold text-primary">{currentRoll}</div>
        )}

        {currentRoll === null ? (
          <Button
            size="lg"
            onClick={handleRoll}
            disabled={isRolling}
            className="w-full max-w-xs"
          >
            <Dices className="mr-2 h-5 w-5" />
            {isRolling ? "Würfelt..." : "Würfeln"}
          </Button>
        ) : (
          <Button
            variant="outline"
            onClick={handleRoll}
            disabled={isRolling}
            className="w-full max-w-xs"
          >
            <Dices className="mr-2 h-5 w-5" />
            Nochmal
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
