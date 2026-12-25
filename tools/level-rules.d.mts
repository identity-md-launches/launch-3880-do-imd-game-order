export type Look = "dawn" | "dusk" | "storm" | "night";
export type UnitType = "freighter" | "tanker" | "escort" | "destroyer" | "hunter" | "stalker";
export interface UnitSpec {
  type: UnitType;
  from: "left" | "right";
  after: number;
  depth?: number;
}
export interface Level {
  id: string;
  name: string;
  summary: string;
  look: Look;
  width: number;
  depth: number;
  layer: number | null;
  hull: number;
  challenge: number;
  par: number;
  endless: boolean;
  start: { x: number; y: number };
  floor: [number, number][];
  mines: { x: number; y: number }[];
  waves: { units: UnitSpec[] }[];
}
export interface LevelEntry {
  id: string;
  name: string;
  summary: string;
}
export const LOOKS: Look[];
export const UNIT_KINDS: Record<UnitType, "ship" | "sub">;
export const LIMITS: Record<string, [number, number]>;
export function floorDepthAt(floor: [number, number][], x: number): number;
export function checkLevel(level: unknown, expectedId?: string): string[];
export function checkIndexEntry(entry: unknown): string[];
