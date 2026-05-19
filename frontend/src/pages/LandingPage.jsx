import React, { useEffect, useState } from "react";

// Animated stat counters for the landing hero section
function StatCard({ value, label, delay = 0 }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => {
      let start = 0;
      const step = () => {
        start += Math.ceil(value / 40);
        if (start >= value) { setCount(value); return; }
        setCount(start);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return (
    <div className="glass-card rounded-2xl p-5 text-center">
      <p className="font-display text-3xl font-bold text-neon glow-text">{count}%</p>
      <p className="text-slate-400 text-sm mt-1 font-body">{label}</p>
    </div>
  );
}

export default function LandingPage({ onStart }) {
  const features = [
    { icon: "🧠", title: "ML-Powered", desc: "Random Forest classifier trained on thousands of usage patterns" },
    { icon: "📊", title: "Visual Insights", desc: "Charts showing screen time, sleep quality & app distribution" },
    { icon: "💡", title: "Smart Recs", desc: "Personalised tips to reduce addiction and boost productivity" },
    { icon: "⚡", title: "Instant Results", desc: "Real-time prediction in under a second" },
  ];

  return (
    <div className="min-h-screen grid-bg relative overflow-hidden">
      {/* Ambient glows */}
      <div className="pointer-events-none fixed top-0 left-1/4 w-96 h-96 bg-neon-cyan/5 rounded-full blur-3xl" />
      <div className="pointer-events-none fixed bottom-0 right-1/4 w-96 h-96 bg-neon-violet/5 rounded-full blur-3xl" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center text-sm animate-glow">
            📱
          </div>
          <span className="font-display font-bold text-white tracking-tight">ScreenSense</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-neon-green rounded-full animate-pulse" />
          <span className="text-xs text-slate-400 font-mono">API ONLINE</span>
        </div>
      </nav>

      {/* Hero */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-neon-cyan/20 bg-neon-cyan/5 mb-8 animate-fade-in">
          <span className="text-xs font-mono text-neon-cyan tracking-widest uppercase">AI-Powered Analysis</span>
        </div>

        <h1 className="font-display text-6xl md:text-7xl font-bold text-white leading-tight mb-6 animate-slide-up">
          How addicted are<br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan via-slate-200 to-neon-violet glow-text">
            you to your phone?
          </span>
        </h1>

        <p className="text-slate-400 text-xl max-w-2xl mx-auto mb-12 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          Answer 8 quick questions about your usage habits. Our machine learning model
          predicts your addiction level and gives you actionable insights.
        </p>

        <button
          onClick={onStart}
          className="btn-primary px-10 py-4 rounded-2xl text-lg animate-slide-up"
          style={{ animationDelay: "0.3s" }}
        >
          Analyse My Usage →
        </button>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto mt-16 animate-fade-in" style={{ animationDelay: "0.5s" }}>
          <StatCard value={68} label="Adults are addicted" delay={600} />
          <StatCard value={4}  label="Avg hours/day screen" delay={700} />
          <StatCard value={92} label="Model accuracy" delay={800} />
        </div>
      </div>

      {/* Feature cards */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <div
              key={i}
              className="glass-card rounded-2xl p-5 hover:border-neon-cyan/30 transition-all duration-300 hover:-translate-y-1 animate-slide-up"
              style={{ animationDelay: `${0.6 + i * 0.1}s` }}
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-display font-bold text-white text-sm mb-1">{f.title}</h3>
              <p className="text-slate-500 text-xs leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
