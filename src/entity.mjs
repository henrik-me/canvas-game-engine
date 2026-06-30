/**
 * Axis-aligned game entity with position, velocity, size, and alive state.
 *
 * Public fields: `x`, `y` (position), `vx`, `vy` (velocity per second), `w`, `h`
 * (dimensions), and `alive` (boolean, defaults to `true`).
 *
 * @param {object} [opts] - Initial state.
 * @param {number} [opts.x=0] - Initial x position.
 * @param {number} [opts.y=0] - Initial y position.
 * @param {number} [opts.vx=0] - Initial x velocity, in units per second.
 * @param {number} [opts.vy=0] - Initial y velocity, in units per second.
 * @param {number} [opts.w=0] - Width.
 * @param {number} [opts.h=0] - Height.
 */
export class Entity {
  constructor({ x = 0, y = 0, vx = 0, vy = 0, w = 0, h = 0 } = {}) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.w = w;
    this.h = h;
    this.alive = true;
  }

  /**
   * Current axis-aligned bounding box.
   *
   * @returns {{x: number, y: number, w: number, h: number}} AABB snapshot.
   */
  aabb() {
    return {
      x: this.x,
      y: this.y,
      w: this.w,
      h: this.h,
    };
  }

  /**
   * Integrate position by velocity for one timestep.
   *
   * @param {number} dt - Elapsed time in seconds.
   * @returns {void}
   */
  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  /**
   * Render hook; no-op on the base entity, intended to be overridden.
   *
   * @returns {void}
   */
  render() {}

  /**
   * Mark the entity as dead by setting `alive` to `false`.
   *
   * @returns {void}
   */
  kill() {
    this.alive = false;
  }
}
