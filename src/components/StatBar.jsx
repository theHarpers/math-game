export default function StatBar({ label, value }) {
  const color = value < 35 ? "var(--red)" : value < 65 ? "var(--gold)" : "var(--green)";
  return (
    <div className="meter-row">
      <span>{label}</span>
      <div className="meter">
        <span style={{ width: `${value}%`, background: color }} />
      </div>
      <strong>{value}</strong>
    </div>
  );
}
