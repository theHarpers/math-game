import { useState } from "react";

export default function CreatePlayerScreen({ onCreate, onBack }) {
  const [name, setName] = useState("");
  const [ageGroup, setAgeGroup] = useState("6-8");
  const [petType, setPetType] = useState("cat");

  return (
    <section className="screen active">
      <div className="card">
        <h2 className="section-title">新建小朋友</h2>
        <div className="form-grid">
          <div>
            <label htmlFor="newName">名字</label>
            <input id="newName" maxLength="12" placeholder="例如：小雨" value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <div>
            <label htmlFor="newAge">年龄路径</label>
            <select id="newAge" value={ageGroup} onChange={(event) => setAgeGroup(event.target.value)}>
              <option value="6-8">6-8 岁：进阶加减、乘除、余数</option>
              <option value="9-12">9-12 岁：多步预算、比例、复杂应用</option>
            </select>
          </div>
          <div>
            <label htmlFor="newPet">第一只宠物</label>
            <select id="newPet" value={petType} onChange={(event) => setPetType(event.target.value)}>
              <option value="cat">小橘猫</option>
              <option value="dog">小棕狗</option>
              <option value="rabbit">小白兔</option>
            </select>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn primary" type="button" onClick={() => onCreate(name.trim() || "小主人", ageGroup, petType)}>进入小屋</button>
            <button className="btn" type="button" onClick={onBack}>返回</button>
          </div>
        </div>
      </div>
    </section>
  );
}
