import React from "react";

/**
 * Labelled range slider with live value display.
 * Props: label, name, value, onChange, min, max, step, unit, icon, description
 */
export default function SliderField({
  label, name, value, onChange,
  min = 0, max = 24, step = 0.5,
  unit = "h", icon = "📊", description = "",
}) {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="glass-card rounded-xl p-4 hover:border-neon-cyan/25 transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">{icon}</span>
          <div>
            <label className="font-display font-semibold text-white text-sm">{label}</label>
            {description && (
              <p className="text-slate-500 text-xs mt-0.5">{description}</p>
            )}
          </div>
        </div>
        <div className="font-mono text-neon-cyan font-bold text-lg tabular-nums min-w-[4rem] text-right">
          {Number.isInteger(step) ? value : parseFloat(value).toFixed(1)}{unit}
        </div>
      </div>

      <div className="relative">
        {/* Filled track overlay */}
        <div
          className="absolute top-1/2 left-0 h-1 rounded-full -translate-y-1/2 pointer-events-none z-10 transition-all"
          style={{
            width: `${pct}%`,
            background: "linear-gradient(90deg, #00E5FF, #7C3AED)",
          }}
        />
        <input
          type="range"
          name={name}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={onChange}
          className="w-full relative z-20"
          style={{ background: "rgba(0,229,255,0.10)" }}
        />
      </div>

      <div className="flex justify-between mt-1">
        <span className="text-slate-600 text-xs font-mono">{min}{unit}</span>
        <span className="text-slate-600 text-xs font-mono">{max}{unit}</span>
      </div>
    </div>
  );
}
