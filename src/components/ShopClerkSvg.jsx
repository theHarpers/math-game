const shopkeeperAssets = {
  food: "/assets/game/shopkeeper-food.png",
  toy: "/assets/game/shopkeeper-toy.png",
  work: "/assets/game/shopkeeper-work.png",
  center: "/assets/game/shopkeeper-center.png"
};

const shopkeeperLabels = {
  food: "食品店售货员",
  toy: "玩具店售货员",
  work: "打工站工作人员",
  center: "宠物中心工作人员"
};

export default function ShopClerkSvg({ variant = "food" }) {
  const src = shopkeeperAssets[variant] || shopkeeperAssets.food;

  return (
    <span className={`shop-clerk shop-clerk-${variant}`} aria-hidden="true">
      <img src={src} alt={shopkeeperLabels[variant] || "小镇工作人员"} draggable="false" />
    </span>
  );
}
