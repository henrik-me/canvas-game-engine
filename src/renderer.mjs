const DEFAULT_BACKGROUND = '#061525';
const DEFAULT_TEXT = Object.freeze({
  font: '14px monospace',
  fill: '#ffffff',
  align: 'left',
  baseline: 'top',
});

function resolveContext(canvas) {
  if (!canvas || typeof canvas.getContext !== 'function') {
    throw new TypeError('createRenderer requires a canvas with getContext');
  }

  const context = canvas.getContext('2d');
  if (!context) {
    throw new TypeError('createRenderer requires a 2D canvas context');
  }

  return context;
}

function ensureStyle(canvas) {
  if (!canvas.style) {
    canvas.style = {};
  }

  return canvas.style;
}

/**
 * Create a device-pixel-ratio-aware Canvas 2D drawing wrapper.
 *
 * Sizes the canvas backing store by the device pixel ratio while keeping a logical
 * coordinate space, then exposes simple draw helpers.
 *
 * @param {object} [opts] - Renderer configuration.
 * @param {HTMLCanvasElement} opts.canvas - Target canvas; must expose `getContext('2d')`.
 * @param {number} [opts.logicalWidth=800] - Logical width in CSS pixels.
 * @param {number} [opts.logicalHeight=600] - Logical height in CSS pixels.
 * @param {number} [opts.dpr] - Device pixel ratio override; defaults to `devicePixelRatio` or 1.
 * @returns {{
 *   clear: (color?: string) => void,
 *   drawSprite: (image: CanvasImageSource, sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw?: number, dh?: number) => void,
 *   drawRect: (x: number, y: number, w: number, h: number, fill?: string, stroke?: string) => void,
 *   drawText: (text: string, x: number, y: number, opts?: {font?: string, fill?: string, align?: CanvasTextAlign, baseline?: CanvasTextBaseline}) => void,
 *   width: () => number,
 *   height: () => number,
 *   ctx: () => CanvasRenderingContext2D
 * }} Frozen renderer API.
 */
export function createRenderer({ canvas, logicalWidth = 800, logicalHeight = 600, dpr } = {}) {
  const context = resolveContext(canvas);
  const scale = dpr ?? globalThis.devicePixelRatio ?? 1;
  const style = ensureStyle(canvas);

  canvas.width = logicalWidth * scale;
  canvas.height = logicalHeight * scale;
  style.width = `${logicalWidth}px`;
  style.height = `${logicalHeight}px`;

  if (typeof context.setTransform === 'function') {
    context.setTransform(scale, 0, 0, scale, 0, 0);
  }

  return Object.freeze({
    clear(color = DEFAULT_BACKGROUND) {
      context.fillStyle = color;
      context.fillRect(0, 0, logicalWidth, logicalHeight);
    },

    drawSprite(image, sx, sy, sw, sh, dx, dy, dw = sw, dh = sh) {
      context.drawImage(image, sx, sy, sw, sh, dx, dy, dw, dh);
    },

    drawRect(x, y, w, h, fill, stroke) {
      if (fill !== undefined && fill !== null) {
        context.fillStyle = fill;
        context.fillRect(x, y, w, h);
      }

      if (stroke !== undefined && stroke !== null) {
        context.strokeStyle = stroke;
        context.strokeRect(x, y, w, h);
      }
    },

    drawText(text, x, y, opts = {}) {
      const {
        font = DEFAULT_TEXT.font,
        fill = DEFAULT_TEXT.fill,
        align = DEFAULT_TEXT.align,
        baseline = DEFAULT_TEXT.baseline,
      } = opts ?? {};

      context.font = font;
      context.fillStyle = fill;
      context.textAlign = align;
      context.textBaseline = baseline;
      context.fillText(text, x, y);
    },

    width() {
      return logicalWidth;
    },

    height() {
      return logicalHeight;
    },

    ctx() {
      return context;
    },
  });
}
