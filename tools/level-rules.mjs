// The rules every level must pass. The game and tools/validate-level.mjs both use this file, so a
// level that passes on the command line is a level the game will play. Plain JavaScript, no imports.

export const LOOKS = ["dawn", "dusk", "storm", "night"];

export const UNIT_KINDS = {
  freighter: "ship",
  tanker: "ship",
  escort: "ship",
  destroyer: "ship",
  hunter: "sub",
  stalker: "sub",
};

export const LIMITS = {
  idLength: [1, 32],
  nameLength: [1, 24],
  summaryLength: [1, 72],
  width: [1600, 4800],
  depth: [500, 1200],
  layer: [180, 1080],
  hull: [3, 6],
  challenge: [1, 5],
  par: [30, 900],
  floorPoints: [2, 40],
  floorDepth: [320, 1200],
  mines: [0, 30],
  waves: [1, 12],
  units: [1, 10],
  after: [0, 40],
  subDepth: [90, 1140],
};

const LEVEL_FIELDS = [
  "id", "name", "summary", "look", "width", "depth", "layer", "hull", "challenge", "par", "endless",
  "start", "floor", "mines", "waves",
];

const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const isNumber = (value) => typeof value === "number" && Number.isFinite(value);

/** Depth of the seabed at x, by straight lines between the floor points. */
export function floorDepthAt(floor, x) {
  if (x <= floor[0][0]) return floor[0][1];
  for (let i = 1; i < floor.length; i++) {
    const [x1, y1] = floor[i];
    if (x <= x1) {
      const [x0, y0] = floor[i - 1];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return floor[floor.length - 1][1];
}

function checker(problems) {
  return {
    fields(value, allowed, where) {
      for (const key of Object.keys(value)) {
        if (!allowed.includes(key)) problems.push(`${where}"${key}" is not a known field`);
      }
      for (const key of allowed) {
        if (!Object.hasOwn(value, key)) problems.push(`${where}"${key}" is missing`);
      }
    },
    number(value, [min, max], where, whole = false) {
      if (!isNumber(value)) problems.push(`${where} must be a number`);
      else if (whole && !Number.isInteger(value)) problems.push(`${where} must be a whole number, got ${value}`);
      else if (value < min || value > max) problems.push(`${where} must be from ${min} to ${max}, got ${value}`);
      else return true;
      return false;
    },
    text(value, [min, max], where) {
      if (typeof value !== "string") problems.push(`${where} must be text`);
      else if (value.trim() !== value) problems.push(`${where} must not start or end with a space`);
      else if ([...value].length < min || [...value].length > max) {
        problems.push(`${where} must be ${min} to ${max} characters long, got ${[...value].length}`);
      } else if (/[\p{Cc}\p{Cf}]/u.test(value)) problems.push(`${where} must not contain control characters`);
      else return true;
      return false;
    },
    list(value, [min, max], where) {
      if (!Array.isArray(value)) problems.push(`${where} must be a list`);
      else if (value.length < min || value.length > max) {
        problems.push(`${where} must have ${min} to ${max} entries, got ${value.length}`);
      } else return true;
      return false;
    },
  };
}

function checkId(id, problems) {
  if (typeof id !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || id.length > LIMITS.idLength[1]) {
    problems.push('"id" must be 1 to 32 characters: lowercase letters, digits and single hyphens');
  } else if (id === "index") problems.push('"id" must not be "index", that name is taken by the level list');
  else return true;
  return false;
}

/**
 * Checks one parsed level. Returns a list of problems; an empty list means the level can be played.
 * Pass the file name without .json as expectedId to check that it matches the id.
 */
export function checkLevel(level, expectedId) {
  const problems = [];
  if (!isObject(level)) return ["the file must contain one JSON object"];
  const check = checker(problems);
  check.fields(level, LEVEL_FIELDS, "");
  if (problems.length) return problems;

  if (checkId(level.id, problems) && expectedId !== undefined && level.id !== expectedId) {
    problems.push(`"id" is "${level.id}" but the file is named "${expectedId}.json"`);
  }
  check.text(level.name, LIMITS.nameLength, '"name"');
  check.text(level.summary, LIMITS.summaryLength, '"summary"');
  if (!LOOKS.includes(level.look)) problems.push(`"look" must be one of ${LOOKS.join(", ")}`);
  const widthOk = check.number(level.width, LIMITS.width, '"width"', true);
  const depthOk = check.number(level.depth, LIMITS.depth, '"depth"', true);
  check.number(level.hull, LIMITS.hull, '"hull"', true);
  check.number(level.challenge, LIMITS.challenge, '"challenge"', true);
  check.number(level.par, LIMITS.par, '"par"', true);
  if (typeof level.endless !== "boolean") problems.push('"endless" must be true or false');
  if (level.layer !== null && check.number(level.layer, LIMITS.layer, '"layer"') && depthOk && level.layer > level.depth - 120) {
    problems.push(`"layer" must be at least 120 above "depth", so at most ${level.depth - 120} here`);
  }

  // Everything below is placed on the map, so it needs a map that makes sense.
  if (!widthOk || !depthOk || !check.list(level.floor, LIMITS.floorPoints, '"floor"')) return problems;
  const before = problems.length;
  level.floor.forEach((point, i) => {
    const where = `"floor" point ${i + 1}`;
    if (!Array.isArray(point) || point.length !== 2 || !point.every(isNumber)) {
      problems.push(`${where} must be [x, depth]`);
      return;
    }
    check.number(point[1], [LIMITS.floorDepth[0], level.depth], `${where} depth`);
    if (i > 0 && isNumber(level.floor[i - 1]?.[0]) && point[0] < level.floor[i - 1][0] + 40) {
      problems.push(`${where} must be at least 40 to the right of the point before it`);
    }
  });
  if (problems.length > before) return problems;
  if (level.floor[0][0] !== 0) problems.push('"floor" must start at x 0');
  if (level.floor.at(-1)[0] !== level.width) problems.push(`"floor" must end at x ${level.width}, the level's width`);
  if (problems.length > before) return problems;

  let start = null;
  if (!isObject(level.start)) problems.push('"start" must be { "x": number, "y": number }');
  else {
    const count = problems.length;
    check.fields(level.start, ["x", "y"], '"start" ');
    if (problems.length === count) {
      const x = check.number(level.start.x, [100, level.width - 100], '"start" x');
      if (x && check.number(level.start.y, [60, Math.floor(floorDepthAt(level.floor, level.start.x) - 60)], '"start" y')) {
        start = level.start;
      }
    }
  }

  if (check.list(level.mines, LIMITS.mines, '"mines"')) {
    level.mines.forEach((mine, i) => {
      const where = `"mines" entry ${i + 1}`;
      if (!isObject(mine)) return void problems.push(`${where} must be { "x": number, "y": number }`);
      const count = problems.length;
      check.fields(mine, ["x", "y"], `${where} `);
      if (problems.length > count) return;
      if (!check.number(mine.x, [0, level.width], `${where} x`)) return;
      if (!check.number(mine.y, [80, Math.floor(floorDepthAt(level.floor, mine.x) - 20)], `${where} y`)) return;
      if (start && Math.hypot(mine.x - start.x, mine.y - start.y) < 200) {
        problems.push(`${where} must be at least 200 away from "start"`);
      }
    });
  }

  if (check.list(level.waves, LIMITS.waves, '"waves"')) {
    level.waves.forEach((wave, w) => {
      const here = `wave ${w + 1}`;
      if (!isObject(wave)) return void problems.push(`${here} must be { "units": [...] }`);
      const count = problems.length;
      check.fields(wave, ["units"], `${here} `);
      if (problems.length > count || !check.list(wave.units, LIMITS.units, `${here} "units"`)) return;
      wave.units.forEach((unit, u) => checkUnit(unit, `${here}, unit ${u + 1}`, level, problems, check));
    });
  }
  return problems;
}

function checkUnit(unit, where, level, problems, check) {
  if (!isObject(unit)) return void problems.push(`${where} must be an object`);
  if (typeof unit.type !== "string" || !Object.hasOwn(UNIT_KINDS, unit.type)) {
    return void problems.push(`${where}: "type" must be one of ${Object.keys(UNIT_KINDS).join(", ")}`);
  }
  const isSub = UNIT_KINDS[unit.type] === "sub";
  if (!isSub && Object.hasOwn(unit, "depth")) {
    return void problems.push(`${where}: "depth" is only for hunter and stalker, a ${unit.type} stays on the surface`);
  }
  const count = problems.length;
  check.fields(unit, isSub ? ["type", "from", "after", "depth"] : ["type", "from", "after"], `${where}: `);
  if (problems.length > count) return;
  const side = unit.from === "left" || unit.from === "right";
  if (!side) problems.push(`${where}: "from" must be "left" or "right"`);
  check.number(unit.after, LIMITS.after, `${where}: "after"`);
  if (isSub && side) {
    const edge = floorDepthAt(level.floor, unit.from === "left" ? 0 : level.width);
    check.number(unit.depth, [LIMITS.subDepth[0], Math.floor(edge - 60)], `${where}: "depth"`);
  }
}

/** Checks one entry of levels/index.json. Returns a list of problems. */
export function checkIndexEntry(entry) {
  if (!isObject(entry)) return ["the entry must be an object"];
  const problems = [];
  const check = checker(problems);
  check.fields(entry, ["id", "name", "summary"], "");
  if (problems.length) return problems;
  checkId(entry.id, problems);
  check.text(entry.name, LIMITS.nameLength, '"name"');
  check.text(entry.summary, LIMITS.summaryLength, '"summary"');
  return problems;
}
