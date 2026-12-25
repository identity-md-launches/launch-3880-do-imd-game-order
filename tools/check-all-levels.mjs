#!/usr/bin/env node
// Checks levels/index.json, every level it lists, and that the two agree. Part of npm run build.
import { readdirSync, readFileSync } from "node:fs";
import { checkIndexEntry, checkLevel } from "./level-rules.mjs";

const folder = new URL("../levels/", import.meta.url);
const read = (name) => JSON.parse(readFileSync(new URL(name, folder), "utf8"));
const problems = [];
const index = read("index.json");
if (!Array.isArray(index) || index.length === 0) problems.push("index.json must be a list with at least one level");
else {
  const seen = new Set();
  index.forEach((entry, i) => {
    const found = checkIndexEntry(entry);
    if (found.length) return void problems.push(...found.map((p) => `index.json entry ${i + 1}: ${p}`));
    if (seen.has(entry.id)) problems.push(`index.json lists "${entry.id}" twice`);
    seen.add(entry.id);
    try {
      const level = read(`${entry.id}.json`);
      problems.push(...checkLevel(level, entry.id).map((p) => `${entry.id}.json: ${p}`));
      for (const key of ["name", "summary"]) {
        if (level[key] !== entry[key]) problems.push(`${entry.id}.json and index.json have a different "${key}"`);
      }
    } catch (error) {
      problems.push(`${entry.id}.json: ${error.message}`);
    }
  });
  for (const file of readdirSync(folder)) {
    if (file.endsWith(".json") && file !== "index.json" && !seen.has(file.slice(0, -5))) problems.push(`${file} is not in index.json`);
  }
}
for (const problem of problems) console.log(`problem: ${problem}`);
if (problems.length) process.exit(1);
console.log(`ok: ${index.length} levels`);
