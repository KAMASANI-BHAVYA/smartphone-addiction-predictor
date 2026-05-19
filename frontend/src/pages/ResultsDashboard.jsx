import React, { useEffect, useState } from "react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
  PieChart, Pie, Legend,
} from "recharts";
import ScoreRing from "../components/ScoreRing";

// ── Colour & level helpers ─────────────────────────────────────────────────
const LEVEL_META = {
  Low:      { color: "#00FF94", bg: "from-green-900/40",  border: "border-neon-green/30",  emoji: "🟢", label: "Low Addiction"      },
  Moderate: { color: "#FFAA00", bg: "from-amber-900/40",  border: "border-neon-amber/30",  emoji: "🟡", label: "Moderate Addiction"  },
  High:     { color: "#FF4466", bg: "from-red-900/40",    border: "border-neon-red/30",    emoji: "🔴", label: "High Addiction"      },
};

const CHART_COLORS = ["#00E5FF", "#7C3AED", "#00FF94", "#FFAA00", "#FF4466"];

// ── Custom Tooltip ─────────────────────────────────────────────────────────
const DarkTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card rounded-lg px-3 py-2 text-xs border border-neon-cyan/20">
      <p className="text-slate-300 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || "#00E5FF" }}>
          {p.name}: <span className="font-mono font-bold">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

// ── Recommendation card ────────────────────────────────────────────────────
function RecCard({ rec, index }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 200 + index * 120);
    return () => clearTimeout(t);
  }, [index]);
  return (
    <div
      className={`glass-card rounded-xl p-4 border border-white/8 hover:border-neon-cyan/25 transition-all duration-300 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
      style={{ transition: "opacity 0.4s ease, transform 0.4s ease" }}
    >
      <p className="text-sm text-slate-300 leading-relaxed">{rec}</p>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────
export default function ResultsDashboard({ result, formData, onRetry }) {
  const meta = LEVEL_META[result.addiction_level] || LEVEL_META.Moderate;

  // ── Chart datasets ─────────────────────────────────────────────────────
  const appUsageData = [
    { name: "Screen Time", hours: formData.screen_time },
    { name: "Social Media", hours: formData.social_media_usage },
    { name: "Gaming", hours: formData.gaming_hours },
    { name: "Productivity", hours: formData.productivity_app_usage },
    { name: "Sleep",  hours: formData.sleep_duration },
  ];

  const radarData = [
    { metric: "Screen Time",   val: Math.min(100, (formData.screen_time / 14) * 100) },
    { metric: "Social Media",  val: Math.min(100, (formData.social_media_usage / 8) * 100) },
    { metric: "Gaming",        val: Math.min(100, (formData.gaming_hours / 6) * 100) },
    { metric: "Productivity",  val: Math.min(100, (formData.productivity_app_usage / 6) * 100) },
    { metric: "Sleep Quality", val: Math.min(100, (formData.sleep_duration / 9) * 100) },
    { metric: "Focus",         val: Math.max(0, 100 - (formData.phone_pickups / 150) * 100) },
  ];

  const probData = Object.entries(result.probabilities).map(([k, v]) => ({
    name: k, value: v, fill: k === "Low" ? "#00FF94" : k === "Moderate" ? "#FFAA00" : "#FF4466",
  }));

  const sleepVsScreen = [
    { label: "You",       sleep: formData.sleep_duration, screen: formData.screen_time },
    { label: "Healthy",   sleep: 8,                       screen: 2 },
    { label: "Avg Adult", sleep: 6.5,                     screen: 5 },
  ];

  return (
    <div className="min-h-screen grid-bg relative">
      {/* Ambient */}
      <div
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full blur-3xl opacity-10"
        style={{ background: meta.color }}
      />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center text-sm">📱</div>
          <span className="font-display font-bold text-white tracking-tight">ScreenSense</span>
        </div>
        <button
          onClick={onRetry}
          className="text-xs font-mono text-slate-400 hover:text-neon-cyan transition-colors border border-white/10 hover:border-neon-cyan/30 px-3 py-1.5 rounded-lg"
        >
          ← Re-analyse
        </button>
      </nav>

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-10 space-y-6">

        {/* ── Hero Result Card ──────────────────────────────────────────── */}
        <div
          className={`animated-border glass-card rounded-2xl p-8 bg-gradient-to-br ${meta.bg} to-transparent animate-slide-up`}
        >
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Level badge */}
            <div className="text-center">
              <div
                className="text-6xl font-display font-black mb-2"
                style={{ color: meta.color, textShadow: `0 0 30px ${meta.color}80` }}
              >
                {meta.emoji}
              </div>
              <div className="font-display font-bold text-2xl text-white">{meta.label}</div>
              <div
                className="font-mono text-sm mt-1"
                style={{ color: meta.color }}
              >
                {result.confidence}% confidence
              </div>
            </div>

            {/* Divider */}
            <div className="hidden md:block w-px h-24 bg-white/10" />

            {/* Score rings */}
            <div className="flex gap-8 flex-wrap justify-center">
              <ScoreRing score={result.productivity_score} label="Productivity" color="#00E5FF" />
              <ScoreRing score={result.health_score}       label="Health Score" color="#00FF94" />
              <ScoreRing score={result.confidence}         label="Confidence"   color={meta.color} />
            </div>

            {/* Model meta */}
            <div className="md:ml-auto text-right text-xs font-mono text-slate-500 space-y-1">
              <div>Model: <span className="text-neon-cyan">{result.model_used}</span></div>
              <div>Accuracy: <span className="text-neon-green">{result.model_accuracy}%</span></div>
            </div>
          </div>
        </div>

        {/* ── Charts row ──────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          {/* App usage bar chart */}
          <div className="glass-card rounded-2xl p-5 md:col-span-2 animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <h3 className="font-display font-bold text-white mb-4 text-sm flex items-center gap-2">
              <span>📊</span> Daily Time Distribution
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={appUsageData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 10, fontFamily: "DM Sans" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<DarkTooltip />} />
                <Bar dataKey="hours" radius={[4, 4, 0, 0]}>
                  {appUsageData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Probability pie */}
          <div className="glass-card rounded-2xl p-5 animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <h3 className="font-display font-bold text-white mb-4 text-sm flex items-center gap-2">
              <span>🎯</span> Prediction Probabilities
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={probData}
                  cx="50%" cy="45%"
                  innerRadius={45} outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {probData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} stroke="rgba(0,0,0,0.3)" />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: "#0D1120", border: "1px solid rgba(0,229,255,0.15)", borderRadius: 8, fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Bottom row: Radar + Sleep bar + Recs ─────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          {/* Radar */}
          <div className="glass-card rounded-2xl p-5 animate-fade-in" style={{ animationDelay: "0.35s" }}>
            <h3 className="font-display font-bold text-white mb-3 text-sm flex items-center gap-2">
              <span>🕸️</span> Behaviour Radar
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="metric" tick={{ fill: "#64748b", fontSize: 9 }} />
                <Radar dataKey="val" stroke={meta.color} fill={meta.color} fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Sleep vs Screen */}
          <div className="glass-card rounded-2xl p-5 animate-fade-in" style={{ animationDelay: "0.4s" }}>
            <h3 className="font-display font-bold text-white mb-3 text-sm flex items-center gap-2">
              <span>😴</span> Sleep vs Screen Time
            </h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={sleepVsScreen} margin={{ left: -20 }}>
                <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<DarkTooltip />} />
                <Bar dataKey="sleep"  name="Sleep (h)"  radius={[3,3,0,0]} fill="#00FF94" fillOpacity={0.8} />
                <Bar dataKey="screen" name="Screen (h)" radius={[3,3,0,0]} fill="#FF4466" fillOpacity={0.8} />
                <Legend wrapperStyle={{ fontSize: 10, color: "#94a3b8" }} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Recommendations */}
          <div className="glass-card rounded-2xl p-5 animate-fade-in" style={{ animationDelay: "0.45s" }}>
            <h3 className="font-display font-bold text-white mb-3 text-sm flex items-center gap-2">
              <span>💡</span> Smart Recommendations
            </h3>
            <div className="space-y-2 overflow-y-auto max-h-48 pr-1">
              {result.recommendations.map((rec, i) => (
                <RecCard key={i} rec={rec} index={i} />
              ))}
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="text-center pb-4 animate-fade-in" style={{ animationDelay: "0.5s" }}>
          <button
            onClick={onRetry}
            className="btn-primary px-8 py-3.5 rounded-xl text-sm"
          >
            🔄 Analyse Again
          </button>
          <p className="text-slate-600 text-xs mt-3 font-mono">
            Results are educational estimates, not medical advice.
          </p>
        </div>
      </div>
    </div>
  );
}
