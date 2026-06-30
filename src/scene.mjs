function callScene(scene, method, args = []) {
  const fn = scene?.[method];
  return typeof fn === 'function' ? fn.apply(scene, args) : undefined;
}

/**
 * Create a duck-typed scene stack with lifecycle hooks and input forwarding.
 *
 * Scenes are plain objects; any of `enter`, `exit`, `update`, `render`, and
 * `handleInput` are invoked when present. Only the top scene receives
 * update/render/input.
 *
 * @returns {{
 *   push: (scene: object) => object,
 *   pop: () => (object | undefined),
 *   replace: (scene: object) => object,
 *   current: () => (object | undefined),
 *   update: (dt: number) => any,
 *   render: (renderer: object) => any,
 *   handleInput: (input: object) => any,
 *   size: () => number
 * }} Scene stack API: `push` calls the scene's `enter`; `pop` calls `exit`;
 *   `replace` pops then pushes; `current` returns the top scene; `update`/`render`/
 *   `handleInput` forward to the top scene; `size` returns the stack depth.
 */
export function createSceneStack() {
  const scenes = [];

  function current() {
    return scenes.at(-1);
  }

  function push(scene) {
    scenes.push(scene);
    callScene(scene, 'enter');
    return scene;
  }

  function pop() {
    const scene = scenes.pop();
    callScene(scene, 'exit');
    return scene;
  }

  function replace(scene) {
    pop();
    return push(scene);
  }

  function update(dt) {
    return callScene(current(), 'update', [dt]);
  }

  function render(renderer) {
    return callScene(current(), 'render', [renderer]);
  }

  function handleInput(input) {
    return callScene(current(), 'handleInput', [input]);
  }

  function size() {
    return scenes.length;
  }

  return {
    push,
    pop,
    replace,
    current,
    update,
    render,
    handleInput,
    size,
  };
}
