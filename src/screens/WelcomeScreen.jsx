import { useState } from "react";
import Pet from "../components/Pet.jsx";
import { petIcons, petNames } from "../data/town.js";

export default function WelcomeScreen({ players, onSelect, onCreate, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(null);

  return (
    <section className="screen active">
      <div className="hero">
        <div className="hero-inner">
          <div>
            <h2>欢迎回到宠物小镇</h2>
            <p>每个小朋友都有自己的宠物、金币、背包和进度。先选择身份，再去照顾宠物、打工赚钱、买食物和解锁新伙伴。</p>
          </div>
          <div className="pet-preview">
            <Pet type="cat" preview />
          </div>
        </div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h2 className="section-title">选择小朋友</h2>
        <div className="player-grid">
          {players.map((player) => (
            <div className="player-card-wrapper" key={player.id}>
              {confirmDelete === player.id ? (
                <div className="player-card confirm-delete">
                  <p>确定删除 <strong>{player.name}</strong> 的存档？</p>
                  <p className="muted">宠物、金币和进度都会被清除。</p>
                  <div className="confirm-actions">
                    <button className="btn" type="button" onClick={() => setConfirmDelete(null)}>取消</button>
                    <button className="btn danger" type="button" onClick={() => { onDelete(player.id); setConfirmDelete(null); }}>确认删除</button>
                  </div>
                </div>
              ) : (
                <>
                  <button className="player-card" type="button" onClick={() => onSelect(player.id)}>
                    <div>
                      <div className="player-name">{petIcons[player.petType]} {player.name}</div>
                      <div className="player-meta">{player.ageGroup} 岁<br />{petNames[player.petType]} · 第 {player.day} 天</div>
                    </div>
                    <span className="pill">💰 {player.coins}　⭐ {player.bond}</span>
                  </button>
                  <button className="player-delete-btn" type="button" onClick={(e) => { e.stopPropagation(); setConfirmDelete(player.id); }} aria-label={`删除 ${player.name}`} title={`删除 ${player.name}`}>
                    ×
                  </button>
                </>
              )}
            </div>
          ))}
          <button className="player-card add" type="button" onClick={onCreate}>
            <strong>＋ 新建小朋友</strong>
            <span>创建独立存档</span>
          </button>
        </div>
      </div>
    </section>
  );
}
