const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const source = ["tracks", "game"]
  .map((p) => fs.readFileSync("js/" + p + ".js", "utf8"))
  .join("\n");
vm.runInNewContext(source + "\n" + testRace.toString().slice("function testRace() {".length,-1), {
  console,
  assert,
});
function testRace() {
  const box = { close() {} },
    home = {},
    race = {},
    records = {},
    opt = { track: 0, kind: 0, ai: 1, power: 0, laps: 1, level: 1, collide: 0 };
  function scenery() {}
  function resize() {}
  function wake() {}
  function tone() {}
  function save() {}
  function input() {
    return [0, 0, 0];
  }
  drivers = [{ ready: true, model: 0, color: 0 }];
  let times = [];
  for (let i = 0; i < 10; i++) {
    opt.track = i;
    startRace();
    clock = 0;
    for (let k = 0; k < 120 * 80 && !cars[1].done; k++) tick(1 / 120);
    if (!cars[1].done) throw Error("DNF " + i);
    times.push(+cars[1].done.toFixed(2));
  }
  console.log(times, times.reduce((a, b) => a + b) / 10);

  for (let model = 0; model < 6; model++) {
    const c = { model };
    place(c, 10);
    const step = (frames, a, yaw) => {
      for (let k = 0; k < frames; k++) {
        c.v += a / 120;
        suspension(c, 10, 1 / 120, yaw);
        assert.ok(c.traction >= 0.72 && c.traction <= 1);
      }
    };
    step(100, 160, 0);
    assert.ok(c.pitch > 1);
    step(40, -240, 0);
    assert.ok(c.pitch < 0);
    c.v = 250;
    step(60, 0, 1);
    assert.ok(c.roll > 0);
    step(60, 0, -1);
    assert.ok(c.roll < 0);
    step(300, 0, 0);
    assert.ok(Math.abs(c.pitch) + Math.abs(c.roll) < 0.01);
    place(c, 10, 80);
    step(180, 0, 0);
    assert.ok(c.lift > 0 && c.traction < 1);
    place(c, 10);
    assert.equal(c.lift, 0);
  }
  console.log("Suspensão verificada em seis modelos");
}
