import { DatabaseSync } from "node:sqlite";

// Same rule as check-gateway-literals.mjs.
const NOT_ENGLISH = /(?![A-Za-z])\p{L}|[^\p{scx=Common}\p{scx=Inherited}\p{scx=Latin}]|[\uff00-\uffef]/u;

export interface NonEnglishCell {
  table: string;
  column: string;
  rowid: number;
  value: string;
}

/** Every text cell of every table (the SQLite internals excluded) that holds text outside English. */
export function findNonEnglishCells(file: string): NonEnglishCell[] {
  const raw = new DatabaseSync(file, { readOnly: true });
  try {
    const found: NonEnglishCell[] = [];
    const tables = raw
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
      .all() as Array<{ name: string }>;
    for (const { name } of tables) {
      const columns = raw.prepare(`PRAGMA table_info("${name}")`).all() as Array<{ name: string }>;
      const rows = raw.prepare(`SELECT rowid AS rowid_, * FROM "${name}"`).all() as Array<Record<string, unknown>>;
      for (const row of rows) {
        for (const column of columns) {
          const value = row[column.name];
          if (typeof value === "string" && NOT_ENGLISH.test(value))
            found.push({ table: name, column: column.name, rowid: Number(row.rowid_), value });
        }
      }
    }
    return found;
  } finally {
    raw.close();
  }
}
