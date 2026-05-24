import { makeDailyGoal } from "./rules.js";

export function makePlayer(name, ageGroup, petType) {
  const player = {
    id: `p${Date.now()}${Math.floor(Math.random() * 1000)}`,
    name,
    ageGroup,
    petType,
    day: 1,
    coins: 18,
    bond: 0,
    location: "home",
    stats: { hunger: 42, happy: 58, clean: 68 },
    inventory: { cookie: 1, fish: 0, basket: 0, snackPack: 0 },
    toys: { ball: 0, kite: 0, frisbee: 0 },
    ownedAccessories: [],
    activeAccessory: "",
    unlockedPets: [petType]
  };
  player.dailyGoal = makeDailyGoal(player);
  return player;
}

export function makeInitialStore() {
  const first = makePlayer("小雨", "6-8", "cat");
  return { activePlayerId: first.id, players: { [first.id]: first } };
}
