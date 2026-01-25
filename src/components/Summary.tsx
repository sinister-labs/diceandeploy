import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ResultCard } from "./ResultCard";
import { saveSession, getSessions } from "@/lib/storage";
import { generateProjectIdea } from "@/lib/openai";
import { RotateCcw, Save, History, ChevronDown, ChevronUp, Sparkles, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import confetti from "canvas-confetti";
import type { RollResult, Session } from "@/types/tables";

interface SummaryProps {
  results: RollResult[];
  onStartOver: () => void;
}

export function Summary({ results, onStartOver }: SummaryProps) {
  const [saved, setSaved] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [notes, setNotes] = useState("");
  const [generatedIdea, setGeneratedIdea] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confettiTriggered = useRef(false);

  // Celebration confetti on mount
  useEffect(() => {
    if (confettiTriggered.current) return;
    confettiTriggered.current = true;

    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ['#8b5cf6', '#06b6d4', '#f59e0b', '#10b981']
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ['#8b5cf6', '#06b6d4', '#f59e0b', '#10b981']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();
  }, []);

  useEffect(() => {
    setSessions(getSessions());
  }, [saved]);

  const handleSave = () => {
    saveSession(results);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleGenerateIdea = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const idea = await generateProjectIdea(results, notes);
      setGeneratedIdea(idea);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ein Fehler ist aufgetreten");
    } finally {
      setIsGenerating(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold">🎉 Dein Dice & Deploy Projekt</h1>
        <p className="text-muted-foreground">
          Das haben die Würfel für dein Projekt entschieden!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Linke Spalte: Würfelergebnisse */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Würfelergebnisse</h2>
          {results.map((result, index) => (
            <ResultCard
              key={`${result.tableId}-${index}`}
              tableName={result.tableName}
              die={result.die}
              rollValue={result.rollValue}
              entry={result.entry}
              compact
            />
          ))}
        </div>

        {/* Rechte Spalte: KI-gestützte Projektidee */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">KI-gestützte Projektidee</h2>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Projektidee generieren
              </CardTitle>
              <CardDescription>
                Füge deine eigenen Gedanken hinzu und lass dir eine konkrete Projektidee generieren
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="notes" className="text-sm font-medium">
                  Deine Notizen & Ideen
                </label>
                <Textarea
                  id="notes"
                  placeholder="Was fällt dir zu den Würfelergebnissen ein? Welche Richtung möchtest du einschlagen?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>

              <Button
                onClick={handleGenerateIdea}
                disabled={isGenerating}
                className="w-full"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generiere Projektidee...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Projektidee generieren
                  </>
                )}
              </Button>

              {error && (
                <div className="p-4 bg-destructive/10 text-destructive rounded-md text-sm">
                  <strong>Fehler:</strong> {error}
                </div>
              )}

              {generatedIdea && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium">Generierte Projektidee</h3>
                  </div>
                  <div className="p-4 bg-muted rounded-md prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {generatedIdea}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex gap-3">
        <Button onClick={handleSave} disabled={saved} className="flex-1">
          <Save className="mr-2 h-4 w-4" />
          {saved ? "Gespeichert!" : "In Historie speichern"}
        </Button>
        <Button onClick={onStartOver} variant="outline" className="flex-1">
          <RotateCcw className="mr-2 h-4 w-4" />
          Neu starten
        </Button>
      </div>

      {sessions.length > 0 && (
        <Card>
          <CardHeader>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center justify-between w-full text-left"
            >
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Historie
                </CardTitle>
                <CardDescription>
                  {sessions.length} gespeicherte Session{sessions.length !== 1 ? "s" : ""}
                </CardDescription>
              </div>
              {showHistory ? (
                <ChevronUp className="h-5 w-5" />
              ) : (
                <ChevronDown className="h-5 w-5" />
              )}
            </button>
          </CardHeader>
          {showHistory && (
            <CardContent className="space-y-4">
              {sessions.map((session, sessionIndex) => (
                <div key={session.timestamp} className="space-y-2">
                  <div className="text-sm font-medium text-muted-foreground">
                    {formatDate(session.timestamp)}
                  </div>
                  <div className="space-y-2 pl-4 border-l-2 border-muted">
                    {session.results.map((result, resultIndex) => (
                      <div key={`${sessionIndex}-${resultIndex}`} className="text-sm">
                        <span className="font-medium">{result.tableName}:</span>{" "}
                        <span className="text-muted-foreground">
                          {result.rollValue} - {result.entry.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          )}
        </Card>
      )}
    </div>
  );
}
