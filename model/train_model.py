"""
Smartphone Addiction Predictor - ML Training Script
Uses synthetic dataset modeled after Kaggle Screen Time Analysis Dataset
Trains RandomForest + LogisticRegression, picks best, saves with joblib
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import (
    accuracy_score, classification_report, confusion_matrix
)
import joblib
import json
import os

# ── Paths ──────────────────────────────────────────────────────────────────
MODEL_DIR = os.path.dirname(__file__)
MODEL_PATH = os.path.join(MODEL_DIR, "addiction_model.pkl")
SCALER_PATH = os.path.join(MODEL_DIR, "scaler.pkl")
LABEL_ENC_PATH = os.path.join(MODEL_DIR, "label_encoder.pkl")
FEATURES_PATH = os.path.join(MODEL_DIR, "feature_names.json")

# ── Synthetic Dataset Generator ────────────────────────────────────────────
def generate_dataset(n_samples: int = 3000) -> pd.DataFrame:
    """
    Generate a realistic synthetic dataset when Kaggle CSV is not present.
    Feature distributions are calibrated so all three classes are learnable.
    """
    np.random.seed(42)
    records = []

    age_groups = ["Teen", "Young Adult", "Adult", "Middle-aged"]
    age_weights = [0.20, 0.35, 0.30, 0.15]

    for _ in range(n_samples):
        age_group = np.random.choice(age_groups, p=age_weights)

        # Base addiction level drives correlated feature values
        addiction_roll = np.random.random()
        if addiction_roll < 0.33:
            label = "Low"
            screen_time      = np.random.uniform(1, 4)
            social_media     = np.random.uniform(0.5, 2)
            gaming           = np.random.uniform(0, 1)
            productivity     = np.random.uniform(1, 3)
            sleep_duration   = np.random.uniform(6.5, 9)
            notifications    = int(np.random.uniform(10, 50))
            phone_pickups    = int(np.random.uniform(5, 25))
        elif addiction_roll < 0.66:
            label = "Moderate"
            screen_time      = np.random.uniform(4, 7)
            social_media     = np.random.uniform(2, 4)
            gaming           = np.random.uniform(0.5, 2)
            productivity     = np.random.uniform(0.5, 2)
            sleep_duration   = np.random.uniform(5, 7)
            notifications    = int(np.random.uniform(50, 120))
            phone_pickups    = int(np.random.uniform(25, 60))
        else:
            label = "High"
            screen_time      = np.random.uniform(7, 14)
            social_media     = np.random.uniform(4, 8)
            gaming           = np.random.uniform(2, 5)
            productivity     = np.random.uniform(0, 1)
            sleep_duration   = np.random.uniform(3, 6)
            notifications    = int(np.random.uniform(120, 300))
            phone_pickups    = int(np.random.uniform(60, 150))

        # Add mild noise
        screen_time   = max(0.5, screen_time   + np.random.normal(0, 0.3))
        social_media  = max(0,   social_media  + np.random.normal(0, 0.2))
        gaming        = max(0,   gaming        + np.random.normal(0, 0.15))
        productivity  = max(0,   productivity  + np.random.normal(0, 0.2))
        sleep_duration= max(2,   sleep_duration+ np.random.normal(0, 0.3))

        records.append({
            "screen_time": round(screen_time, 2),
            "social_media_usage": round(social_media, 2),
            "gaming_hours": round(gaming, 2),
            "productivity_app_usage": round(productivity, 2),
            "sleep_duration": round(sleep_duration, 2),
            "notifications": notifications,
            "phone_pickups": phone_pickups,
            "age_group": age_group,
            "addiction_level": label,
        })

    return pd.DataFrame(records)


# ── Data Loading ───────────────────────────────────────────────────────────
def load_dataset() -> pd.DataFrame:
    csv_path = os.path.join(
        os.path.dirname(MODEL_DIR), "dataset", "screen_time.csv"
    )
    if os.path.exists(csv_path):
        print(f"[INFO] Loading real dataset from {csv_path}")
        df = pd.read_csv(csv_path)
        # Rename Kaggle columns to our standard names if needed
        rename_map = {
            "Screen Time (hours/day)": "screen_time",
            "Social Media Usage (hours/day)": "social_media_usage",
            "Gaming (hours/day)": "gaming_hours",
            "Productivity Apps (hours/day)": "productivity_app_usage",
            "Sleep Duration (hours)": "sleep_duration",
            "Notifications Received": "notifications",
            "Phone Pickups": "phone_pickups",
            "Age Group": "age_group",
            "Addiction Level": "addiction_level",
        }
        df.rename(columns={k: v for k, v in rename_map.items() if k in df.columns},
                  inplace=True)
    else:
        print("[INFO] Kaggle CSV not found → using synthetic dataset")
        df = generate_dataset()
    return df


# ── Preprocessing ──────────────────────────────────────────────────────────
FEATURE_COLS = [
    "screen_time", "social_media_usage", "gaming_hours",
    "productivity_app_usage", "sleep_duration",
    "notifications", "phone_pickups", "age_group_encoded",
]

def preprocess(df: pd.DataFrame):
    df = df.copy()

    # Drop rows with nulls in key columns
    required = [
        "screen_time", "social_media_usage", "gaming_hours",
        "productivity_app_usage", "sleep_duration",
        "notifications", "phone_pickups", "age_group", "addiction_level",
    ]
    df.dropna(subset=required, inplace=True)

    # Fill any remaining numerics with median
    num_cols = [
        "screen_time", "social_media_usage", "gaming_hours",
        "productivity_app_usage", "sleep_duration",
        "notifications", "phone_pickups",
    ]
    for col in num_cols:
        df[col] = df[col].fillna(df[col].median())

    # Encode age_group
    age_map = {"Teen": 0, "Young Adult": 1, "Adult": 2, "Middle-aged": 3}
    df["age_group_encoded"] = (
        df["age_group"].map(age_map).fillna(1).astype(int)
    )

    # Encode target
    le = LabelEncoder()
    df["label"] = le.fit_transform(df["addiction_level"])   # High=0, Low=1, Moderate=2

    X = df[FEATURE_COLS].values
    y = df["label"].values
    return X, y, le


# ── Training ───────────────────────────────────────────────────────────────
def train():
    print("=" * 60)
    print("  Smartphone Addiction Predictor – Model Training")
    print("=" * 60)

    df = load_dataset()
    print(f"[INFO] Dataset shape: {df.shape}")
    print(f"[INFO] Class distribution:\n{df['addiction_level'].value_counts()}\n")

    X, y, le = preprocess(df)

    # Train / test split (80 / 20)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # Feature scaling
    scaler = StandardScaler()
    X_train_sc = scaler.fit_transform(X_train)
    X_test_sc  = scaler.transform(X_test)

    # ── Model A: Random Forest ─────────────────────────────────────────────
    rf = RandomForestClassifier(
        n_estimators=200, max_depth=10,
        random_state=42, n_jobs=-1
    )
    rf.fit(X_train, y_train)          # RF doesn't need scaling
    rf_preds = rf.predict(X_test)
    rf_acc   = accuracy_score(y_test, rf_preds)
    print(f"[RandomForest]  Accuracy: {rf_acc:.4f}")
    print(classification_report(y_test, rf_preds,
                                target_names=le.classes_))
    print("Confusion Matrix:\n", confusion_matrix(y_test, rf_preds))

    # ── Model B: Logistic Regression ───────────────────────────────────────
    lr = LogisticRegression(
        max_iter=1000, random_state=42
    )
    lr.fit(X_train_sc, y_train)
    lr_preds = lr.predict(X_test_sc)
    lr_acc   = accuracy_score(y_test, lr_preds)
    print(f"\n[LogisticReg]   Accuracy: {lr_acc:.4f}")
    print(classification_report(y_test, lr_preds,
                                target_names=le.classes_))
    print("Confusion Matrix:\n", confusion_matrix(y_test, lr_preds))

    # ── Pick best model ────────────────────────────────────────────────────
    if rf_acc >= lr_acc:
        best_model  = rf
        best_name   = "RandomForest"
        best_scaler = None          # RF uses raw features
    else:
        best_model  = lr
        best_name   = "LogisticRegression"
        best_scaler = scaler

    print(f"\n[INFO] Best model → {best_name} (acc={max(rf_acc, lr_acc):.4f})")

    # ── Persist artifacts ──────────────────────────────────────────────────
    joblib.dump(best_model, MODEL_PATH)
    joblib.dump(scaler,     SCALER_PATH)     # always save scaler for inference
    joblib.dump(le,         LABEL_ENC_PATH)

    meta = {
        "feature_names": FEATURE_COLS,
        "best_model": best_name,
        "rf_accuracy": round(rf_acc, 4),
        "lr_accuracy": round(lr_acc, 4),
        "classes": list(le.classes_),
    }
    with open(FEATURES_PATH, "w") as f:
        json.dump(meta, f, indent=2)

    print(f"[INFO] Saved model  → {MODEL_PATH}")
    print(f"[INFO] Saved scaler → {SCALER_PATH}")
    print(f"[INFO] Saved meta   → {FEATURES_PATH}")
    print("\n✅  Training complete!")


if __name__ == "__main__":
    train()
