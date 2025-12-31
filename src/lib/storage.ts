import type { RollResult, Session } from "@/types/tables";

const STORAGE_KEY = "dice-and-deploy-sessions";
const MAX_SESSIONS = 10;

/**
 * Save a completed roll session to localStorage
 * @param results Array of roll results from the session
 */
export function saveSession(results: RollResult[]): void {
  const sessions = getSessions();
  const newSession: Session = {
    timestamp: Date.now(),
    results,
  };

  // Add new session at the beginning
  sessions.unshift(newSession);

  // Keep only the last MAX_SESSIONS sessions
  const trimmedSessions = sessions.slice(0, MAX_SESSIONS);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmedSessions));
}

/**
 * Get all saved sessions from localStorage
 * @returns Array of saved sessions (most recent first)
 */
export function getSessions(): Session[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return [];
  }

  try {
    const sessions = JSON.parse(stored);
    return Array.isArray(sessions) ? sessions : [];
  } catch (error) {
    console.error("Failed to parse sessions from localStorage:", error);
    return [];
  }
}

/**
 * Clear all saved sessions from localStorage
 */
export function clearHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Get a specific session by index
 * @param index Index of the session (0 = most recent)
 * @returns The session or undefined if not found
 */
export function getSession(index: number): Session | undefined {
  const sessions = getSessions();
  return sessions[index];
}
