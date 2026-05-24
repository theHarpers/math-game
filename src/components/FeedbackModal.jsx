export default function FeedbackModal({ feedback, onClose }) {
  if (!feedback) return null;
  return (
    <div className="modal active" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <h3>{feedback.type === "warn" ? "还差一点" : "完成"}</h3>
        <div className="question-text">{feedback.text}</div>
        <div className={`feedback ${feedback.type}`}>{feedback.type === "warn" ? "可以换个行动继续尝试。" : "继续选择下一个小目标。"}</div>
        <button className="btn full" type="button" onClick={onClose} style={{ marginTop: 12 }}>继续</button>
      </div>
    </div>
  );
}
