"""Train and evaluate multi-class machine learning models for sports talent recommendation.
Compares Random Forest, k-Nearest Neighbors, and Decision Tree on the sports dataset.
"""

import json
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
)
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeClassifier

ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "data" / "student_sports_dataset.csv"
MODEL_PATH = ROOT / "models" / "sports_recommendation_model.pkl"
REPORT_PATH = ROOT / "reports" / "sports_model_evaluation.json"
CONFUSION_PATH = ROOT / "reports" / "sports_model_confusion_matrix.csv"

NUMERIC_FEATURES = [
    "Age",
    "Height_cm",
    "Weight_kg",
    "BMI",
    "Sprint_Time_sec",
    "Shuttle_Run_sec",
    "Pushups_Count",
    "Situps_Count",
    "Plank_Time_sec",
    "Broad_Jump_cm",
    "Flexibility_cm",
    "Strength_Score",
    "Endurance_Score",
    "Speed_Agility_Score",
    "Flexibility_Score",
]

CATEGORICAL_FEATURES = ["Gender", "Grade_Level"]
TARGET = "Recommended_Sport"


def load_dataset():
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Dataset not found at {DATA_PATH}")
    return pd.read_csv(DATA_PATH)


def build_preprocessor():
    numeric_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="median")),
        ("scaler", StandardScaler()),
    ])
    categorical_pipe = Pipeline([
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("onehot", OneHotEncoder(handle_unknown="ignore")),
    ])
    return ColumnTransformer([
        ("num", numeric_pipe, NUMERIC_FEATURES),
        ("cat", categorical_pipe, CATEGORICAL_FEATURES),
    ])


def main():
    print(f"Loading dataset from {DATA_PATH}...")
    df = load_dataset()
    X = df[NUMERIC_FEATURES + CATEGORICAL_FEATURES]
    y = df[TARGET]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    preprocessor = build_preprocessor()

    candidates = {
        "random_forest": Pipeline([
            ("preprocessor", preprocessor),
            ("clf", RandomForestClassifier(n_estimators=300, max_depth=12, min_samples_split=4, random_state=42)),
        ]),
        "k_nearest_neighbors": Pipeline([
            ("preprocessor", preprocessor),
            ("clf", KNeighborsClassifier(n_neighbors=7, weights="distance")),
        ]),
        "decision_tree": Pipeline([
            ("preprocessor", preprocessor),
            ("clf", DecisionTreeClassifier(max_depth=8, min_samples_leaf=5, random_state=42)),
        ]),
    }

    results = {}
    best_name = None
    best_score = -1.0
    best_pipeline = None

    print("\n--- Model Comparison & Cross-Validation ---")
    for name, pipeline in candidates.items():
        cv_scores = cross_val_score(pipeline, X_train, y_train, cv=5, scoring="accuracy")
        pipeline.fit(X_train, y_train)
        y_pred = pipeline.predict(X_test)
        test_acc = accuracy_score(y_test, y_pred)
        macro_f1 = f1_score(y_test, y_pred, average="macro")

        print(f"[{name.upper()}] 5-Fold CV Acc: {cv_scores.mean():.4f} (+/- {cv_scores.std():.4f}) | Holdout Acc: {test_acc:.4f} | Macro F1: {macro_f1:.4f}")

        results[name] = {
            "cv_accuracy_mean": round(float(cv_scores.mean()), 4),
            "cv_accuracy_std": round(float(cv_scores.std()), 4),
            "test_accuracy": round(float(test_acc), 4),
            "test_macro_f1": round(float(macro_f1), 4),
        }

        if macro_f1 > best_score:
            best_score = macro_f1
            best_name = name
            best_pipeline = pipeline

    print(f"\nWinning Algorithm: {best_name.upper()} (F1: {best_score:.4f})")

    # Final evaluation on held-out test set
    y_pred = best_pipeline.predict(X_test)
    report_dict = classification_report(y_test, y_pred, output_dict=True)
    classes = sorted(list(y.unique()))
    cm = confusion_matrix(y_test, y_pred, labels=classes)

    # Save artifacts
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(best_pipeline, MODEL_PATH)
    print(f"Saved trained sports recommendation model to: {MODEL_PATH}")

    # Save confusion matrix
    cm_df = pd.DataFrame(cm, index=classes, columns=classes)
    CONFUSION_PATH.parent.mkdir(parents=True, exist_ok=True)
    cm_df.to_csv(CONFUSION_PATH)

    # Save evaluation summary
    evaluation = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "selected_algorithm": best_name,
        "candidate_comparison": results,
        "test_accuracy": round(float(accuracy_score(y_test, y_pred)), 4),
        "test_macro_f1": round(float(best_score), 4),
        "classes": classes,
        "classification_report": report_dict,
        "features": {
            "numeric": NUMERIC_FEATURES,
            "categorical": CATEGORICAL_FEATURES,
        },
    }
    with open(REPORT_PATH, "w", encoding="utf-8") as f:
        json.dump(evaluation, f, indent=2)
    print(f"Saved evaluation report to: {REPORT_PATH}")


if __name__ == "__main__":
    main()
