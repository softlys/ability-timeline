# Ability Timeline

Compare two combat balance patches against the same recorded inputs. See which casts change, how much damage changes and when the player runs out of energy. No installation, server or tracking.

![Comparison of baseline and proposed rules](preview.png)

## Try a balance change

1. Open index.html in Chrome or Firefox. The built-in encounter starts with two simultaneous inputs.
2. Select **Match baseline**. Damage delta should be zero. Increase regeneration and tick **Changed decisions only** to locate the first divergence.
3. Import sample.json or a JSON array from a playtest. **Export CSV** includes all attempts and cumulative damage for both builds, even if the table is filtered.

Input example: `[{"second":0,"skill":"burst"},{"second":0,"skill":"dash"}]`. Use 1–5,000 actions, up to 1 MB. Seconds must be nondecreasing integers from 0 to 3600. The order of ties matters.

## Rules and interpretation

[engine.js](engine.js) runs each trace twice. Regeneration is capped at 100. A cooldown check precedes the energy check. Only successful casts spend energy and start a cooldown. A cast at the exact end of a cooldown succeeds if there is enough energy. Dash and burst deal 45 and 160 damage. In the example the baseline burst leaves 20 energy, so dash is short by 10.

[ui.js](ui.js) draws energy by **input index**, not elapsed time. The table gives timestamps. The model assumes every cast hits. It measures the effect of changing rules under fixed inputs, not how players would adapt.

## Tests and previous CLI

Run `node --test engine.test.js` with Node 22+ for the browser engine. The original Python 3.10+ CLI still produces a baseline energy report with `python report.py sample.json` and has its own check via `python -m unittest`. It does not calculate damage.
