from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import math

app = FastAPI()

# Enable CORS (fixes fetch errors)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ProjectInput(BaseModel):
    area: int
    floors: int
    material_quality: int
    labor_hours: int


@app.post("/plan")
def generate_plan(data: ProjectInput):

    # -------- COST CALCULATION (REALISTIC FORMULA) --------
    base_cost = data.area * 1500
    floor_cost = data.floors * 75000
    quality_multiplier = 1 + (data.material_quality * 0.1)
    labor_cost = data.labor_hours * 200

    estimated_cost = int((base_cost + floor_cost + labor_cost) * quality_multiplier)
    estimated_cost = max(estimated_cost, 100000)

    # -------- WORKFORCE --------
    workers = max(5, int(data.labor_hours / 40))

    # -------- DURATION --------
    base_days = data.area / 40
    floor_impact = data.floors * 6
    labor_factor = max(1, 500 / max(data.labor_hours, 1))

    total_duration = int((base_days + floor_impact) / labor_factor)
    total_duration = max(total_duration, 20)

    foundation_days = int(total_duration * 0.25)
    structure_days = int(total_duration * 0.45)
    finishing_days = total_duration - (foundation_days + structure_days)

    schedule = {
        "Foundation": {"start": 1, "end": foundation_days},
        "Structure": {"start": foundation_days, "end": foundation_days + structure_days},
        "Finishing": {"start": foundation_days + structure_days, "end": total_duration}
    }

    resources = {
        "cement_bags": int(data.area * 0.5),
        "steel_kg": int(data.area * 0.3),
        "workers": workers
    }

    # -------- PROGRESS S-CURVE --------
    weeks = math.ceil(total_duration / 7)
    progress_curve = []

    for week in range(1, weeks + 1):
        progress = int(100 / (1 + math.exp(-0.6 * (week - weeks / 2))))
        progress_curve.append({
            "week": week,
            "progress": min(progress, 100)
        })

    return {
        "estimated_cost": estimated_cost,
        "schedule": schedule,
        "resources": resources,
        "total_duration": total_duration,
        "progress_curve": progress_curve
    }
