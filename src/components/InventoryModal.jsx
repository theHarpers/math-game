import ItemRow from "./ItemRow.jsx";
import ListModal from "./ListModal.jsx";
import { petIcons, petNames, playItems, shopItems, toyItems } from "../data/town.js";

export default function InventoryModal({ list, player, onClose, onMove, onFeed, onPlayToy, onWear, onSwitchPet }) {
  if (!list) return null;
  if (list === "bag") {
    return (
      <ListModal title="背包" onClose={onClose}>
        {shopItems.map((item) => (
          <ItemRow key={item.id} icon={item.icon} title={`${item.name} × ${player.inventory[item.id] || 0}`} meta={`恢复饥饿 ${item.hunger} 点。`} buttonText="喂食" disabled={(player.inventory[item.id] || 0) <= 0} onClick={() => { onClose(); onFeed(item.id); }} />
        ))}
      </ListModal>
    );
  }
  if (list === "toys") {
    const owned = toyItems.filter((item) => player.ownedAccessories.includes(item.accessory));
    const toyCount = playItems.reduce((sum, item) => sum + (player.toys?.[item.id] || 0), 0);
    return (
      <ListModal title="玩具箱" onClose={onClose}>
        {toyCount === 0 && owned.length === 0 && (
          <ItemRow icon="🎁" title="玩具箱是空的" meta="去玩具店买弹弹球、风筝、飞盘或装饰。" buttonText="去玩具店" onClick={() => { onClose(); onMove("toy"); }} />
        )}
        {playItems.map((item) => (
          <ItemRow key={item.id} icon={item.icon} title={`${item.name} × ${player.toys?.[item.id] || 0}`} meta={`玩耍后快乐 +${item.happy}，会消耗 1 个。`} buttonText="玩耍" disabled={(player.toys?.[item.id] || 0) <= 0} onClick={() => { onClose(); onPlayToy(item.id); }} />
        ))}
        {owned.map((item) => (
          <ItemRow key={item.id} icon={item.icon} title={item.name} meta={player.activeAccessory === item.accessory ? "正在使用。" : "可以给宠物换上。"} buttonText="使用" onClick={() => { onWear(item.accessory); onClose(); }} />
        ))}
      </ListModal>
    );
  }
  if (list === "travel") {
    return (
      <ListModal title="出门去哪里？" onClose={onClose}>
        <ItemRow icon="🍪" title="食品店" meta="购买宠物食物。" buttonText="出发" onClick={() => { onClose(); onMove("food"); }} />
        <ItemRow icon="🎀" title="玩具店" meta="购买玩具和装饰。" buttonText="出发" onClick={() => { onClose(); onMove("toy"); }} />
        <ItemRow icon="🌳" title="公园" meta="散步、玩耍、做路线挑战。" buttonText="出发" onClick={() => { onClose(); onMove("park"); }} />
        <ItemRow icon="🗺️" title="小镇地图" meta="查看所有地点。" buttonText="打开" onClick={() => { onClose(); onMove("map"); }} />
      </ListModal>
    );
  }
  return (
    <ListModal title="宠物图鉴" onClose={onClose}>
      {["cat", "dog", "rabbit"].map((pet) => {
        const unlocked = player.unlockedPets.includes(pet);
        return (
          <ItemRow key={pet} icon={petIcons[pet]} title={petNames[pet]} meta={unlocked ? "已加入小镇。" : "还没有认识，需要去宠物中心。"} buttonText={unlocked ? "选择" : "未解锁"} disabled={!unlocked} onClick={() => { onSwitchPet(pet); onClose(); }} />
        );
      })}
    </ListModal>
  );
}
