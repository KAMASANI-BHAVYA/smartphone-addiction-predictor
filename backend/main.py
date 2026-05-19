"""
Smartphone Addiction Predictor – FastAPI Backend
Endpoints: GET /health, POST /predict
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import json
import numpy as np
import os

# ── App Setup ──────────────────────────────────────────────────────────────
app = FastAPI(
    title="Smartphone Addiction Predictor API",
    description="Predicts addiction level from smartphone usage patterns",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Load Artifacts ─────────────────────────────────────────────────────────
MODEL_DIR    = os.path.join(os.path.dirname(__file__), "..", "model")
MODEL_PATH   = os.path.join(MODEL_DIR, "addiction_model.pkl")
SCALER_PATH  = os.path.join(MODEL_DIR, "scaler.pkl")
LE_PATH      = os.path.join(MODEL_DIR, "label_encoder.pkl")
FEATURES_PATH= os.path.join(MODEL_DIR, "feature_names.json")

try:
    model   = joblib.load(MODEL_PATH)
    scaler  = joblib.load(SCALER_PATH)
    le      = joblib.load(LE_PATH)
    with open(FEATURES_PATH) as f:
        meta = json.load(f)
    MODEL_LOADED = True
    print(f"[INFO] Model loaded: {meta['best_model']} (acc={meta.get('rf_accuracy', '?')})")
except Exception as e:
    MODEL_LOADED = False
    model = scaler = le = meta = None
    print(f"[WARN] Model not found – run train_model.py first. Error: {e}")


# ── Schemas ────────────────────────────────────────────────────────────────
AGE_MAP = {"Teen": 0, "Young Adult": 1, "Adult": 2, "Middle-aged": 3}

class PredictRequest(BaseModel):
    screen_time:           float = Field(..., ge=0, le=24,  description="Hours/day")
    social_media_usage:    float = Field(..., ge=0, le=24)
    gaming_hours:          float = Field(..., ge=0, le=24)
    productivity_app_usage:float = Field(..., ge=0, le=24)
    sleep_duration:        float = Field(..., ge=0, le=24)
    notifications:         int   = Field(..., ge=0, le=9999)
    phone_pickups:         int   = Field(..., ge=0, le=9999)
    age_group:             str   = Field(..., description="Teen | Young Adult | Adult | Middle-aged")

class PredictResponse(BaseModel):
    addiction_level:    str
    confidence:         float
    probabilities:      dict
    productivity_score: float
    health_score:       float
    recommendations:    list[str]
    model_used:         str
    model_accuracy:     float


# ── Helpers ────────────────────────────────────────────────────────────────
def compute_productivity_score(req: PredictRequest) -> float:
    """Heuristic 0-100 productivity score."""
    # More productivity app time + more sleep + fewer notifications = higher score
    score = (
        req.productivity_app_usage * 10
        + req.sleep_duration * 5
        - req.social_media_usage * 4
        - req.gaming_hours * 3
        - req.notifications * 0.05
        - req.phone_pickups * 0.15
    )
    return round(min(100, max(0, score + 30)), 1)


def compute_health_score(req: PredictRequest) -> float:
    """Heuristic 0-100 digital-health score."""
    score = (
        req.sleep_duration * 8
        - req.screen_time * 3
        - req.social_media_usage * 4
        + max(0, 7 - req.screen_time) * 2
    )
    return round(min(100, max(0, score)), 1)


def build_recommendations(req: PredictRequest, addiction_level: str) -> list[str]:
    recs = []
    if req.social_media_usage > 3:
        recs.append("📵 Reduce social media usage to under 2 hours/day using app timers.")
    if req.sleep_duration < 7:
        recs.append("😴 Aim for 7–9 hours of sleep; avoid screens 1 hour before bed.")
    if req.notifications > 80:
        recs.append("🔕 Turn off non-essential notifications to reduce distraction.")
    if req.phone_pickups > 50:
        recs.append("📲 Use Focus Mode or Do Not Disturb to cut phone pickups.")
    if req.screen_time > 6:
        recs.append("⏱ Set a daily screen-time limit under 4 hours using Digital Wellbeing.")
    if req.gaming_hours > 2:
        recs.append("🎮 Limit gaming sessions to under 1 hour; take 15-min breaks.")
    if req.productivity_app_usage < 1:
        recs.append("🧠 Spend at least 1 hour/day on productivity apps for focused work.")
    if addiction_level == "High":
        recs.append("🌿 Consider a digital detox weekend to reset your habits.")
        recs.append("🏃 Replace screen time with physical activity for 30 min/day.")
    if not recs:
        recs.append("✅ Great habits! Keep up your balanced screen time routine.")
    return recs[:6]  # cap at 6


# ── Routes ─────────────────────────────────────────────────────────────────
@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "model_loaded": MODEL_LOADED,
        "model_type": meta["best_model"] if meta else None,
    }


@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    if not MODEL_LOADED:
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Run model/train_model.py first.",
        )

    age_enc = AGE_MAP.get(req.age_group, 1)

    # Build feature vector in exact training order
    features = np.array([[
        req.screen_time,
        req.social_media_usage,
        req.gaming_hours,
        req.productivity_app_usage,
        req.sleep_duration,
        req.notifications,
        req.phone_pickups,
        age_enc,
    ]])

    # Always scale (scaler is fitted on training data regardless of model type)
    if meta["best_model"] == "LogisticRegression":
        features_input = scaler.transform(features)
    else:
        features_input = features  # RandomForest uses raw features

    probas     = model.predict_proba(features_input)[0]
    pred_idx   = int(np.argmax(probas))
    pred_label = le.inverse_transform([pred_idx])[0]
    confidence = round(float(probas[pred_idx]) * 100, 1)

    prob_dict = {
        cls: round(float(p) * 100, 1)
        for cls, p in zip(le.classes_, probas)
    }

    best_acc = max(meta.get("rf_accuracy", 0), meta.get("lr_accuracy", 0))

    return PredictResponse(
        addiction_level    = pred_label,
        confidence         = confidence,
        probabilities      = prob_dict,
        productivity_score = compute_productivity_score(req),
        health_score       = compute_health_score(req),
        recommendations    = build_recommendations(req, pred_label),
        model_used         = meta["best_model"],
        model_accuracy     = round(best_acc * 100, 1),
    )
