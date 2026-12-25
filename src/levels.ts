import { checkIndexEntry, checkLevel, type Level, type LevelEntry } from "../tools/level-rules.mjs";

async function readJson(path: string): Promise<unknown> {
  const response = await fetch(new URL(path, document.baseURI));
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response.json();
}

/** Reads levels/index.json. Entries that do not pass the rules, or repeat an id, are left out. */
export async function loadIndex(): Promise<LevelEntry[]> {
  const list = await readJson("levels/index.json");
  if (!Array.isArray(list)) throw new Error("levels/index.json is not a list");
  const seen = new Set<string>();
  return list.filter((entry): entry is LevelEntry => {
    const problems = checkIndexEntry(entry);
    if (!problems.length && seen.has(entry.id)) problems.push("the id is listed twice");
    if (problems.length) {
      console.warn("Skipped an entry in levels/index.json:", problems.join("; "));
      return false;
    }
    seen.add(entry.id);
    return true;
  });
}

/** Reads one level. Returns null when the file does not pass the same checks as the command line tool. */
export async function loadLevel(id: string): Promise<Level | null> {
  let level: unknown;
  try {
    level = await readJson(`levels/${id}.json`);
  } catch (error) {
    // Broken JSON or a missing file is a bad level. A failed connection is not the level's fault.
    if (error instanceof TypeError) throw error;
    console.warn(`Skipped level "${id}":`, String(error));
    return null;
  }
  const problems = checkLevel(level, id);
  if (problems.length) {
    console.warn(`Skipped level "${id}":`, problems.join("; "));
    return null;
  }
  return level as Level;
}
