import OpenAI from "openai";
import type { RollResult } from "@/types/tables";

/**
 * Generate a concrete project idea based on roll results and user notes
 * @param results Array of roll results
 * @param notes User's additional notes and ideas
 * @returns Generated project idea from OpenAI
 */
export async function generateProjectIdea(
  results: RollResult[],
  notes: string
): Promise<string> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error(
      "OpenAI API key not found. Please add VITE_OPENAI_API_KEY to your .env file."
    );
  }

  const openai = new OpenAI({
    apiKey,
    dangerouslyAllowBrowser: true, // Note: In production, use a backend proxy
  });

  // Format the roll results for the prompt
  const resultsText = results
    .map((result) => {
      return `- ${result.tableName}: ${result.entry.label}\n  ${result.entry.description}`;
    })
    .join("\n\n");

  const prompt = `
## Würfelergebnisse:
${resultsText}

## Notizen des Nutzers:
${notes || "Keine zusätzlichen Notizen"}

## Aufgabe:
Erstelle eine konkrete Projektidee, die:
1. Alle Würfelergebnisse sinnvoll integriert
2. Die Notizen des Nutzers berücksichtigt
3. Praktisch umsetzbar ist
4. Einen klaren Produktfokus hat
5. Die "Spice Malus" kreativ einbindet

Antworte auf Deutsch mit folgender Struktur:
- **Projektname**: Ein einprägsamer Name
- **Kurzbeschreibung**: 2-3 Sätze zur Kernidee
- **Einfache Erklärung**: Beschreibe das Produkt als würdest du es einem Freund erklären der nichts von dem Thema weiß in 1-2 Sätzen.
- **Werbungstext**: Ein kurzer Werbungstext für das Produkt in 1-2 Sätzen.
- **Hauptfunktionen**: Die wichtigsten Features kurz umrissen
- **Besonderheit**: Wie die "Spice Malus" umgesetzt wird


Sei kreativ, aber realistisch! Halte dich kurz und präzise!`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5.1",
      messages: [
        {
          role: "system",
          content:
            "Du bist ein kreativer Produktberater, der aus zufälligen Würfelergebnissen konkrete, umsetzbare Projektideen entwickelt. Antworte immer auf Deutsch.",
        },
        {
          role: "user",
          content: prompt,
        },
      ]
    });

    return completion.choices[0]?.message?.content || "Keine Antwort erhalten.";
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`OpenAI API Fehler: ${error.message}`);
    }
    throw error;
  }
}
