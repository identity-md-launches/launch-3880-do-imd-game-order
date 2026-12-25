import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { Level } from "../tools/level-rules.mjs";
import { World, type Controls } from "../src/game/world.ts";
import { pilot } from "./pilot.ts";

const level = (id: string) => JSON.parse(readFileSync(new URL(`../levels/${id}.json`, import.meta.url), "utf8")) as Level;
const idle: Controls = { x: 0, y: 0, fire: false, decoy: false };
function run(world: World, seconds: number, controls: () => Controls) {
  for (let i = 0; i < seconds * 60 && !world.result; i++) world.step(1 / 60, controls());
  return world.result;
}

for (const id of ["first-patrol", "cold-layer", "broken-ridge"]) {
  test(`${id} can be won`, () => {
    const world = new World(level(id), 7);
    const result = run(world, 400, () => pilot(world));
    assert.equal(result?.won, true);
    assert.equal(result.score, world.score);
    assert.ok(result.score > 1000);
  });
}

test("an endless level goes on after its last wave", () => {
  const world = new World(level("long-night"), 7);
  run(world, 240, () => pilot(world));
  assert.ok(world.wave > level("long-night").waves.length);
  assert.notEqual(world.result?.won, true);
});

test("doing nothing loses, on every level", () => {
  for (const id of ["first-patrol", "cold-layer", "broken-ridge", "long-night"]) {
    const world = new World(level(id), 3);
    assert.equal(run(world, 400, () => idle)?.won, false, id);
  }
});

test("moving fast is louder, and the cold layer muffles sound", () => {
  const world = new World(level("cold-layer"), 1);
  run(world, 1, () => idle);
  const quiet = world.noiseRadius;
  run(world, 1, () => ({ ...idle, x: 1 }));
  assert.ok(world.noiseRadius > quiet * 2);
  assert.ok(world.player.y > world.level.layer!);
  assert.ok(world.noiseRadiusAt(0) < world.noiseRadiusAt(world.player.y) * 0.5);
});

test("an enemy that has not heard you is worth double", () => {
  const world = new World(level("first-patrol"), 1);
  run(world, 3, () => idle);
  const [ship] = world.units;
  world.units = [ship!];
  Object.assign(ship!, { x: world.player.x, vx: 0, aware: 0, heard: 0 });
  Object.assign(world.player, { x: ship!.x, y: 200, pitch: -1.45, dir: 1 });
  world.step(1 / 60, { ...idle, fire: true });
  for (let i = 0; i < 60 && world.sunk === 0; i++) { ship!.aware = 0; ship!.heard = 0; world.step(1 / 60, idle); }
  assert.equal(world.sunk, 1);
  assert.equal(world.score, 200);
});

test("four tubes, then a wait", () => {
  const world = new World(level("first-patrol"), 1);
  let fired = 0;
  for (let i = 0; i < 75; i++) {
    world.step(1 / 60, { ...idle, fire: true });
    fired += world.events.filter((e) => e.kind === "fire").length;
    world.events = [];
  }
  assert.equal(fired, 4);
  assert.equal(world.player.tubes, 0);
});
