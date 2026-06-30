function dimensionsFor(image) {
  return {
    width: image.naturalWidth ?? image.width ?? 0,
    height: image.naturalHeight ?? image.height ?? 0,
  };
}

function assertImageLike(image) {
  if (!image || typeof image !== 'object') {
    throw new TypeError('loadSpriteSheet expected an image-like object');
  }
}

function loadWithImageConstructor(src) {
  const ImageCtor = globalThis.Image;
  if (typeof ImageCtor !== 'function') {
    return Promise.reject(new Error('Image constructor is not available'));
  }

  return new Promise((resolve, reject) => {
    const image = new ImageCtor();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load sprite sheet: ${src}`));
    image.src = src;
  });
}

/**
 * Load a sprite sheet image and report its natural dimensions.
 *
 * @param {string} src - Image URL or source passed to the image factory/constructor.
 * @param {object} [opts] - Options.
 * @param {(src: string) => (HTMLImageElement | Promise<HTMLImageElement>)} [opts.imageFactory] - Custom loader; defaults to the global `Image` constructor.
 * @returns {Promise<{image: HTMLImageElement, width: number, height: number}>} The loaded image plus its natural width/height.
 */
export async function loadSpriteSheet(src, opts = {}) {
  const image = opts.imageFactory
    ? await opts.imageFactory(src)
    : await loadWithImageConstructor(src);

  assertImageLike(image);
  const { width, height } = dimensionsFor(image);

  return { image, width, height };
}

/**
 * Create an immutable sprite-sheet frame rectangle.
 *
 * @param {object} rect - Frame rectangle.
 * @param {number} rect.x - Left offset within the sheet, in pixels.
 * @param {number} rect.y - Top offset within the sheet, in pixels.
 * @param {number} rect.w - Frame width in pixels.
 * @param {number} rect.h - Frame height in pixels.
 * @returns {Readonly<{x: number, y: number, w: number, h: number}>} Frozen frame.
 */
export function createFrame({ x, y, w, h }) {
  return Object.freeze({ x, y, w, h });
}

/**
 * Create a frame-based animation clock.
 *
 * @param {object} [opts] - Animation configuration.
 * @param {Array<object>} opts.frames - One or more frames to cycle through; must be non-empty.
 * @param {number} [opts.fps=8] - Playback rate in frames per second; must be a positive finite number.
 * @param {boolean} [opts.loop=true] - When true the animation wraps; otherwise it clamps to the last frame.
 * @returns {Readonly<{tick: (dt: number) => object, currentFrame: () => object}>} Animation API: `tick(dt)` advances by `dt` seconds and returns the current frame; `currentFrame()` returns it without advancing.
 */
export function createAnimation({ frames, fps = 8, loop = true } = {}) {
  if (!Array.isArray(frames) || frames.length === 0) {
    throw new TypeError('createAnimation requires at least one frame');
  }

  if (!Number.isFinite(fps) || fps <= 0) {
    throw new RangeError('createAnimation fps must be a positive finite number');
  }

  const animationFrames = Object.freeze(Array.from(frames));
  let elapsed = 0;

  function frameIndex() {
    const advanced = Math.floor(elapsed * fps);
    return loop
      ? advanced % animationFrames.length
      : Math.min(advanced, animationFrames.length - 1);
  }

  return Object.freeze({
    tick(dt) {
      if (Number.isFinite(dt) && dt > 0) {
        elapsed += dt;
      }

      return animationFrames[frameIndex()];
    },

    currentFrame() {
      return animationFrames[frameIndex()];
    },
  });
}
