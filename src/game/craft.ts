// Vector drawings of every vessel. Each one is drawn around 0,0 and faces right.
import type { UnitType } from "../../tools/level-rules.mjs";
import { INK } from "./looks.ts";

type Ctx = CanvasRenderingContext2D;

function poly(ctx: Ctx, color: string, points: number[]) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0]!, points[1]!);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i]!, points[i + 1]!);
  ctx.fill();
}

function capsule(ctx: Ctx, color: string, x: number, y: number, w: number, h: number, r = h / 2) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function dot(ctx: Ctx, color: string, x: number, y: number, r: number) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
}

function propeller(ctx: Ctx, color: string, x: number, h: number, spin: number) {
  ctx.fillStyle = color;
  const reach = h * (0.35 + 0.65 * Math.abs(Math.cos(spin)));
  ctx.beginPath();
  ctx.ellipse(x, -reach / 2, 2.6, reach / 2, 0, 0, 7);
  ctx.ellipse(x, reach / 2, 2.6, reach / 2, 0, 0, 7);
  ctx.fill();
}

export function drawPlayer(ctx: Ctx, spin: number) {
  propeller(ctx, INK.light, -37, 13, spin);
  poly(ctx, INK.youDark, [-34, -3, -22, -14, -18, -6, -18, 6, -22, 14, -34, 3]);
  poly(ctx, INK.youDark, [-3, -11, 1, -25, 14, -25, 16, -11]);
  ctx.fillStyle = INK.light;
  ctx.fillRect(9, -33, 2.4, 9);
  ctx.fillRect(9, -33, 7, 2.4);
  capsule(ctx, INK.you, -32, -12.5, 66, 25);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-32, -12.5, 66, 25, 12.5);
  ctx.clip();
  ctx.fillStyle = INK.youDark;
  ctx.fillRect(-34, 5.5, 72, 10);
  ctx.fillStyle = INK.light;
  ctx.fillRect(-19, -14, 5, 30);
  ctx.restore();
  for (const x of [-5, 8]) { dot(ctx, INK.dark, x, -2.5, 4.4); dot(ctx, "#ffe2a6", x, -2.5, 2.9); }
  ctx.fillStyle = INK.light;
  ctx.beginPath();
  ctx.arc(22, -1, 6.2, -1.45, 1.1);
  ctx.fill();
}

export function drawSub(ctx: Ctx, type: UnitType, spin: number, charge: number) {
  const big = type === "stalker";
  const half = big ? 56 : 40, r = big ? 17 : 13;
  propeller(ctx, INK.steelLight, -half - 2, r * 0.95, spin);
  poly(ctx, INK.steelDeep, [-half + 1, -3, -half + 12, -r - 5, -half + 20, -r + 5, -half + 20, r - 5, -half + 12, r + 5, -half + 1, 3]);
  if (big) {
    poly(ctx, INK.steelDeep, [-16, -r + 2, -6, -r - 15, 12, -r - 15, 24, -r + 2]);
    poly(ctx, INK.steelDeep, [6, r - 4, -8, r + 11, -16, r + 11, -10, r - 4]);
  } else poly(ctx, INK.steelDeep, [-10, -r + 2, -7, -r - 11, 6, -r - 11, 10, -r + 2]);
  ctx.save();
  ctx.beginPath();
  if (big) { ctx.moveTo(-half, 0); ctx.quadraticCurveTo(-half + 8, -r, -8, -r); ctx.quadraticCurveTo(half - 12, -r, half, 2); ctx.quadraticCurveTo(half - 14, r, -8, r); ctx.quadraticCurveTo(-half + 8, r, -half, 0); }
  else ctx.roundRect(-half, -r, half * 2, r * 2, r);
  ctx.clip();
  ctx.fillStyle = INK.steel;
  ctx.fillRect(-half, -r, half * 2, r * 2);
  ctx.fillStyle = INK.steelDark;
  ctx.fillRect(-half, r * 0.25, half * 2, r);
  ctx.fillStyle = INK.steelLight;
  if (big) for (let i = 0; i < 3; i++) ctx.fillRect(-26 + i * 9, -r, 4, r * 1.25);
  else ctx.fillRect(-half, -r, half * 2, 3);
  ctx.restore();
  const eye = big ? 30 : 20;
  dot(ctx, INK.dark, eye, -3, 5);
  dot(ctx, INK.danger, eye, -3, 3.2);
  if (charge > 0) {
    ctx.globalAlpha = 0.35 + charge * 0.5;
    dot(ctx, INK.danger, half + 6, 0, 4 + charge * 9);
    ctx.globalAlpha = 1;
    dot(ctx, INK.light, half + 6, 0, 2 + charge * 4);
  }
}

export function drawShip(ctx: Ctx, type: UnitType) {
  switch (type) {
    case "freighter": {
      poly(ctx, INK.steelDark, [-62, -14, 60, -17, 50, 16, -55, 16]);
      ["#b8c3e2", "#6f7dae", "#dfe5f5", "#8c9ac6"].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-26 + i * 18, -29 + (i % 2) * 5, 16, 13); });
      ctx.fillStyle = INK.steel;
      ctx.fillRect(-8, -41, 16, 12);
      poly(ctx, INK.steelLight, [-54, -14, -54, -40, -32, -40, -32, -14]);
      ctx.fillStyle = INK.steelDeep;
      ctx.fillRect(-51, -35, 16, 5);
      ctx.fillRect(-49, -52, 8, 12);
      break;
    }
    case "tanker": {
      poly(ctx, INK.steelDark, [-92, -13, 88, -16, 78, 20, -84, 20]);
      for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? INK.steel : "#b8c3e2"; ctx.beginPath(); ctx.arc(-22 + i * 28, -14, 13, Math.PI, 0); ctx.fill(); }
      ctx.fillStyle = INK.steelLight;
      ctx.fillRect(-38, -19, 116, 3);
      poly(ctx, INK.steelLight, [-84, -13, -84, -44, -54, -44, -50, -13]);
      ctx.fillStyle = INK.steelDeep;
      ctx.fillRect(-80, -38, 22, 5);
      ctx.fillRect(-76, -57, 10, 13);
      break;
    }
    case "escort": {
      poly(ctx, INK.steelDark, [-44, -9, 30, -10, 46, -15, 34, 10, -40, 10]);
      poly(ctx, INK.steelLight, [-16, -10, -12, -25, 8, -25, 16, -10]);
      ctx.fillStyle = INK.steelDeep;
      ctx.fillRect(-8, -21, 15, 4);
      ctx.fillRect(-3, -38, 2.4, 13);
      dot(ctx, INK.danger, -2, -39, 3);
      ctx.fillStyle = INK.steel;
      ctx.fillRect(-38, -15, 14, 6);
      break;
    }
    default: {
      poly(ctx, INK.steelDark, [-78, -11, 56, -13, 82, -20, 66, 14, -72, 14]);
      poly(ctx, INK.steelLight, [-24, -12, -18, -34, 10, -34, 24, -12]);
      poly(ctx, INK.steel, [-56, -12, -52, -24, -32, -24, -30, -12]);
      ctx.fillStyle = INK.steelDeep;
      ctx.fillRect(-14, -29, 24, 5);
      ctx.fillRect(-6, -54, 2.6, 20);
      ctx.fillRect(-13, -50, 17, 2.6);
      dot(ctx, INK.danger, -5, -55, 3.4);
      ctx.fillStyle = INK.steel;
      ctx.beginPath(); ctx.arc(40, -13, 9, Math.PI, 0); ctx.fill();
      ctx.fillRect(44, -20, 19, 3);
    }
  }
  // The pink waterline marks an enemy, whatever its shape.
  const half = { freighter: 57, tanker: 85, escort: 40, destroyer: 73 }[type as "freighter"];
  ctx.fillStyle = INK.danger;
  ctx.fillRect(-half, -3, half * 2 - 2, 3);
}
