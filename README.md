# Ability Timeline

Replay combat inputs against cooldowns and a shared energy pool. Runs locally with Python 3.10+ and the standard library.

![Sample report](preview.png)

## Run from the repository root

```sh
python -m unittest
python report.py sample.json
```

Open report.html in a browser. Each successful run replaces that file. Substitute your own UTF-8 JSON path for sample.json.

## Input

Each array entry supplies second (non-negative integer) and skill (burst or dash). Use chronological order. Ties follow array order.

## How the code works

[report.py](report.py) parses the file and passes the array to analyze in [model.py](model.py). Invalid input stops the run before writing. A previous report may still exist.

Start with 100 energy. Restore 10 per second up to 100. Dash costs 30 with a two-second cooldown. Burst costs 80 with five seconds. Check cooldown before energy. Only accepted actions spend energy and start a timer. Edit SKILLS in model.py to compare tuning changes.

## Reading the sample

Burst leaves 20 energy. Dash fails immediately but succeeds one second later. The next dash hits cooldown. This offline model ignores animation locks and network latency.

## Testing

[test_model.py](test_model.py) checks the rules directly without opening a browser. The generated report is static and contains no scripts.
