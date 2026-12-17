/** A bounded undo stack of state snapshots. */
export function createHistory(limit = 50) {
  const stack = [];
  return {
    push(snapshot) {
      stack.push(JSON.stringify(snapshot));
      if (stack.length > limit) stack.shift();
    },
    /** @returns {object | null} the last snapshot, or null when empty */
    pop() {
      const s = stack.pop();
      return s ? JSON.parse(s) : null;
    },
    get size() {
      return stack.length;
    },
  };
}
