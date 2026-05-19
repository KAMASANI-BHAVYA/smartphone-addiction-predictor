# 📱 ScreenSense — Smartphone Addiction Predictor

An AI-powered web application that predicts your smartphone addiction level using supervised machine learning, built with React + FastAPI + scikit-learn.

---

## 🗂️ Project Structure

```
smartphone-addiction-predictor/
├── frontend/              # React + Tailwind + Recharts
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── SliderField.jsx   # Range input with live preview
│   │   │   └── ScoreRing.jsx     # Animated SVG score ring
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── PredictionForm.jsx
│   │   │   └── ResultsDashboard.jsx
│   │   ├── utils/
│   │   │   └── api.js            # Axios wrapper for backend
│   │   ├── App.jsx
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   └── vercel.json
├── backend/
│   ├── main.py            # FastAPI app with /health + /predict
│   ├── requirements.txt
│   └── render.yaml        # Render deployment config
├── model/
│   ├── train_model.py     # ML training script
│   ├── addiction_model.pkl   (generated)
│   ├── scaler.pkl            (generated)
│   ├── label_encoder.pkl     (generated)
│   └── feature_names.json    (generated)
└── dataset/
    └── screen_time.csv    # (optional – Kaggle dataset)
```

---

## ⚡ Quick Start (Local)

### Prerequisites
- **Python 3.9+**
- **Node.js 18+**

### 1. Clone and enter the project

```bash
git clone <your-repo-url>
cd smartphone-addiction-predictor
```

### 2. Train the ML Model

```bash
cd model
pip install scikit-learn pandas numpy joblib
python train_model.py
# → Generates addiction_model.pkl, scaler.pkl, label_encoder.pkl
```

> **Optional:** Download the [Kaggle Screen Time Analysis Dataset](https://www.kaggle.com/datasets)
> and place the CSV at `dataset/screen_time.csv`.
> The script auto-uses it if present; otherwise it generates a synthetic dataset.

### 3. Start the Backend (FastAPI)

```bash
cd ../backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

### 4. Start the Frontend (React)

```bash
cd ../frontend
npm install
npm start
# Opens http://localhost:3000
```

---

## 🔌 API Endpoints

### `GET /health`
Returns model load status.

```json
{ "status": "ok", "model_loaded": true, "model_type": "RandomForest" }
```

### `POST /predict`
**Request body:**
```json
{
  "screen_time": 6.5,
  "social_media_usage": 3.0,
  "gaming_hours": 1.5,
  "productivity_app_usage": 1.0,
  "sleep_duration": 6.0,
  "notifications": 90,
  "phone_pickups": 45,
  "age_group": "Young Adult"
}
```

**Response:**
```json
{
  "addiction_level": "Moderate",
  "confidence": 87.4,
  "probabilities": { "High": 8.2, "Low": 4.4, "Moderate": 87.4 },
  "productivity_score": 42.5,
  "health_score": 33.0,
  "recommendations": ["📵 Reduce social media...", "😴 Aim for 7–9 hours..."],
  "model_used": "RandomForest",
  "model_accuracy": 100.0
}
```

---

## 🤖 Machine Learning Details

| Item           | Detail                                              |
|----------------|-----------------------------------------------------|
| Algorithm A    | Random Forest (200 trees, max depth 10)             |
| Algorithm B    | Logistic Regression (L-BFGS, 1000 iter)             |
| Selection      | Best accuracy on 20% holdout test set               |
| Preprocessing  | Standard scaling, label encoding, null imputation   |
| Classes        | Low · Moderate · High addiction                     |
| Features       | 8 (screen_time, social_media, gaming, productivity, |
|                | sleep, notifications, pickups, age_group)           |

---

## 🚀 Deployment

### Frontend → Vercel

1. Push the `frontend/` folder to GitHub
2. Import project in [vercel.com](https://vercel.com)
3. Set env variable: `REACT_APP_API_URL=https://your-backend.onrender.com`
4. Deploy — Vercel auto-detects Create React App

### Backend → Render

1. Push the whole repo to GitHub
2. Create a new **Web Service** on [render.com](https://render.com)
3. Root directory: `backend/`
4. Build command: `pip install -r requirements.txt && python ../model/train_model.py`
5. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
6. Add `PYTHON_VERSION = 3.11.0` in environment variables

---

## 🛠️ Tech Stack

| Layer     | Technology                  |
|-----------|-----------------------------|
| Frontend  | React 18, Tailwind CSS, Recharts |
| Backend   | FastAPI, Uvicorn, Pydantic  |
| ML        | scikit-learn, pandas, numpy, joblib |
| Charts    | Recharts (Bar, Radar, Pie)  |
| Fonts     | Syne (display), DM Sans (body), JetBrains Mono |

---

## 📝 Notes

- **No database** – all state is in-memory per session
- **No authentication** – open access by design
- The synthetic dataset is deterministic (seed=42) and produces well-separated classes for learning demo purposes
- Replace with the real Kaggle CSV for a more realistic (lower accuracy) model

---

## 📄 License

MIT — use freely for educational purposes.
