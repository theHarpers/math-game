export default function ItemRow({ icon, title, meta, buttonText, onClick, disabled = false }) {
  return (
    <div className="item">
      <span className="item-icon">{icon}</span>
      <span>
        <span className="item-title">{title}</span>
        <span className="item-meta">{meta}</span>
      </span>
      <button className="btn green" type="button" disabled={disabled} onClick={onClick}>
        {buttonText}
      </button>
    </div>
  );
}
