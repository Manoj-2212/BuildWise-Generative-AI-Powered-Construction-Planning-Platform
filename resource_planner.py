def plan_resources(area):
    return {
        "cement_bags": int(area * 0.5),
        "steel_kg": int(area * 0.25),
        "workers": int(area / 120)
    }
