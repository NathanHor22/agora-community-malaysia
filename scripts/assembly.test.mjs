import test from "node:test";
import assert from "node:assert/strict";
import { layout, steps } from "../src/components/assemblyLayout.ts";

for (const [width, height] of [[320, 260], [520, 288], [907, 324]]) {
  const frame = (step, drag = null) => layout(width, height, step, drag);
  test("only the next part fits at each socket on a " + width + "px stage", () => {
    for (let step = 0; step < steps.length; step++) {
      const { buttons, socket } = frame(step);
      const next = buttons.filter((b) => b.ready);
      assert.equal(next.length, 1);
      assert.equal(next[0].id, steps[step].part);
      for (const b of buttons.filter((b) => b.visible && b.enabled)) {
        const drop = { id: b.id, x: socket.x - b.x, y: socket.y - b.y, undo: false };
        assert.equal(frame(step, drop).valid, b.ready, b.id);
        assert.equal(frame(step, { ...drop, x: 0, y: 0 }).valid, false);
      }
    }
    assert.ok(!frame(steps.length).buttons.some((b) => b.ready));
  });

  test("screen and core travel as a pair on a " + width + "px stage", () => {
    const { poses } = frame(3, { id: "host_coreboard", x: -50, y: 15, undo: false });
    assert.deepEqual(poses.host_coreboard, poses.host_amoled);
    assert.equal(poses.host_baseboard.held, false);
    assert.deepEqual(poses.host_battery, poses.host_baseboard);
    assert.deepEqual(poses.host_speaker, poses.host_baseboard);
  });

  test("reversing a connection requires a deliberate pull on a " + width + "px stage", () => {
    for (let step = 1; step <= steps.length; step++) {
      const last = frame(step).buttons.find((b) => b.remove);
      if (step === 3) continue; // The display also serves as the handle for joining the two boards.
      assert.equal(last.id, steps[step - 1].part);
      const drag = { id: last.id, undo: true, x: 0, y: 3 };
      assert.equal(frame(step, drag).valid, false);
      assert.equal(frame(step, { ...drag, y: 180 }).valid, true);
    }
  });
}
