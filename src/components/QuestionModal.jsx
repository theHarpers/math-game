import { useState } from "react";

export default function QuestionModal({ question, onAnswer, onClose }) {
  const [answer, setAnswer] = useState("");
  const [hint, setHint] = useState("");
  if (!question) return null;

  function submit() {
    const value = Number(answer.trim());
    if (!Number.isFinite(value)) return;
    if (Math.abs(value - question.answer) < 0.001) {
      setAnswer("");
      setHint("");
      onAnswer(question);
    } else {
      setHint(`再想一想。提示：${question.hint}`);
    }
  }

  return (
    <div className="modal active" role="dialog" aria-modal="true">
      <div className="modal-card">
        <h3>{question.title}</h3>
        <div className="question-text">{question.text}</div>
        <div className="answer-row">
          <input value={answer} inputMode="decimal" autoComplete="off" placeholder="答案" onChange={(event) => setAnswer(event.target.value)} onKeyDown={(event) => event.key === "Enter" && submit()} />
          <button className="btn primary" type="button" onClick={submit}>确认</button>
        </div>
        <div className={`feedback${hint ? " warn" : ""}`}>{hint || "认真读题，答案可以直接输入数字。"}</div>
        <button className="btn full" type="button" onClick={onClose} style={{ marginTop: 10 }}>先不做</button>
      </div>
    </div>
  );
}
