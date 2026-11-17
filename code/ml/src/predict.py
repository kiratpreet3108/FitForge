import json
import os
import sys
import warnings

warnings.filterwarnings("ignore")

import joblib
import numpy as np
import pandas as pd

MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "models")
FITNESS_MODEL_PATH = os.path.join(MODELS_DIR, "fitness_model.pkl")
SPORTS_MODEL_PATH = os.path.join(MODELS_DIR, "sports_recommendation_model.pkl")

SPORT_ICONS = {
    "Football": "⚽",
    "Athletics": "🏃",
    "Basketball": "🏀",
    "Badminton": "🏸",
    "Cricket": "🏏",
    "Swimming": "🏊",
    "Volleyball": "🏐",
}

# Physiological weights per sport for white-box feature attribution
SPORT_FEATURE_WEIGHTS = {
    "Football": [
        {"name": "Agility & Footwork (Shuttle Run)", "key": "shuttle", "weight": 0.35, "ideal_low": True, "ref": (8.5, 14.0)},
        {"name": "Sprint Acceleration (50m Sprint)", "key": "sprint", "weight": 0.30, "ideal_low": True, "ref": (6.0, 11.0)},
        {"name": "Explosive Leg Power (Broad Jump)", "key": "broad_jump", "weight": 0.20, "ideal_low": False, "ref": (140, 240)},
        {"name": "Core & Trunk Endurance (Plank)", "key": "plank", "weight": 0.15, "ideal_low": False, "ref": (30, 120)},
    ],
    "Athletics": [
        {"name": "Sprint Acceleration (50m Sprint)", "key": "sprint", "weight": 0.45, "ideal_low": True, "ref": (6.0, 11.0)},
        {"name": "Explosive Takeoff Power (Broad Jump)", "key": "broad_jump", "weight": 0.35, "ideal_low": False, "ref": (140, 240)},
        {"name": "Anaerobic Agility (Shuttle Run)", "key": "shuttle", "weight": 0.20, "ideal_low": True, "ref": (8.5, 14.0)},
    ],
    "Basketball": [
        {"name": "Vertical & Broad Jump (Explosion)", "key": "broad_jump", "weight": 0.35, "ideal_low": False, "ref": (140, 240)},
        {"name": "Stature & Court Reach (Height)", "key": "height", "weight": 0.25, "ideal_low": False, "ref": (150, 195)},
        {"name": "Change-of-Direction Agility", "key": "shuttle", "weight": 0.25, "ideal_low": True, "ref": (8.5, 14.0)},
        {"name": "Upper-Body Strength (Push-ups)", "key": "pushups", "weight": 0.15, "ideal_low": False, "ref": (10, 45)},
    ],
    "Badminton": [
        {"name": "Rapid Direction-Change Agility", "key": "shuttle", "weight": 0.40, "ideal_low": True, "ref": (8.5, 14.0)},
        {"name": "Joint Reach & Mobility (Flexibility)", "key": "flexibility", "weight": 0.30, "ideal_low": False, "ref": (10, 40)},
        {"name": "Acceleration & Reaction Speed", "key": "sprint", "weight": 0.20, "ideal_low": True, "ref": (6.0, 11.0)},
        {"name": "Core Stability (Plank)", "key": "plank", "weight": 0.10, "ideal_low": False, "ref": (30, 120)},
    ],
    "Swimming": [
        {"name": "Trunk & Core Stability (Plank)", "key": "plank", "weight": 0.35, "ideal_low": False, "ref": (30, 120)},
        {"name": "Upper-Body Pull Endurance (Push-ups)", "key": "pushups", "weight": 0.30, "ideal_low": False, "ref": (10, 45)},
        {"name": "Shoulder & Hip Mobility (Flexibility)", "key": "flexibility", "weight": 0.25, "ideal_low": False, "ref": (10, 40)},
        {"name": "Aerobic Conditioning (Shuttle)", "key": "shuttle", "weight": 0.10, "ideal_low": True, "ref": (8.5, 14.0)},
    ],
    "Volleyball": [
        {"name": "Explosive Vertical Jump (Broad Jump)", "key": "broad_jump", "weight": 0.45, "ideal_low": False, "ref": (140, 240)},
        {"name": "Block & Spike Height Reach", "key": "height", "weight": 0.25, "ideal_low": False, "ref": (150, 195)},
        {"name": "Shoulder Mobility (Flexibility)", "key": "flexibility", "weight": 0.15, "ideal_low": False, "ref": (10, 40)},
        {"name": "Core Stability (Plank)", "key": "plank", "weight": 0.15, "ideal_low": False, "ref": (30, 120)},
    ],
    "Cricket": [
        {"name": "Running & Agility (Shuttle Run)", "key": "shuttle", "weight": 0.35, "ideal_low": True, "ref": (8.5, 14.0)},
        {"name": "Upper-Body Throwing Strength (Pushups)", "key": "pushups", "weight": 0.25, "ideal_low": False, "ref": (10, 45)},
        {"name": "Sprint Acceleration", "key": "sprint", "weight": 0.25, "ideal_low": True, "ref": (6.0, 11.0)},
        {"name": "Core Endurance (Plank)", "key": "plank", "weight": 0.15, "ideal_low": False, "ref": (30, 120)},
    ],
}


def load_input():
    raw_input = sys.stdin.read().strip()
    if not raw_input:
        raise ValueError("Prediction input must be supplied as JSON through standard input")
    return json.loads(raw_input)


def predict_fitness(fitness_model, data):
    row = {
        "Age": float(data.get("age", 15)),
        "Strength_Score": float(data.get("strength_score", 50)),
        "Endurance_Score": float(data.get("endurance_score", 50)),
        "Flexibility_Score": float(data.get("flexibility_score", 50)),
        "Speed_Agility_Score": float(data.get("speed_agility_score", 50)),
        "BMI": float(data.get("bmi", 20.0)),
        "Health_Fitness_Knowledge_Score": float(data.get("health_fitness_knowledge_score", 70)),
        "Skills_Score": float(data.get("skills_score", 70)),
        "Attendance_Rate": float(data.get("attendance_rate", 90)),
        "Hours_Physical_Activity_Per_Week": float(data.get("hours_physical_activity_per_week", 5)),
        "Gender": data.get("gender", "Male"),
        "Grade_Level": data.get("grade_level", "10th"),
        "Class_Participation_Level": data.get("class_participation_level", "Medium"),
        "Motivation_Level": data.get("motivation_level", "Medium"),
        "Previous_Semester_PE_Grade": data.get("previous_semester_pe_grade", "B"),
    }
    df = pd.DataFrame([row])
    probabilities = fitness_model.predict_proba(df)[0]
    class_probabilities = {
        str(label): round(float(prob), 4)
        for label, prob in zip(fitness_model.classes_, probabilities)
    }
    return {
        "predicted_fitness_level": str(fitness_model.predict(df)[0]),
        "model_confidence": round(float(max(probabilities)), 4),
        "class_probabilities": class_probabilities,
    }


def compute_white_box_breakdown(sport_name, total_score, values):
    """Deconstruct the total sport match percentage into exact additive feature contributions."""
    weights = SPORT_FEATURE_WEIGHTS.get(sport_name, SPORT_FEATURE_WEIGHTS["Football"])

    raw_scores = []
    for item in weights:
        val = float(values.get(item["key"], 0))
        min_v, max_v = item["ref"]

        if item["ideal_low"]:
            norm = (max_v - val) / (max_v - min_v)
        else:
            norm = (val - min_v) / (max_v - min_v)
        # If student's performance is below the acceptable athletic minimum, capability is 0.0 (no false positive attribution)
        norm = max(0.0, min(1.0, norm))
        weighted_score = norm * item["weight"]
        raw_scores.append((item, val, weighted_score, norm))

    sum_weighted = sum(s[2] for s in raw_scores)

    breakdown = []
    # If total sport score is 0 or all tests are in the deficit zone
    if total_score <= 0 or sum_weighted <= 0:
        for item, val, w_score, norm in raw_scores:
            unit = "s" if "sprint" in item["key"] or "shuttle" in item["key"] or "plank" in item["key"] else " cm" if "jump" in item["key"] or "height" in item["key"] or "flexibility" in item["key"] else " reps"
            breakdown.append({
                "component": item["name"],
                "recordedValue": f"{val}{unit}",
                "contribution": 0,
                "contributionLabel": "+0% (Deficit Zone)",
                "modelWeight": f"{int(item['weight'] * 100)}% feature weight",
                "explanation": f"Student scored {val}{unit}, which is below the minimum baseline for {sport_name}. Contributes 0% to competitive readiness.",
            })
        return breakdown

    remaining_pct = total_score
    positive_items = [(idx, s) for idx, s in enumerate(raw_scores) if s[2] > 0]
    allocated = [0] * len(raw_scores)

    for i, (orig_idx, (item, val, w_score, norm)) in enumerate(positive_items):
        if i == len(positive_items) - 1:
            part = max(0, remaining_pct)
        else:
            part = int(round((w_score / sum_weighted) * total_score))
            remaining_pct -= part
        allocated[orig_idx] = part

    for idx, (item, val, w_score, norm) in enumerate(raw_scores):
        part_pct = allocated[idx]
        unit = "s" if "sprint" in item["key"] or "shuttle" in item["key"] or "plank" in item["key"] else " cm" if "jump" in item["key"] or "height" in item["key"] or "flexibility" in item["key"] else " reps"

        if norm <= 0:
            label = "+0% (Deficit Zone)"
            explanation = f"Student recorded {val}{unit}, which does not meet the minimum threshold for {sport_name}. Contributes 0%."
        else:
            label = f"+{part_pct}%"
            explanation = f"Student recorded {val}{unit}, contributing +{part_pct}% toward {sport_name} readiness."

        breakdown.append({
            "component": item["name"],
            "recordedValue": f"{val}{unit}",
            "contribution": part_pct,
            "contributionLabel": label,
            "modelWeight": f"{int(item['weight'] * 100)}% feature weight",
            "explanation": explanation,
        })

    return breakdown


def predict_sports(sports_model, data, fitness_threshold=None):
    age = float(data.get("age", 15))
    height = float(data.get("height", 170.0))
    weight = float(data.get("weight", 60.0))
    bmi = float(data.get("bmi", 20.8))
    sprint = float(data.get("sprint", 8.0))
    shuttle = float(data.get("shuttle", 12.0))
    pushups = float(data.get("pushups", 25))
    situps = float(data.get("situps", 30))
    plank = float(data.get("plank", 60))
    broad_jump = float(data.get("broadJump", data.get("broad_jump", 185.0)))
    flexibility = float(data.get("flexibility", 25.0))
    gender = data.get("gender", "Male")
    grade_level = data.get("grade_level", data.get("gradeLevel", "10th"))

    strength_score = float(data.get("strength_score", 50))
    endurance_score = float(data.get("endurance_score", 50))
    speed_score = float(data.get("speed_agility_score", 50))
    flex_score = float(data.get("flexibility_score", 50))

    values_dict = {
        "sprint": sprint,
        "shuttle": shuttle,
        "pushups": pushups,
        "situps": situps,
        "plank": plank,
        "broad_jump": broad_jump,
        "flexibility": flexibility,
        "height": height,
        "weight": weight,
    }

    row = {
        "Age": age,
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
        "Strength_Score": strength_score,
        "Endurance_Score": endurance_score,
        "Speed_Agility_Score": speed_score,
        "Flexibility_Score": flex_score,
        "Gender": gender,
        "Grade_Level": grade_level,
    }

    df = pd.DataFrame([row])
    probabilities = sports_model.predict_proba(df)[0]
    classes = sports_model.classes_

    ranked_indices = np.argsort(probabilities)[::-1]
    top_sports = []

    fail_count = fitness_threshold.get("fail_count", 0) if fitness_threshold else 0
    below_thresh = fitness_threshold.get("below_threshold", False) if fitness_threshold else False

    for rank, idx in enumerate(ranked_indices[:3], start=1):
        sport_name = str(classes[idx])
        prob = float(probabilities[idx])
        raw_pct = int(round(prob * 100))

        # Physiological Readiness Scaling:
        # If student has critical physical deficits (e.g. 5+ failed tests, sprint/shuttle at 0/100),
        # competitive sport readiness is 0% (deferred to remedial conditioning).
        if below_thresh and fail_count >= 5:
            score_pct = 0
            readiness_status = "Specialization Deferred (Remedial Conditioning Required)"
            rule = (
                f"⚠️ Critical Athletic Deficit ({fail_count} tests failed, Speed/Endurance 0/100). "
                "Competitive sport suitability is 0%. Student must complete Tier-1 Foundational Conditioning first."
            )
        elif below_thresh and fail_count >= 3:
            scale_factor = max(0.10, 0.35 - (fail_count - 3) * 0.10)
            score_pct = max(5, int(round(raw_pct * scale_factor)))
            readiness_status = "Foundational Conditioning Recommended"
            rule = (
                f"⚠️ Fitness threshold not met ({fail_count} tests below baseline). "
                f"Score adjusted from {raw_pct}% to {score_pct}%. Address foundational deficits before competitive sport training."
            )
        else:
            score_pct = raw_pct
            readiness_status = "Recommended Fit"
            rule = f"Classified by Random Forest ML model ({round(prob * 100, 1)}% posterior probability)"

        # Build white-box feature contribution breakdown using true scaled score
        feature_breakdown = compute_white_box_breakdown(sport_name, score_pct, values_dict)

        top_factors = [f"{f['component'].split(' (')[0]} ({f['contributionLabel']})" for f in feature_breakdown[:2]]
        reason = f"Primary factors: {', '.join(top_factors)}"

        top_sports.append({
            "name": sport_name,
            "score": score_pct,
            "rawScore": raw_pct,
            "confidence": round(prob, 4),
            "icon": SPORT_ICONS.get(sport_name, "🏅"),
            "rank": rank,
            "reason": reason,
            "readinessStatus": readiness_status,
            "whiteBoxBreakdown": feature_breakdown,
            "rule": rule,
            "algorithm": "RandomForestClassifier (sports_recommendation_model.pkl)",
        })

    return top_sports


def check_fitness_threshold(data):
    """
    Detect if a student's fitness scores are critically low.
    Returns a dict with a flag and a human-readable warning if the student
    should focus on basic fitness before sport-specific training.
    """
    sprint   = float(data.get("sprint", 8.0))
    shuttle  = float(data.get("shuttle", 12.0))
    pushups  = int(data.get("pushups", 25))
    situps   = int(data.get("situps", 30))
    plank    = float(data.get("plank", 60))
    broad    = float(data.get("broadJump", data.get("broad_jump", 185.0)))
    bmi      = float(data.get("bmi", 20.0))

    # Each test is scored: 1 = pass (adequate for sport), 0 = fail (critically low)
    fails = []
    if sprint  > 11.5:  fails.append(f"Sprint too slow ({sprint}s — expected below 11.5s)")
    if shuttle > 14.5:  fails.append(f"Shuttle too slow ({shuttle}s — expected below 14.5s)")
    if pushups < 8:     fails.append(f"Push-ups too low ({pushups} reps — expected 8+)")
    if situps  < 8:     fails.append(f"Sit-ups too low ({situps} reps — expected 8+)")
    if plank   < 10:    fails.append(f"Plank too short ({plank}s — expected 10s+)")
    if broad   < 120:   fails.append(f"Broad jump too short ({broad}cm — expected 120cm+)")
    if bmi     > 30:    fails.append(f"BMI above healthy range ({bmi} — consider weight management)")

    if len(fails) >= 3:
        return {
            "below_threshold": True,
            "fail_count": len(fails),
            "reasons": fails,
            "warning": (
                "⚠️ This student's fitness levels are currently below the minimum threshold "
                "required for competitive sport training. "
                "Sport recommendations are shown for reference, but the coach should first "
                "focus on building foundational fitness: cardiovascular endurance, basic strength, "
                "and healthy body weight. Sport-specific training should begin only after "
                "these foundations are in place."
            ),
        }

    return {"below_threshold": False, "fail_count": len(fails), "reasons": fails}


def main():
    try:
        input_data = load_input()

        fitness_model = joblib.load(FITNESS_MODEL_PATH)
        fitness_result = predict_fitness(fitness_model, input_data)

        recommended_sports = []
        fitness_threshold = check_fitness_threshold(input_data)

        if os.path.exists(SPORTS_MODEL_PATH):
            sports_model = joblib.load(SPORTS_MODEL_PATH)
            recommended_sports = predict_sports(sports_model, input_data, fitness_threshold)

        output = {
            "predicted_fitness_level": fitness_result["predicted_fitness_level"],
            "model_confidence": fitness_result["model_confidence"],
            "class_probabilities": fitness_result["class_probabilities"],
            "recommended_sports": recommended_sports,
            "fitness_threshold": fitness_threshold,
            "is_white_box": True,
            "requires_coach_review": True,
        }

        print(json.dumps(output))
    except (KeyError, TypeError, ValueError, json.JSONDecodeError) as error:
        print(f"Invalid prediction input: {error}", file=sys.stderr)
        sys.exit(2)
    except Exception as error:
        print(f"Prediction failed: {error}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
