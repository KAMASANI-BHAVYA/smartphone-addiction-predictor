// API base URL – set REACT_APP_API_URL in .env for production
const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8000";

/**
 * POST /predict
 * @param {Object} formData - user input fields
 * @returns {Promise<Object>} prediction result
 */
export async function predict(formData) {
  const res = await fetch(`${API_BASE}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

/**
 * GET /health
 * @returns {Promise<Object>} health status
 */
export async function healthCheck() {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}
