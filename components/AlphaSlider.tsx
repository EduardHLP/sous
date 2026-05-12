'use client';

interface Props {
  alpha: number; // 0..1 (1 = cost, 0 = quality)
  onChange: (v: number) => void;
}

export function AlphaSlider({ alpha, onChange }: Props) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <div className="flex items-center justify-between text-xs text-white/60">
        <span>Calitate</span>
        <span>{Math.round((1 - alpha) * 100)}% · {Math.round(alpha * 100)}%</span>
        <span>Cost</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(alpha * 100)}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        className="mt-2 w-full accent-brand-500"
      />
      <p className="mt-2 text-xs text-white/45">
        Slider-ul recalculează ordinea magazinelor în timp real.
      </p>
    </div>
  );
}
