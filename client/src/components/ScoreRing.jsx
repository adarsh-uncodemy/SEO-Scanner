export const scoreColor = (s) => (s >= 80 ? '#16a34a' : s >= 60 ? '#f59e0b' : '#dc2626');

export default function ScoreRing({ score, size = 140 }) {
  const r = 52, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`Score ${score}`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#e5e7eb" strokeWidth="10" />
      <circle cx="60" cy="60" r={r} fill="none" stroke={scoreColor(score)} strokeWidth="10" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c - (c * score) / 100} transform="rotate(-90 60 60)" />
      <text x="60" y="68" textAnchor="middle" fontSize="30" fontWeight="800" fill="#0f172a">{score}</text>
    </svg>
  );
}
