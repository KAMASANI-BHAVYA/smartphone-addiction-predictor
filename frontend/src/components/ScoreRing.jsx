import React, { useEffect, useState } from "react";

/**
 * Animated circular score ring.
 * Props: score (0-100), label, color (#hex), size
 */
export default function ScoreRing({ score = 0, label = "Score", color = "#00E5FF", size = 120 }) {
  const [animScore, setAnimScore] = useState(0);
  const r = (size - 14) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (animScore / 100) * circ;

  useEffect(() => {
    let frame;
    let current = 0;
    const step = () => {
      current = Math.min(current + 2, score);
      setAnimScore(current);
      if (current < score) frame = requestAnimationFrame(step);
    };
    const t = setTimeout(() => { frame = requestAnimationFrame(step); }, 300);
    return () => { clearTimeout(t); cancelAnimationFrame(frame); };
  }, [score]);

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8"
        />
        {/* Progress */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="score-ring"
          style={{ filter: `drop-shadow(0 0 6px ${color}80)` }}
        />
        {/* Label */}
        <text
          x={size / 2} y={size / 2 - 6}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={color}
          fontSize="22"
          fontWeight="700"
          fontFamily="'Syne', sans-serif"
        >
          {animScore}
        </text>
        <text
          x={size / 2} y={size / 2 + 14}
          textAnchor="middle"
          fill="rgba(148,163,184,0.8)"
          fontSize="9"
          fontFamily="'DM Sans', sans-serif"
          letterSpacing="0.06em"
        >
          / 100
        </text>
      </svg>
      <span className="text-xs text-slate-400 font-display font-medium tracking-wide uppercase">{label}</span>
    </div>
  );
}
