export const places = {
  home: { name: "家", icon: "🏠", x: 0, y: 0, intro: "小屋里可以喂食、玩耍、清洁和休息。" },
  work: { name: "打工站", icon: "📮", x: 2, y: 0, intro: "完成小镇工作，赚金币照顾宠物。" },
  food: { name: "食品店", icon: "🍪", x: 4, y: 1, intro: "购买食物，练习单价、数量和总价。" },
  park: { name: "公园", icon: "🌳", x: 1, y: 3, intro: "散步和收集果子，练习路线和平均分。" },
  toy: { name: "玩具店", icon: "🎀", x: 3, y: 3, intro: "购买玩耍道具和装饰，玩具会在玩耍时消耗。" },
  center: { name: "宠物中心", icon: "🥚", x: 4, y: 4, intro: "用金币和亲密度认识新宠物。" }
};

export const petNames = { cat: "小云", dog: "可可", rabbit: "雪球" };
export const petIcons = { cat: "🐱", dog: "🐶", rabbit: "🐰" };

export const shopItems = [
  { id: "cookie", name: "小饼干", icon: "🍪", price: 4, hunger: 10, asset: "cookie-chocolate.png", desc: "便宜，适合补一点饥饿。" },
  { id: "fish", name: "鱼干", icon: "🐟", price: 7, hunger: 18, asset: "fish.png", desc: "恢复更多。" },
  { id: "basket", name: "水果篮", icon: "🍓", price: 12, hunger: 25, asset: "strawberry.png", extraAssets: ["grapes.png", "apple.png"], desc: "适合很饿时。" },
  { id: "snackPack", name: "点心包", icon: "🥨", price: 15, hunger: 34, asset: "bag.png", extraAssets: ["sandwich.png", "bread.png"], desc: "大份食物。" }
];

export const playItems = [
  { id: "ball", name: "弹弹球", icon: "🟢", price: 6, happy: 14, desc: "适合在草地上追着玩，用完会消耗 1 个。" },
  { id: "kite", name: "小风筝", icon: "🪁", price: 9, happy: 20, desc: "适合去公园放风筝，用完会消耗 1 个。" },
  { id: "frisbee", name: "飞盘", icon: "🥏", price: 12, happy: 26, desc: "宠物会跑得更开心，用完会消耗 1 个。" }
];

export const toyItems = [
  { id: "hat", name: "蓝色小帽", icon: "🎩", price: 18, accessory: "hat", desc: "戴上后更精神。" },
  { id: "bow", name: "粉色蝴蝶结", icon: "🎀", price: 16, accessory: "bow", desc: "适合拍照。" },
  { id: "scarf", name: "薄荷围巾", icon: "🧣", price: 20, accessory: "scarf", desc: "散步时很可爱。" }
];
