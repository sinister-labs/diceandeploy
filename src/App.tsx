import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { WizardStep } from "@/components/WizardStep";
import { DiceRoll } from "@/components/DiceRoll";
import { ResultCard } from "@/components/ResultCard";
import { Summary } from "@/components/Summary";
import { loadTableGroupIndex, loadTableGroup, getEntryByRoll } from "@/lib/dice";
import { Dices, ChevronRight } from "lucide-react";
import type { TablesData, Table, RollResult, TableGroupMeta } from "@/types/tables";

type WizardStepConfig = {
  tableId: string;
};

function App() {
  const [tableGroups, setTableGroups] = useState<TableGroupMeta[]>([]);
  const [selectedTableGroupId, setSelectedTableGroupId] = useState<string | null>(null);
  const [tables, setTables] = useState<TablesData | null>(null);
  const [currentStep, setCurrentStep] = useState(0); // 0 = welcome, 1-N = rolling steps, N+1 = summary
  const [results, setResults] = useState<RollResult[]>([]);
  const [currentRoll, setCurrentRoll] = useState<number | null>(null);

  // Generate wizard steps dynamically from loaded tables
  const wizardSteps: WizardStepConfig[] = tables?.tables.map((table) => ({
    tableId: table.id,
  })) || [];

  // Load available table groups on mount
  useEffect(() => {
    loadTableGroupIndex()
      .then((index) => {
        setTableGroups(index.tableGroups);
        // Auto-select first table group if only one exists
        if (index.tableGroups.length === 1) {
          setSelectedTableGroupId(index.tableGroups[0]!.id);
        }
      })
      .catch((error) => {
        console.error("Failed to load table groups:", error);
      });
  }, []);

  // Load selected table group
  useEffect(() => {
    if (selectedTableGroupId) {
      loadTableGroup(selectedTableGroupId)
        .then(setTables)
        .catch((error) => {
          console.error("Failed to load table group:", error);
          setTables(null);
        });
    }
  }, [selectedTableGroupId]);

  const getCurrentTable = (): Table | null => {
    if (!tables || currentStep === 0 || currentStep > wizardSteps.length) {
      return null;
    }
    const stepConfig = wizardSteps[currentStep - 1];
    if (!stepConfig) return null;
    return tables.tables.find((t) => t.id === stepConfig.tableId) || null;
  };

  const handleSelectTableGroup = (tableGroupId: string) => {
    setSelectedTableGroupId(tableGroupId);
  };

  const handleStartRolling = () => {
    if (!selectedTableGroupId) {
      console.error("No table group selected");
      return;
    }
    setCurrentStep(1);
    setResults([]);
    setCurrentRoll(null);
  };

  const handleRoll = (rollValue: number) => {
    setCurrentRoll(rollValue);
  };

  const handleNext = () => {
    const currentTable = getCurrentTable();
    const stepConfig = wizardSteps[currentStep - 1];

    if (!currentTable || !stepConfig || currentRoll === null) {
      return;
    }

    const entry = getEntryByRoll(currentTable, currentRoll);
    if (!entry) {
      console.error(`No entry found for roll ${currentRoll} in table ${currentTable.id}`);
      return;
    }

    const newResult: RollResult = {
      tableId: currentTable.id,
      tableName: currentTable.name,
      die: currentTable.die,
      rollValue: currentRoll,
      entry,
    };

    setResults([...results, newResult]);
    setCurrentRoll(null);

    if (currentStep < wizardSteps.length) {
      setCurrentStep(currentStep + 1);
    } else {
      setCurrentStep(wizardSteps.length + 1); // Move to summary
    }
  };

  const handleStartOver = () => {
    setCurrentStep(0);
    setResults([]);
    setCurrentRoll(null);
  };

  // Loading state
  if (tableGroups.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Dices className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Lade Würfeltabellen...</p>
        </div>
      </div>
    );
  }

  // Welcome screen
  if (currentStep === 0) {
    const hasMultipleGroups = tableGroups.length > 1;
    const canStart = selectedTableGroupId !== null && tables !== null;

    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Dices className="h-16 w-16 text-primary" />
            </div>
            <CardTitle className="text-4xl mb-2">Dice & Deploy</CardTitle>
            <CardDescription className="text-base">
              Würfle um dein Projektkonzept zu generieren
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {hasMultipleGroups && (
              <div className="space-y-3">
                <h3 className="text-sm font-medium">Wähle eine Würfeltabellen-Gruppe:</h3>
                <div className="grid gap-3">
                  {tableGroups.map((group) => (
                    <button
                      key={group.id}
                      onClick={() => handleSelectTableGroup(group.id)}
                      className={`p-4 rounded-lg border-2 text-left transition-all ${
                        selectedTableGroupId === group.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h4 className="font-semibold mb-1">{group.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {group.description}
                          </p>
                        </div>
                        {selectedTableGroupId === group.id && (
                          <ChevronRight className="h-5 w-5 text-primary shrink-0" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!hasMultipleGroups && tables && (
              <div className="space-y-2 text-center text-muted-foreground">
                <p className="font-medium">{tables.name}</p>
                <p>Du würfelst durch {tables.tables.length} Schritte für eine einzigartige Projektidee:</p>
                <ul className="text-left space-y-1 max-w-md mx-auto">
                  {tables.tables.map((table, index) => (
                    <li key={table.id}>• <strong>{table.name}</strong> - {table.die}</li>
                  ))}
                </ul>
              </div>
            )}

            {hasMultipleGroups && selectedTableGroupId && tables && (
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground text-center">
                  <strong>{tables.name}</strong> - Bereit zum Würfeln!
                </p>
              </div>
            )}

            <Button
              size="lg"
              onClick={handleStartRolling}
              disabled={!canStart}
              className="w-full"
            >
              <Dices className="mr-2 h-5 w-5" />
              {canStart ? "Los geht's!" : "Lädt..."}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Summary screen
  if (currentStep === wizardSteps.length + 1) {
    return (
      <div className="min-h-screen bg-background p-4 py-8">
        <Summary results={results} onStartOver={handleStartOver} />
      </div>
    );
  }

  // Wizard steps
  const currentTable = getCurrentTable();
  const stepConfig = wizardSteps[currentStep - 1];

  if (!currentTable || !stepConfig) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background p-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
          <Dices className="h-8 w-8" />
          Dice & Deploy
        </h1>
      </div>

      <WizardStep stepNumber={currentStep} totalSteps={wizardSteps.length}>
        <DiceRoll
          tableName={currentTable.name}
          die={currentTable.die}
          onRoll={handleRoll}
          currentRoll={currentRoll}
        />

        {currentRoll !== null && (() => {
          const entry = getEntryByRoll(currentTable, currentRoll);
          return entry ? (
            <>
              <ResultCard
                tableName={currentTable.name}
                die={currentTable.die}
                rollValue={currentRoll}
                entry={entry}
              />
              <Button onClick={handleNext} size="lg" className="w-full">
                Nächster Schritt
              </Button>
            </>
          ) : null;
        })()}
      </WizardStep>
    </div>
  );
}

export default App;
