// One deterministic combat clock shared by the browser and the Node tests.
(function (root) {
  function replay(events, config) {
    if (!Array.isArray(events) || !events.length || events.length > 5000)
      throw Error("Provide between 1 and 5,000 actions.");
    const ready = new Map();
    let energy = 100, last = 0, damage = 0, casts = 0;
    const steps = events.map((event, i) => {
      const {second, skill} = event || {};
      if (!Number.isInteger(second) || second < last || second > 3600 ||
          !["burst", "dash"].includes(skill)) throw Error("Check action " + (i + 1));
      const {cost, delay, power} = config[skill];
      energy = Math.min(100, energy + (second - last) * config.regen);
      last = second;
      const before = energy;
      const wait = (ready.get(skill) || 0) - second;
      let status = "cast";
      if (wait > 0) status = "wait " + wait + "s";
      else if (energy < cost) status = "short " + (cost - energy);
      else {
        casts++;
        energy -= cost;
        damage += power;
        ready.set(skill, second + delay);
      }
      return {second, skill, before, energy, status, damage};
    });
    return {steps, casts, damage};
  }
  const base = {regen:10, dash:{cost:30, delay:2, power:45}, burst:{cost:80, delay:5, power:160}};
  if (typeof module !== "undefined") module.exports = {replay, base};
  else root.combat = {replay, base};
})(globalThis);
