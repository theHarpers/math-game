import { playItems, shopItems } from "../data/town.js";

export default function Header({ player, screen, onSwitch }) {
  const inMenu = screen === "welcome" || screen === "create";
  return (
    <header className="topbar">
      <div className="brand">
        <h1>宠物小镇</h1>
        <p>{inMenu ? "选择小朋友身份，进入自己的宠物生活。" : `${player.name}的小镇，第 ${player.day} 天。`}</p>
      </div>
      {!inMenu && (
        <div className="stats">
          <span className="pill">💰 <strong>{player.coins}</strong> 金币</span>
          <span className="pill">🎒 食物 <strong>{shopItems.reduce((sum, item) => sum + (player.inventory[item.id] || 0), 0)}</strong></span>
          <span className="pill">🧸 玩具 <strong>{playItems.reduce((sum, item) => sum + (player.toys?.[item.id] || 0), 0)}</strong></span>
          <span className="pill">⭐ 亲密 <strong>{player.bond}</strong></span>
          <button className="btn" type="button" onClick={onSwitch}>切换身份</button>
        </div>
      )}
    </header>
  );
}
