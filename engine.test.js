const test = require("node:test");
const assert = require("node:assert/strict");
const {base, replay} = require("./engine");
const dash = second => ({second, skill:"dash"});
const burst = second => ({second, skill:"burst"});
test("ties keep order and a rejected input spends nothing", () => {
  const {steps, damage} = replay([burst(0),dash(0),dash(1)], base);
  assert.deepEqual(steps.map(s=>s.energy), [20,20,0]);
  assert.equal(damage,205);
});
test("cooldown boundary, cap and rejection", () => {
  const r = replay([dash(0),dash(1),dash(2),dash(200)],base);
  assert.deepEqual(r.steps.map(s=>s.energy),[70,80,60,70]);
  assert.equal(r.steps[1].status,"wait 1s");
});
test("changing regen alters the same replay without changing baseline", () => {
  const trace = [burst(0),burst(5)];
  assert.equal(replay(trace,{...base,regen:12}).casts,2);
  assert.equal(replay(trace,base).casts,1);
});
test("invalid traces",()=>{
  for (const trace of [[],[dash(2),dash(1)],[dash(-1)],[null],[{second:0,skill:"other"}]])
    assert.throws(()=>replay(trace,base));
});
