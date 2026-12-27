"use client";

import React from "react";

interface DualRangeSliderProps {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (next: [number, number]) => void;
  ariaLabelMin: string;
  ariaLabelMax: string;
}

export default function DualRangeSlider({
  min,
  max,
  step = 1,
  value,
  onChange,
  ariaLabelMin,
  ariaLabelMax,
}: DualRangeSliderProps) {
  const [low, high] = value;
  const span = Math.max(1, max - min);
  const leftPct = Math.max(0, Math.min(100, ((low - min) / span) * 100));
  const rightPct = Math.max(0, Math.min(100, ((high - min) / span) * 100));

  const handleLow = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextLow = Math.min(Number(e.target.value), high - step);
    onChange([Math.max(min, nextLow), high]);
  };

  const handleHigh = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextHigh = Math.max(Number(e.target.value), low + step);
    onChange([low, Math.min(max, nextHigh)]);
  };

  return (
    <div className="relative flex h-5 w-full items-center select-none">
      {/* Track background */}
      <div className="h-[3px] w-full rounded-[1px] bg-[var(--slider-track)]" />
      {/* Active range segment */}
      <div
        className="pointer-events-none absolute h-[3px] rounded-[1px] bg-[var(--accent)]"
        style={{
          left: `${leftPct}%`,
          width: `${Math.max(0, rightPct - leftPct)}%`,
        }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={low}
        onChange={handleLow}
        aria-label={ariaLabelMin}
        className="dual-range-input"
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={high}
        onChange={handleHigh}
        aria-label={ariaLabelMax}
        className="dual-range-input"
      />
    </div>
  );
}
