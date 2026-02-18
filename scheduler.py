def generate_schedule(floors):
    phases = ["Foundation","Structure","Roofing","Finishing"]
    schedule = {}

    day = 1
    for phase in phases:
        duration = floors * 4
        schedule[phase] = {
            "start": day,
            "end": day + duration
        }
        day += duration

    return schedule
