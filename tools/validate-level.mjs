#!/usr/bin/env node
// Checks one level file: node tools/validate-level.mjs levels/first-patrol.json
// Prints ok and exits with 0, or names every problem and exits with 1.
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { checkLevel } from "./level-rules.mjs";

function fail(problems) {
  for (const problem of problems) console.log(`problem: ${problem}`);
  process.exit(1);
}

const file = process.argv[2];
if (!file || process.argv.length > 3) fail(["give one file, for example: node tools/validate-level.mjs levels/first-patrol.json"]);
if (!file.endsWith(".json")) fail([`${basename(file)} must end in .json`]);

let level;
try {
  level = JSON.parse(readFileSync(file, "utf8"));
} catch (error) {
  fail([error instanceof SyntaxError ? `not valid JSON: ${error.message}` : `unable to read the file: ${error.message}`]);
}

const problems = checkLevel(level, basename(file, ".json"));
if (problems.length) fail(problems);
console.log("ok");
