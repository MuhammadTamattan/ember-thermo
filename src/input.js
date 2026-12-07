import { CANVAS_HEIGHT, CANVAS_WIDTH, PLAYER_CONFIG } from './config.js';
import { dist } from './physics.js';

export class InputController {
  constructor(canvas, onShortcut = null) {
    this.canvas = canvas;
    this.onShortcut = onShortcut;
    this.keysDown = new Set();
    this.interactQueued = false;
    this.dashQueued = false;
    this.pointer = { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT / 2, inside: false };
    this.moveTarget = null; // { x, y, autoInteract: { type, entity } | null }
    this.hoveredTarget = null;

    this.#bindEvents();
  }

  #bindEvents() {
    this._onKeyDown = (e) => {
      const code = e.code;
      if (
        [
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          'Space',
          'Enter',
          'NumpadEnter',
        ].includes(code)
      ) {
        e.preventDefault();
      }

      if (!e.repeat) {
        if (code === 'KeyE' || code === 'Space') {
          this.interactQueued = true;
        } else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyQ') {
          this.dashQueued = true;
        } else if (code === 'KeyR' && this.onShortcut) {
          this.onShortcut('restart');
        } else if (code === 'KeyM' && this.onShortcut) {
          this.onShortcut('mute');
        } else if ((code === 'Enter' || code === 'NumpadEnter') && this.onShortcut) {
          this.onShortcut('confirm');
        } else if (code === 'Digit1' && this.onShortcut) {
          this.onShortcut('level1');
        } else if (code === 'Digit2' && this.onShortcut) {
          this.onShortcut('level2');
        } else if (code === 'Digit3' && this.onShortcut) {
          this.onShortcut('level3');
        } else if (code === 'Digit4' && this.onShortcut) {
          this.onShortcut('level4');
        }
      }

      this.keysDown.add(code);
      if (this.#isMoveKey(code)) {
        this.moveTarget = null;
      }
    };

    this._onKeyUp = (e) => {
      this.keysDown.delete(e.code);
    };

    this._onMouseMove = (e) => {
      const pt = this.#toCanvasCoords(e);
      this.pointer.x = pt.x;
      this.pointer.y = pt.y;
      this.pointer.inside = true;
    };

    this._onMouseLeave = () => {
      this.pointer.inside = false;
    };

    this._onMouseDown = (e) => {
      const pt = this.#toCanvasCoords(e);
      this.pointer.x = pt.x;
      this.pointer.y = pt.y;
      if (this.onShortcut) {
        this.onShortcut('unlockAudio');
      }

      if (e.button === 2) {
        this.dashQueued = true;
        return;
      }
      if (e.button === 0) {
        this._pendingClick = pt;
      }
    };

    this._onContextMenu = (e) => {
      e.preventDefault();
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    this.canvas.addEventListener('mousemove', this._onMouseMove);
    this.canvas.addEventListener('mouseleave', this._onMouseLeave);
    this.canvas.addEventListener('mousedown', this._onMouseDown);
    this.canvas.addEventListener('contextmenu', this._onContextMenu);
  }

  #isMoveKey(code) {
    return [
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
    ].includes(code);
  }

  #toCanvasCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / (rect.width || CANVAS_WIDTH);
    const scaleY = CANVAS_HEIGHT / (rect.height || CANVAS_HEIGHT);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  #findEntityAt(state, x, y) {
    for (const node of state.nodes) {
      if (dist(x, y, node.x, node.y) <= node.radius + 14) {
        return { type: 'node', entity: node };
      }
    }
    for (const b of state.bellows) {
      if (dist(x, y, b.x, b.y) <= b.radius + 14) {
        return { type: 'bellows', entity: b };
      }
    }
    for (const door of state.doors) {
      if (dist(x, y, door.x, door.y) <= door.radius + 16) {
        return { type: 'door', entity: door };
      }
    }
    return null;
  }

  clearTransient() {
    this.interactQueued = false;
    this.dashQueued = false;
    this.moveTarget = null;
    this._pendingClick = null;
  }

  /**
   * Sample keyboard + mouse state into an engine-ready frame input object.
   */
  sample(state) {
    this.hoveredTarget = this.pointer.inside
      ? this.#findEntityAt(state, this.pointer.x, this.pointer.y)
      : null;

    let clickedTarget = null;
    if (this._pendingClick && state.screen === 'playing') {
      const pt = this._pendingClick;
      this._pendingClick = null;
      const target = this.#findEntityAt(state, pt.x, pt.y);
      if (target) {
        const d = dist(state.player.x, state.player.y, target.entity.x, target.entity.y);
        if (d <= PLAYER_CONFIG.interactRange + target.entity.radius * 0.45) {
          this.interactQueued = true;
          clickedTarget = target;
          this.moveTarget = null;
        } else {
          this.moveTarget = {
            x: target.entity.x,
            y: target.entity.y,
            autoInteract: target,
          };
        }
      } else {
        this.moveTarget = { x: pt.x, y: pt.y, autoInteract: null };
      }
    } else {
      this._pendingClick = null;
    }

    let moveX = 0;
    let moveY = 0;
    if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) moveX -= 1;
    if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) moveX += 1;
    if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) moveY -= 1;
    if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) moveY += 1;

    if (moveX === 0 && moveY === 0 && this.moveTarget) {
      const dx = this.moveTarget.x - state.player.x;
      const dy = this.moveTarget.y - state.player.y;
      const d = Math.hypot(dx, dy);
      const stopDist = this.moveTarget.autoInteract
        ? PLAYER_CONFIG.interactRange * 0.72
        : 10;
      if (d <= stopDist) {
        if (this.moveTarget.autoInteract) {
          this.interactQueued = true;
          clickedTarget = this.moveTarget.autoInteract;
        }
        this.moveTarget = null;
      } else {
        moveX = dx / d;
        moveY = dy / d;
      }
    }

    const interactPressed = this.interactQueued;
    const dashPressed = this.dashQueued;
    this.interactQueued = false;
    this.dashQueued = false;

    return {
      moveX,
      moveY,
      interactPressed,
      dashPressed,
      clickedTarget,
    };
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('mouseleave', this._onMouseLeave);
    this.canvas.removeEventListener('mousedown', this._onMouseDown);
    this.canvas.removeEventListener('contextmenu', this._onContextMenu);
  }
}
