import { playItems, shopItems, toyItems } from "../data/town.js";

export function clamp(value) {
  return Math.max(0, Math.min(100, value));
}

export function inventoryFoodCount(player) {
  return shopItems.reduce((sum, item) => sum + (player.inventory[item.id] || 0), 0);
}

export function toyInventoryCount(player) {
  return playItems.reduce((sum, item) => sum + (player.toys?.[item.id] || 0), 0);
}

export function findFood(id) {
  return shopItems.find((item) => item.id === id);
}

export function findToy(id) {
  return toyItems.find((item) => item.id === id);
}

export function findPlayItem(id) {
  return playItems.find((item) => item.id === id);
}

export function ensurePlayerState(player) {
  const next = {
    ...player,
    inventory: player.inventory || { cookie: 1, fish: 0, basket: 0, snackPack: 0 },
    toys: player.toys || { ball: 0, kite: 0, frisbee: 0 },
    stats: player.stats || { hunger: 42, happy: 58, clean: 68 },
    ownedAccessories: player.ownedAccessories || [],
    unlockedPets: player.unlockedPets || [player.petType || "cat"]
  };
  if (!next.dailyGoal) next.dailyGoal = makeDailyGoal(next);
  return next;
}

export function makeDailyGoal(player) {
  if (player.stats.hunger < 55 || inventoryFoodCount(player) > 0) {
    return goal("feed", "准备一份食物", "让宠物吃饱一点。背包有食物就直接喂，没有就去食品店购买。", 3, 1);
  }
  if (player.stats.happy < 48) {
    return goal("park", "去公园玩一会儿", "准备一个玩具，带宠物去公园玩耍。", 3, 1);
  }
  if (player.stats.clean < 48) {
    return goal("clean", "洗得干干净净", "在小屋给宠物洗澡，清洁值会上升。", 3, 1);
  }
  return goal("work", "完成一份小镇工作", "去打工站完成一道数学任务，赚金币照顾宠物。", 4, 1);
}

function goal(type, title, text, rewardCoins, rewardBond) {
  return { type, title, text, rewardCoins, rewardBond, completed: false };
}

export function completeDailyGoal(player, type) {
  const goal = player.dailyGoal;
  if (!goal || goal.completed || goal.type !== type) return { player, message: "" };
  return {
    player: {
      ...player,
      coins: player.coins + goal.rewardCoins,
      bond: player.bond + goal.rewardBond,
      dailyGoal: { ...goal, completed: true }
    },
    message: `今日目标完成：${goal.title}。奖励 ${goal.rewardCoins} 金币，亲密度 +${goal.rewardBond}。`
  };
}

export function movePlayer(player, placeId) {
  return {
    ...player,
    location: placeId,
    stats: { ...player.stats, happy: clamp(player.stats.happy - 1) }
  };
}

export function buyFood(player, itemId) {
  const item = findFood(itemId);
  if (!item) return { player, ok: false, message: "没有找到这个食物。" };
  if (player.coins < item.price) return { player, ok: false, message: `${item.name}需要 ${item.price} 金币，但你只有 ${player.coins}。先去打工站赚钱。` };
  return {
    player: {
      ...player,
      coins: player.coins - item.price,
      inventory: { ...player.inventory, [item.id]: (player.inventory[item.id] || 0) + 1 }
    },
    ok: true,
    message: `买到了 ${item.name}，还剩 ${player.coins - item.price} 金币。`
  };
}

export function buyToy(player, itemId) {
  const item = findToy(itemId);
  if (!item) return { player, ok: false, message: "没有找到这个装饰。" };
  if (player.coins < item.price) return { player, ok: false, message: `${item.name}需要 ${item.price} 金币，但你只有 ${player.coins}。` };
  return {
    player: {
      ...player,
      coins: player.coins - item.price,
      bond: player.bond + 1,
      ownedAccessories: player.ownedAccessories.includes(item.accessory)
        ? player.ownedAccessories
        : [...player.ownedAccessories, item.accessory],
      activeAccessory: item.accessory
    },
    ok: true,
    message: `买到了${item.name}，宠物马上戴上了。`
  };
}

export function buyPlayItem(player, itemId) {
  const item = findPlayItem(itemId);
  if (!item) return { player, ok: false, message: "没有找到这个玩具。" };
  if (player.coins < item.price) return { player, ok: false, message: `${item.name}需要 ${item.price} 金币，但你只有 ${player.coins}。先去打工站赚钱。` };
  return {
    player: {
      ...player,
      coins: player.coins - item.price,
      toys: { ...player.toys, [item.id]: (player.toys?.[item.id] || 0) + 1 }
    },
    ok: true,
    message: `买到了 ${item.name}，还剩 ${player.coins - item.price} 金币。`
  };
}

export function feedPet(player, foodId) {
  const id = foodId || shopItems.find((item) => (player.inventory[item.id] || 0) > 0)?.id;
  if (!id) return { player, ok: false, message: "背包里没有食物。去食品店购买，金币不够就先去打工站。" };
  const item = findFood(id);
  const fed = {
    ...player,
    bond: player.bond + 1,
    inventory: { ...player.inventory, [id]: player.inventory[id] - 1 },
    stats: { ...player.stats, hunger: clamp(player.stats.hunger + item.hunger) }
  };
  const completed = completeDailyGoal(fed, "feed");
  return {
    player: completed.player,
    ok: true,
    message: `宠物吃完${item.name}，开心地转了一圈。${completed.message ? ` ${completed.message}` : ""}`
  };
}

export function cleanPet(player) {
  const cleaned = {
    ...player,
    bond: player.bond + 1,
    stats: { ...player.stats, clean: clamp(player.stats.clean + 32) }
  };
  const completed = completeDailyGoal(cleaned, "clean");
  return { player: completed.player, message: `宠物洗得干干净净，毛毛变蓬松了。${completed.message ? ` ${completed.message}` : ""}` };
}

export function walkPet(player) {
  return playWithToy(player);
}

export function playWithToy(player, toyId) {
  const id = toyId || playItems.find((item) => (player.toys?.[item.id] || 0) > 0)?.id;
  if (!id) return { player, ok: false, message: "玩具箱里没有可用玩具。先去玩具店买弹弹球、风筝或飞盘。" };
  const item = findPlayItem(id);
  if (!item) return { player, ok: false, message: "没有找到这个玩具。" };
  if ((player.toys?.[id] || 0) <= 0) return { player, ok: false, message: `${item.name}已经用完了，先去玩具店补充。` };
  const played = {
    ...player,
    bond: player.bond + 1,
    toys: { ...player.toys, [id]: (player.toys?.[id] || 0) - 1 },
    stats: {
      ...player.stats,
      happy: clamp(player.stats.happy + item.happy),
      clean: clamp(player.stats.clean - 5)
    }
  };
  const completed = completeDailyGoal(played, "park");
  return {
    player: completed.player,
    ok: true,
    message: `宠物玩了${item.name}，快乐值上升了。${completed.message ? ` ${completed.message}` : ""}`
  };
}

export function finishWork(player, task) {
  const worked = {
    ...player,
    coins: player.coins + task.reward,
    bond: player.bond + 1,
    inventory: task.food ? { ...player.inventory, cookie: (player.inventory.cookie || 0) + 1 } : player.inventory
  };
  const completed = completeDailyGoal(worked, "work");
  return {
    player: completed.player,
    message: `工作完成，获得 ${task.reward} 金币${task.food ? "和 1 个小饼干" : ""}。${completed.message ? ` ${completed.message}` : ""}`
  };
}

export function finishChallenge(player) {
  return {
    ...player,
    coins: player.coins + 3,
    bond: player.bond + 1
  };
}

export function unlockPet(player, pet, cost) {
  if (player.unlockedPets.includes(pet)) return { player: { ...player, petType: pet }, ok: true, message: "已经切换宠物。" };
  if (player.coins < cost || player.bond < 8) {
    return { player, ok: false, message: `还需要 ${cost} 金币和 8 点亲密度。现在金币 ${player.coins}，亲密度 ${player.bond}。` };
  }
  return {
    player: {
      ...player,
      coins: player.coins - cost,
      petType: pet,
      unlockedPets: [...player.unlockedPets, pet]
    },
    ok: true,
    message: "新宠物加入了小镇。"
  };
}

export function nextDay(player) {
  const next = {
    ...player,
    day: player.day + 1,
    coins: player.coins + 2,
    stats: {
      hunger: clamp(player.stats.hunger - randomBetween(16, 24)),
      happy: clamp(player.stats.happy - randomBetween(8, 16)),
      clean: clamp(player.stats.clean - randomBetween(10, 18))
    }
  };
  return { ...next, dailyGoal: makeDailyGoal(next) };
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
