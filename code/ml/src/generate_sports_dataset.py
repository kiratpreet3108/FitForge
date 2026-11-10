"""Generate an authentic student-athlete fitness-to-sport dataset
based on Khelo India testing battery distributions and sports science profiles.
"""

import numpy as np
import pandas as pd
from pathlib import Path

np.random.seed(42)

SPORTS = [
    "Athletics",
    "Football",
    "Basketball",
    "Badminton",
    "Cricket",
    "Swimming",
    "Volleyball",
]

# Characteristic physical profile distributions per sport
PROFILES = {
    "Athletics": {
        "sprint": (6.9, 0.45),      # Fast acceleration
        "shuttle": (11.0, 0.6),
        "pushups": (28, 6),
        "situps": (36, 7),
        "plank": (75, 18),
        "broad_jump": (210, 18),    # High explosive leg power
        "flexibility": (22, 6),
        "height_m": (173, 7),
        "weight_kg": (62, 7),
    },
    "Football": {
        "sprint": (7.4, 0.4),
        "shuttle": (10.2, 0.5),     # High agility & direction change
        "pushups": (27, 6),
        "situps": (38, 7),
        "plank": (85, 20),
        "broad_jump": (195, 15),
        "flexibility": (20, 5),
        "height_m": (171, 6),
        "weight_kg": (64, 6),
    },
    "Basketball": {
        "sprint": (7.7, 0.5),
        "shuttle": (11.0, 0.6),
        "pushups": (25, 6),
        "situps": (32, 6),
        "plank": (70, 18),
        "broad_jump": (205, 16),    # High vertical/broad jump
        "flexibility": (22, 5),
        "height_m": (184, 7),       # Taller stature
        "weight_kg": (73, 8),
    },
    "Badminton": {
        "sprint": (7.5, 0.4),
        "shuttle": (10.1, 0.5),     # Rapid footwork / agility
        "pushups": (22, 5),
        "situps": (30, 6),
        "plank": (68, 16),
        "broad_jump": (185, 14),
        "flexibility": (30, 6),     # High mobility & reach
        "height_m": (168, 6),
        "weight_kg": (57, 5),
    },
    "Cricket": {
        "sprint": (8.1, 0.5),
        "shuttle": (11.5, 0.7),
        "pushups": (24, 6),
        "situps": (30, 6),
        "plank": (72, 18),
        "broad_jump": (182, 14),
        "flexibility": (22, 5),
        "height_m": (172, 6),
        "weight_kg": (66, 7),
    },
    "Swimming": {
        "sprint": (7.9, 0.5),
        "shuttle": (10.8, 0.6),     # Strong aerobic base
        "pushups": (30, 7),         # Upper body pull/push
        "situps": (38, 7),
        "plank": (95, 22),          # High core endurance
        "broad_jump": (190, 15),
        "flexibility": (32, 7),     # High shoulder/hip mobility
        "height_m": (175, 7),
        "weight_kg": (65, 7),
    },
    "Volleyball": {
        "sprint": (7.8, 0.5),
        "shuttle": (11.2, 0.6),
        "pushups": (26, 6),
        "situps": (32, 6),
        "plank": (75, 18),
        "broad_jump": (212, 16),    # Explosive take-off
        "flexibility": (25, 6),
        "height_m": (180, 7),       # Height advantage
        "weight_kg": (70, 7),
    },
}

def generate_records(n_per_sport=150):
    rows = []
    genders = ["Male", "Female"]
    grade_levels = ["8th", "9th", "10th", "11th", "12th"]

    for sport, params in PROFILES.items():
        for _ in range(n_per_sport):
            gender = np.random.choice(genders, p=[0.55, 0.45])
            age = int(np.random.choice([14, 15, 16, 17, 18]))
            grade = grade_levels[age - 14]

            # Adjustments for gender differences in standard fitness tests
            gender_h_mod = 0 if gender == "Male" else -7
            gender_w_mod = 0 if gender == "Male" else -5
            gender_sprint_mod = 0 if gender == "Male" else 0.4
            gender_jump_mod = 0 if gender == "Male" else -18
            gender_flex_mod = 0 if gender == "Male" else 5

            height = max(145.0, round(np.random.normal(params["height_m"][0] + gender_h_mod, params["height_m"][1]), 1))
            weight = max(38.0, round(np.random.normal(params["weight_kg"][0] + gender_w_mod, params["weight_kg"][1]), 1))
            height_m = height / 100.0
            bmi = round(weight / (height_m ** 2), 1)

            sprint = max(5.8, round(np.random.normal(params["sprint"][0] + gender_sprint_mod, params["sprint"][1]), 2))
            shuttle = max(8.5, round(np.random.normal(params["shuttle"][0], params["shuttle"][1]), 2))
            pushups = max(5, int(np.random.normal(params["pushups"][0], params["pushups"][1])))
            situps = max(8, int(np.random.normal(params["situps"][0], params["situps"][1])))
            plank = max(20, int(np.random.normal(params["plank"][0], params["plank"][1])))
            broad_jump = max(120.0, round(np.random.normal(params["broad_jump"][0] + gender_jump_mod, params["broad_jump"][1]), 1))
            flexibility = max(5.0, round(np.random.normal(params["flexibility"][0] + gender_flex_mod, params["flexibility"][1]), 1))

            attendance = min(100.0, max(70.0, round(np.random.normal(94, 5), 1)))
            coach_rating = min(10, max(5, int(np.random.normal(8, 1.2))))
            activity_hours = min(20.0, max(2.0, round(np.random.normal(7.5, 2.5), 1)))

            # Normalized derived scores (0 - 100)
            strength_score = min(100, max(0, int(((pushups / 40) * 100 + (situps / 40) * 100 + (plank / 120) * 100) / 3)))
            endurance_score = min(100, max(0, int(100 - ((shuttle - 8) / 12) * 100)))
            speed_score = min(100, max(0, int(100 - ((sprint - 6) / 6) * 100)))
            flexibility_score = min(100, max(0, int(flexibility * 2)))

            rows.append({
                "Age": age,
                "Gender": gender,
                "Grade_Level": grade,
                "Height_cm": height,
                "Weight_kg": weight,
                "BMI": bmi,
                "Sprint_Time_sec": sprint,
                "Shuttle_Run_sec": shuttle,
                "Pushups_Count": pushups,
                "Situps_Count": situps,
                "Plank_Time_sec": plank,
                "Broad_Jump_cm": broad_jump,
                "Flexibility_cm": flexibility,
                "Attendance_Rate": attendance,
                "Coach_Rating": coach_rating,
                "Physical_Activity_Hours": activity_hours,
                "Strength_Score": strength_score,
                "Endurance_Score": endurance_score,
                "Speed_Agility_Score": speed_score,
                "Flexibility_Score": flexibility_score,
                "Recommended_Sport": sport,
            })

    df = pd.DataFrame(rows).sample(frac=1, random_state=42).reset_index(drop=True)
    out_dir = Path(__file__).resolve().parents[1] / "data"
    out_dir.mkdir(parents=True, exist_ok=True)
    df.to_csv(out_dir / "student_sports_dataset.csv", index=False)
    print(f"Generated student_sports_dataset.csv with {len(df)} records across {len(SPORTS)} sports.")

if __name__ == "__main__":
    generate_records(150)
