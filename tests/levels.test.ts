import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { checkIndexEntry, checkLevel, type Level, type LevelEntry } from "../tools/level-rules.mjs";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const index = JSON.parse(read("levels/index.json")) as LevelEntry[];
const good = JSON.parse(read("levels/cold-layer.json")) as Level;
const change = (edit: (level: any) => void) => {
  const copy = structuredClone(good);
  edit(copy);
  return checkLevel(copy, "cold-layer");
};

test("every listed level passes, and there are at least three", () => {
  assert.ok(index.length >= 3);
  for (const entry of index) {
    assert.deepEqual(checkIndexEntry(entry), []);
    assert.deepEqual(checkLevel(JSON.parse(read(`levels/${entry.id}.json`)), entry.id), []);
  }
});

test("bad levels are named, not thrown", () => {
  const cases: [string, RegExp, (level: any) => void][] = [
    ["unknown field", /"boss" is not a known field/, (l) => { l.boss = 1; }],
    ["missing field", /"par" is missing/, (l) => { delete l.par; }],
    ["id and file differ", /the file is named/, (l) => { l.id = "other"; }],
    ["bad look", /"look" must be one of/, (l) => { l.look = "noon"; }],
    ["hull too high", /"hull" must be from 3 to 6/, (l) => { l.hull = 9; }],
    ["fraction", /"hull" must be a whole number/, (l) => { l.hull = 3.5; }],
    ["layer too deep", /"layer" must be at least 120 above/, (l) => { l.layer = l.depth - 10; }],
    ["floor out of order", /to the right of the point before/, (l) => { l.floor[2][0] = 10; }],
    ["floor too short", /"floor" must end at/, (l) => { l.floor.pop(); }],
    ["start in the ground", /"start" y/, (l) => { l.start.y = 9999; }],
    ["mine on the start", /at least 200 away/, (l) => { l.mines = [{ ...l.start }]; }],
    ["mine in the ground", /"mines" entry 1 y/, (l) => { l.mines = [{ x: 700, y: 700 }]; }],
    ["no waves", /"waves" must have 1 to 12/, (l) => { l.waves = []; }],
    ["unknown unit", /"type" must be one of/, (l) => { l.waves[0].units[0].type = "whale"; }],
    ["inherited name", /"type" must be one of/, (l) => { l.waves[0].units[0].type = "constructor"; }],
    ["ship with depth", /only for hunter and stalker/, (l) => { l.waves[0].units[0].depth = 200; }],
    ["sub without depth", /"depth" is missing/, (l) => { delete l.waves[1].units[0].depth; }],
  ];
  for (const [name, expected, edit] of cases) assert.match(change(edit).join("\n"), expected, name);
  for (const junk of [null, 3, "x", [], { waves: 3 }]) assert.ok(checkLevel(junk).length > 0);
});

test("random damage to a level never crashes the checks", () => {
  const junk = [null, -1, 1e9, "", "x", [], {}, true, [[0]], [null]];
  const visit = (node: any, edit: (parent: any, key: string) => void) => {
    for (const key of Object.keys(node)) {
      edit(node, key);
      if (node[key] && typeof node[key] === "object") visit(node[key], edit);
    }
  };
  visit(structuredClone(good), () => {});
  const paths: string[][] = [];
  const walk = (node: any, path: string[]) => {
    for (const key of Object.keys(node)) { paths.push([...path, key]); if (node[key] && typeof node[key] === "object") walk(node[key], [...path, key]); }
  };
  walk(good, []);
  for (const path of paths) for (const value of junk) {
    const copy: any = structuredClone(good);
    const parent = path.slice(0, -1).reduce((n, k) => n[k], copy);
    parent[path.at(-1)!] = value;
    assert.ok(Array.isArray(checkLevel(copy, "cold-layer")));
  }
});

test("the command line tool prints ok or the problem, with the right exit code", () => {
  const run = (file: string) => spawnSync(process.execPath, [new URL("../tools/validate-level.mjs", import.meta.url).pathname, file], { encoding: "utf8" });
  const folder = mkdtempSync(join(tmpdir(), "levels-"));
  try {
    const fine = run(new URL("../levels/first-patrol.json", import.meta.url).pathname);
    assert.equal(fine.stdout, "ok\n");
    assert.equal(fine.status, 0);
    writeFileSync(join(folder, "bad.json"), "{ nope");
    const broken = run(join(folder, "bad.json"));
    assert.match(broken.stdout, /not valid JSON/);
    assert.equal(broken.status, 1);
    assert.equal(run(join(folder, "missing.json")).status, 1);
  } finally {
    rmSync(folder, { recursive: true });
  }
});

test("the example in LEVELS.md is a valid level", () => {
  const example = /```json\n(\{\n  "id"[\s\S]*?)```/.exec(read("LEVELS.md"));
  assert.ok(example);
  assert.deepEqual(checkLevel(JSON.parse(example[1]!)), []);
});
