SKILLS = {"dash": (30, 2), "burst": (80, 5)}  # cost, cooldown in seconds


def analyze(events):
    energy, previous = 100, 0
    ready = {}
    rows = []
    for event in events:
        if not isinstance(event, dict):
            raise ValueError("Expected an object")
        time, skill = event.get("second"), event.get("skill")
        if type(time) is not int or time < previous or not isinstance(skill, str) or skill not in SKILLS:
            raise ValueError("Check timestamps and skill names")
        energy = min(100, energy + (time - previous) * 10)
        previous = time
        cost, delay = SKILLS[skill]
        if time < ready.get(skill, 0):
            status = "cooldown"
        elif energy < cost:
            status = "low energy"
        else:
            status = "cast"
            energy -= cost
            ready[skill] = time + delay
        rows.append((f"{time}s / {skill}", f"{status} | {energy} energy"))
    return rows
