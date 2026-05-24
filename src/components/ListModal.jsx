export default function ListModal({ title, children, onClose }) {
  if (!title) return null;
  return (
    <div className="modal active" role="dialog" aria-modal="true">
      <div className="modal-card">
        <h3>{title}</h3>
        <div className="item-list">{children}</div>
        <button className="btn full" type="button" onClick={onClose} style={{ marginTop: 12 }}>关闭</button>
      </div>
    </div>
  );
}
