import React, { useState } from "react";
import SliderField from "../components/SliderField";
import { predict } from "../utils/api";

const AGE_GROUPS = ["Teen", "Young Adult", "Adult", "Middle-aged"];

// Default form values (moderate user)
const DEFAULT_FORM = {
  screen_time: 5,
  social_media_usage: 2,
  gaming_hours: 1,
  productivity_app_usage: 1.5,
  sleep_duration: 7,
  notifications: 60,
  phone_pickups: 35,
  age_group: "Young Adult",
};

export default function PredictionForm({ onResult }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [step, setStep] = useState(0); // 0 = usage, 1 = habits, 2 = profile

  const handleSlider = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: parseFloat(e.target.value),
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await predict(form);
      onResult({ result, formData: form });
    } catch (err) {
      setError(err.message || "Could not connect to API. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { title: "Screen Usage", subtitle: "How much time do you spend on apps?", icon: "📱" },
    { title: "Sleep & Alerts", subtitle: "Rest patterns and notifications", icon: "😴" },
    { title: "Your Profile", subtitle: "Final details before analysis", icon: "👤" },
  ];

  return (
    <div className="min-h-screen grid-bg relative">
      {/* Ambient glow */}
      <div className="pointer-events-none fixed top-1/3 right-0 w-72 h-72 bg-neon-violet/5 rounded-full blur-3xl" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center text-sm">
            📱
          </div>
          <span className="font-display font-bold text-white tracking-tight">ScreenSense</span>
        </div>
        <div className="font-mono text-xs text-slate-500">{step + 1} / {steps.length}</div>
      </nav>

      <div className="relative z-10 max-w-2xl mx-auto px-6 py-10">
        {/* Progress bar */}
        <div className="w-full h-1 bg-white/5 rounded-full mb-8 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${((step + 1) / steps.length) * 100}%`,
              background: "linear-gradient(90deg, #00E5FF, #7C3AED)",
            }}
          />
        </div>

        {/* Step header */}
        <div className="mb-8 animate-slide-up">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">{steps[step].icon}</span>
            <div>
              <h2 className="font-display text-2xl font-bold text-white">{steps[step].title}</h2>
              <p className="text-slate-400 text-sm">{steps[step].subtitle}</p>
            </div>
          </div>
        </div>

        {/* Step 0 – Screen Usage */}
        {step === 0 && (
          <div className="space-y-4 animate-fade-in">
            <SliderField
              label="Daily Screen Time"
              name="screen_time"
              value={form.screen_time}
              onChange={handleSlider}
              min={0.5} max={18} step={0.5}
              icon="🖥️"
              description="Total time on your smartphone per day"
            />
            <SliderField
              label="Social Media Usage"
              name="social_media_usage"
              value={form.social_media_usage}
              onChange={handleSlider}
              min={0} max={10} step={0.5}
              icon="📲"
              description="Instagram, TikTok, Twitter, YouTube, etc."
            />
            <SliderField
              label="Gaming Hours"
              name="gaming_hours"
              value={form.gaming_hours}
              onChange={handleSlider}
              min={0} max={8} step={0.5}
              icon="🎮"
              description="Mobile gaming time per day"
            />
            <SliderField
              label="Productivity App Usage"
              name="productivity_app_usage"
              value={form.productivity_app_usage}
              onChange={handleSlider}
              min={0} max={10} step={0.5}
              icon="📝"
              description="Notes, email, calendar, reading apps"
            />
          </div>
        )}

        {/* Step 1 – Sleep & Alerts */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            <SliderField
              label="Sleep Duration"
              name="sleep_duration"
              value={form.sleep_duration}
              onChange={handleSlider}
              min={2} max={12} step={0.5}
              icon="🌙"
              description="Hours of sleep per night on average"
            />
            <SliderField
              label="Daily Notifications"
              name="notifications"
              value={form.notifications}
              onChange={handleSlider}
              min={0} max={400} step={5}
              unit=""
              icon="🔔"
              description="Total notifications received per day"
            />
            <SliderField
              label="Phone Pickups"
              name="phone_pickups"
              value={form.phone_pickups}
              onChange={handleSlider}
              min={0} max={200} step={1}
              unit="x"
              icon="🤳"
              description="How many times you pick up your phone daily"
            />
          </div>
        )}

        {/* Step 2 – Profile */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div className="glass-card rounded-xl p-5">
              <label className="font-display font-semibold text-white text-sm flex items-center gap-2 mb-4">
                <span className="text-xl">👤</span> Age Group
              </label>
              <div className="grid grid-cols-2 gap-3">
                {AGE_GROUPS.map((ag) => (
                  <button
                    key={ag}
                    onClick={() => setForm((p) => ({ ...p, age_group: ag }))}
                    className={`py-3 rounded-xl font-display font-semibold text-sm transition-all duration-200 ${
                      form.age_group === ag
                        ? "bg-gradient-to-r from-neon-cyan to-neon-violet text-obsidian-950 shadow-lg shadow-neon-cyan/20"
                        : "border border-white/10 text-slate-400 hover:border-neon-cyan/30 hover:text-white"
                    }`}
                  >
                    {ag}
                  </button>
                ))}
              </div>
            </div>

            {/* Summary preview */}
            <div className="glass-card rounded-xl p-5">
              <h3 className="font-display font-semibold text-white text-sm mb-4 flex items-center gap-2">
                <span>📋</span> Your Summary
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  ["Screen Time",   `${form.screen_time}h/day`],
                  ["Social Media",  `${form.social_media_usage}h/day`],
                  ["Gaming",        `${form.gaming_hours}h/day`],
                  ["Productivity",  `${form.productivity_app_usage}h/day`],
                  ["Sleep",         `${form.sleep_duration}h/night`],
                  ["Notifications", `${form.notifications}/day`],
                  ["Pickups",       `${form.phone_pickups}x/day`],
                  ["Age Group",     form.age_group],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between py-1.5 border-b border-white/5">
                    <span className="text-slate-500">{k}</span>
                    <span className="text-neon-cyan font-mono font-medium">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="rounded-xl p-4 bg-neon-red/10 border border-neon-red/30 text-neon-red text-sm">
                ⚠️ {error}
              </div>
            )}
          </div>
        )}

        {/* Nav buttons */}
        <div className="flex gap-3 mt-8">
          {step > 0 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="flex-1 py-3.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:border-white/25 transition-all font-display font-semibold"
            >
              ← Back
            </button>
          )}
          {step < steps.length - 1 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="flex-1 btn-primary py-3.5 rounded-xl"
            >
              Continue →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 btn-primary py-3.5 rounded-xl disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-obsidian-950 border-t-transparent rounded-full animate-spin" />
                  Analysing...
                </>
              ) : (
                "🔍 Predict Addiction Level"
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
