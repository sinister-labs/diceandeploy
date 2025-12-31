import type { Table, TableEntry, TablesData, TableGroupIndex, TableGroupMeta } from "@/types/tables";

/**
 * Roll a die with the specified number of sides
 * @param sides Number of sides on the die (e.g., 12 for W12, 20 for W20)
 * @returns Random number between 1 and sides (inclusive)
 */
export function rollDice(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

/**
 * Get the entry from a table based on the roll value
 * @param table The table to search in
 * @param rollValue The value that was rolled
 * @returns The matching entry or undefined if not found
 */
export function getEntryByRoll(
  table: Table,
  rollValue: number
): TableEntry | undefined {
  return table.entries.find((entry) => entry.roll === rollValue);
}

/**
 * Load the index of available table groups
 * @returns Promise that resolves to the table group index
 */
export async function loadTableGroupIndex(): Promise<TableGroupIndex> {
  const response = await fetch("/table-groups/index.json");
  if (!response.ok) {
    throw new Error("Failed to load table groups index");
  }
  return response.json();
}

/**
 * Load a specific table group by ID
 * @param tableGroupId The ID of the table group to load
 * @returns Promise that resolves to the parsed TablesData
 */
export async function loadTableGroup(tableGroupId: string): Promise<TablesData> {
  // First load the index to get the file name
  const index = await loadTableGroupIndex();
  const tableGroup = index.tableGroups.find((tg) => tg.id === tableGroupId);

  if (!tableGroup) {
    throw new Error(`Table group '${tableGroupId}' not found`);
  }

  const response = await fetch(`/table-groups/${tableGroup.file}`);
  if (!response.ok) {
    throw new Error(`Failed to load table group: ${tableGroup.file}`);
  }
  return response.json();
}

/**
 * Load and parse the tables.json file (legacy support)
 * @deprecated Use loadTableGroup('default') instead
 * @returns Promise that resolves to the parsed TablesData
 */
export async function loadTables(): Promise<TablesData> {
  return loadTableGroup('default');
}

/**
 * Parse die notation (e.g., "W12", "W20") to number of sides
 * @param dieNotation Die notation string
 * @returns Number of sides on the die
 */
export function parseDieNotation(dieNotation: string): number {
  const match = dieNotation.match(/W?(\d+)/i);
  if (!match?.[1]) {
    throw new Error(`Invalid die notation: ${dieNotation}`);
  }
  return parseInt(match[1], 10);
}
