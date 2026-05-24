export default function RoomObject({ id, label, children, onClick, attention = false }) {
  return (
    <button className={`room-object ${id}${attention ? " attention" : ""}`} type="button" onClick={onClick} aria-label={label} data-label={label}>
      {children}
    </button>
  );
}
