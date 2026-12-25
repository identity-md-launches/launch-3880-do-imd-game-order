import type { Renderer, Stick } from "./render.ts";
import type { Controls, World } from "./world.ts";

const STEER: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
};
const STICK_REACH = 56;

/** Turns keys, mouse and touch into one set of controls. Only listens while a round is on. */
export class Input {
  private readonly canvas: HTMLCanvasElement;
  private readonly onTouch: () => void;
  private active = false;
  private readonly keys = new Set<string>();
  private mouse: { x: number; y: number } | null = null;
  private mouseDown = false;
  private fireHeld = false; // the Fire button on touch screens
  private fireOnce = false;
  private decoyOnce = false;
  private thumb: (Stick & { id: number }) | null = null;

  constructor(canvas: HTMLCanvasElement, onTouch: () => void) {
    this.canvas = canvas;
    this.onTouch = onTouch;
    window.addEventListener("keydown", this.keyDown);
    window.addEventListener("keyup", this.keyUp);
    window.addEventListener("pointermove", this.pointerMove);
    window.addEventListener("pointerup", this.pointerUp);
    window.addEventListener("pointercancel", this.pointerUp);
    canvas.addEventListener("pointerdown", this.pointerDown);
    canvas.addEventListener("contextmenu", this.noMenu);
  }

  destroy() {
    window.removeEventListener("keydown", this.keyDown);
    window.removeEventListener("keyup", this.keyUp);
    window.removeEventListener("pointermove", this.pointerMove);
    window.removeEventListener("pointerup", this.pointerUp);
    window.removeEventListener("pointercancel", this.pointerUp);
    this.canvas.removeEventListener("pointerdown", this.pointerDown);
    this.canvas.removeEventListener("contextmenu", this.noMenu);
  }

  setActive(active: boolean) {
    this.active = active;
    this.keys.clear();
    this.thumb = null;
    this.mouse = null;
    this.mouseDown = this.fireHeld = this.fireOnce = this.decoyOnce = false;
  }

  get stick(): Stick | null {
    return this.thumb;
  }

  holdFire(held: boolean) {
    this.fireHeld = held;
    if (held) this.fireOnce = true;
  }

  dropDecoy() {
    this.decoyOnce = true;
  }

  read(world: World, view: Renderer): Controls {
    let x = 0, y = 0;
    for (const key of this.keys) { const d = STEER[key]; if (d) { x += d[0]; y += d[1]; } }
    if (x || y) {
      this.mouse = null; // the mouse takes over again when it moves
      const n = Math.hypot(x, y);
      x /= n;
      y /= n;
    } else if (this.thumb) {
      x = this.thumb.dx;
      y = this.thumb.dy;
    } else if (this.mouse) {
      const to = view.toWorld(this.mouse.x, this.mouse.y);
      const dx = to.x - world.player.x, dy = to.y - world.player.y;
      const d = Math.hypot(dx, dy);
      if (d > 26) {
        // Close to the sub the pointer only aims; farther away it also opens the throttle.
        const throttle = Math.max(0.13, Math.min(1, (d - 50) / 190));
        x = (dx / d) * throttle;
        y = (dy / d) * throttle;
      }
    }
    const controls = {
      x, y,
      fire: this.fireOnce || this.fireHeld || this.mouseDown || this.keys.has("Space"),
      decoy: this.decoyOnce,
    };
    this.fireOnce = this.decoyOnce = false;
    return controls;
  }

  private readonly keyDown = (e: KeyboardEvent) => {
    if (!this.active || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === "Space" && e.target instanceof HTMLButtonElement) return; // a focused button keeps its key
    if (STEER[e.code] || e.code === "Space") {
      e.preventDefault();
      this.keys.add(e.code);
      if (e.code === "Space" && !e.repeat) this.fireOnce = true;
    } else if ((e.key === "Shift" || e.code === "KeyE") && !e.repeat) this.decoyOnce = true;
  };

  private readonly keyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private readonly pointerDown = (e: PointerEvent) => {
    if (!this.active) return;
    this.canvas.focus({ preventScroll: true });
    if (e.pointerType === "mouse") {
      this.mouse = { x: e.clientX, y: e.clientY };
      if (e.button === 0) this.mouseDown = this.fireOnce = true;
      else if (e.button === 2) this.decoyOnce = true;
      return;
    }
    this.onTouch();
    this.mouse = null;
    if (!this.thumb) this.thumb = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
  };

  private readonly pointerMove = (e: PointerEvent) => {
    if (!this.active) return;
    if (e.pointerType === "mouse") {
      this.mouse = { x: e.clientX, y: e.clientY };
      return;
    }
    const t = this.thumb;
    if (!t || t.id !== e.pointerId) return;
    let dx = (e.clientX - t.x) / STICK_REACH, dy = (e.clientY - t.y) / STICK_REACH;
    const n = Math.hypot(dx, dy);
    if (n > 1) {
      // The stick follows a thumb that runs past its edge, so turning back responds at once.
      t.x += (dx - dx / n) * STICK_REACH;
      t.y += (dy - dy / n) * STICK_REACH;
      dx /= n;
      dy /= n;
    }
    t.dx = dx;
    t.dy = dy;
  };

  private readonly pointerUp = (e: PointerEvent) => {
    if (e.pointerType === "mouse") this.mouseDown = false;
    else if (this.thumb?.id === e.pointerId) this.thumb = null;
  };

  private readonly noMenu = (e: Event) => e.preventDefault();
}
