const PETALS = [
  { left: '4%', size: 9, duration: '14s', delay: '0s', opacity: 0.55 },
  { left: '12%', size: 7, duration: '18s', delay: '-4s', opacity: 0.4 },
  { left: '22%', size: 11, duration: '16s', delay: '-9s', opacity: 0.5 },
  { left: '34%', size: 8, duration: '20s', delay: '-2s', opacity: 0.35 },
  { left: '48%', size: 10, duration: '15s', delay: '-11s', opacity: 0.48 },
  { left: '61%', size: 7, duration: '19s', delay: '-6s', opacity: 0.38 },
  { left: '72%', size: 11, duration: '17s', delay: '-13s', opacity: 0.5 },
  { left: '84%', size: 8, duration: '15s', delay: '-3s', opacity: 0.42 },
  { left: '92%', size: 9, duration: '21s', delay: '-8s', opacity: 0.45 },
];

export function SakuraPetals() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-[5]"
    >
      {PETALS.map((petal, idx) => (
        <span
          key={idx}
          className="sakura-petal"
          style={{
            left: petal.left,
            width: `${petal.size}px`,
            height: `${Math.round(petal.size * 0.72)}px`,
            animationDuration: petal.duration,
            animationDelay: petal.delay,
            opacity: petal.opacity,
          }}
        />
      ))}
    </div>
  );
}
