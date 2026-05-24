export default function ActionCard({ icon, title, meta, onClick }) {
  return (
    <button className="action-card" type="button" onClick={onClick}>
      <span className="icon">{icon}</span>
      <span>
        <strong>{title}</strong>
        <span>{meta}</span>
      </span>
    </button>
  );
}
