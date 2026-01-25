import { useState, useImperativeHandle, forwardRef } from "react";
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

export interface DiceRollHandle {
  triggerRoll: () => void;
  isRolling: boolean;
}

export const DiceRoll = forwardRef<DiceRollHandle, DiceRollProps>(
  function DiceRoll({ tableName, die, onRoll, currentRoll }, ref) {
    const [isRolling, setIsRolling] = useState(false);

    const handleRoll = () => {
      if (isRolling) return;
      setIsRolling(true);
      const sides = parseDieNotation(die);

      // Simulate rolling animation
      setTimeout(() => {
        const result = rollDice(sides);
        onRoll(result);
        setIsRolling(false);
      }, 500);
    };

    useImperativeHandle(ref, () => ({
      triggerRoll: handleRoll,
      isRolling,
    }));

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
              <kbd className="ml-2 px-1.5 py-0.5 text-xs bg-primary-foreground/20 rounded">Space</kbd>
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
              <kbd className="ml-2 px-1.5 py-0.5 text-xs bg-muted rounded">R</kbd>
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }
);
