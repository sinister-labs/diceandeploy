export interface TableEntry {
  roll: number;
  label: string;
  description: string;
}

export interface Table {
  id: string;
  name: string;
  die: string;
  entries: TableEntry[];
  recommended_rolls?: number;
}

export interface TablesData {
  name: string;
  tables: Table[];
}

export interface TableGroupMeta {
  id: string;
  name: string;
  description: string;
  file: string;
}

export interface TableGroupIndex {
  tableGroups: TableGroupMeta[];
}

export interface RollResult {
  tableId: string;
  tableName: string;
  die: string;
  rollValue: number;
  entry: TableEntry;
}

export interface Session {
  timestamp: number;
  results: RollResult[];
  tableGroupId?: string; // Track which table group was used
}
