import OpenAI from "openai";
import type { RollResult } from "@/types/tables";

const SYSTEM_PROMPT = `Du bist ein erfahrener Hackathon-Mentor und Startup-Coach.

Deine Aufgabe: Aus zufälligen Würfelergebnissen konkrete, baubare Projektideen entwickeln.

REGELN:
- Jede Idee muss in 24-48h umsetzbar sein (Hackathon-Scope)
- Fokus auf ein CORE Feature, nicht Feature-Bloat
- Technisch realistisch für ein kleines Team
- Der "Spice Malus" ist PFLICHT und macht das Projekt einzigartig
- Schreib wie ein begeisterter Mentor, nicht wie eine KI

STIL:
- Kurz und knackig
- Konkrete Beispiele statt Abstraktion
- Enthusiasm > Formalität`;

/**
 * Generate a concrete project idea based on roll results and user notes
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
    dangerouslyAllowBrowser: true,
  });

  // Format results more concisely
  const resultsText = results
    .map((r) => `• ${r.tableName}: "${r.entry.label}" — ${r.entry.description}`)
    .join("\n");

  const userNotes = notes?.trim() 
    ? `\n\nDER NUTZER HAT FOLGENDE IDEEN/WÜNSCHE:\n${notes}`
    : "";

  const prompt = `WÜRFELERGEBNISSE:
${resultsText}
${userNotes}

---

Entwickle EINE konkrete Projektidee. Formatiere so:

## [Projektname] [passendes Emoji]

**Elevator Pitch:** [1-2 Sätze die das Projekt erklären — so dass es jeder versteht]

**Was es macht:**
[3-4 Bullet Points mit den Kern-Features — konkret, nicht abstrakt]

**Der Twist (Spice Malus):**
[Wie der gewürfelte Spice Malus das Projekt besonders macht — sei kreativ!]

**Tech-Stack Empfehlung:**
[Kurze Empfehlung was sich eignet, 1-2 Zeilen]

**Sofort loslegen:**
[Der erste konkrete Schritt um heute anzufangen]`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.8, // Mehr Kreativität
      max_tokens: 800,  // Nicht zu lang
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
    });

    return completion.choices[0]?.message?.content || "Keine Antwort erhalten.";
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`OpenAI API Fehler: ${error.message}`);
    }
    throw error;
  }
}
