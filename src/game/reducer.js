import {
  buyFood,
  buyPlayItem,
  buyToy,
  cleanPet,
  ensurePlayerState,
  feedPet,
  finishChallenge,
  finishWork,
  movePlayer,
  nextDay,
  playWithToy,
  unlockPet,
  walkPet
} from "./rules.js";
import { makePlayer } from "./initialState.js";

export function activePlayer(store) {
  return ensurePlayerState(store.players[store.activePlayerId] || Object.values(store.players)[0]);
}

export function gameReducer(state, action) {
  switch (action.type) {
    case "go":
      return { ...state, screen: action.screen };
    case "selectPlayer":
      return { ...state, screen: "home", store: { ...state.store, activePlayerId: action.playerId } };
    case "createPlayer": {
      const player = makePlayer(action.name, action.ageGroup, action.petType);
      return {
        ...state,
        screen: "home",
        store: {
          activePlayerId: player.id,
          players: { ...state.store.players, [player.id]: player }
        }
      };
    }
    case "updatePlayer":
      return updateActivePlayer(state, () => action.player);
    case "move":
      return updateActivePlayer({ ...state, screen: action.placeId === "home" ? "home" : "place" }, (player) => movePlayer(player, action.placeId));
    case "buyFood":
      return withResult(state, buyFood(activePlayer(state.store), action.itemId));
    case "buyToy":
      return withResult(state, buyToy(activePlayer(state.store), action.itemId));
    case "buyPlayItem":
      return withResult(state, buyPlayItem(activePlayer(state.store), action.itemId));
    case "feed":
      return withResult(state, feedPet(activePlayer(state.store), action.foodId));
    case "clean":
      return withMessage(state, cleanPet(activePlayer(state.store)));
    case "walk":
      return withResult(state, walkPet(activePlayer(state.store)));
    case "playToy":
      return withResult(state, playWithToy(activePlayer(state.store), action.toyId));
    case "finishWork":
      return withMessage(state, finishWork(activePlayer(state.store), action.task));
    case "finishChallenge":
      return withMessage(state, { player: finishChallenge(activePlayer(state.store)), message: "挑战完成，获得 3 金币，亲密度 +1。" });
    case "unlockPet":
      return withResult(state, unlockPet(activePlayer(state.store), action.pet, action.cost));
    case "switchPet":
      return updateActivePlayer({ ...state, screen: "home", feedback: { type: "good", text: "已经切换宠物。" } }, (player) => ({ ...player, petType: action.pet }));
    case "deletePlayer": {
      const without = { ...state.store.players };
      delete without[action.playerId];
      const remaining = Object.keys(without);
      if (remaining.length === 0) {
        return { ...state, screen: "welcome", store: { activePlayerId: "", players: {} }, feedback: { type: "warn", text: "已删除最后一个存档。请新建小朋友开始游戏。" } };
      }
      const newActive = remaining.includes(state.store.activePlayerId) ? state.store.activePlayerId : remaining[0];
      return {
        ...state,
        screen: newActive === state.store.activePlayerId ? state.screen : "welcome",
        store: { activePlayerId: newActive, players: without },
        feedback: { type: "warn", text: "已删除存档。" }
      };
    }
    case "nextDay":
      return updateActivePlayer({ ...state, feedback: { type: "good", text: "新的一天开始了。获得 2 个零花金币，宠物也有了新的需求。" } }, nextDay);
    case "feedback":
      return { ...state, feedback: action.feedback };
    case "question":
      return { ...state, question: action.question };
    default:
      return state;
  }
}

function withResult(state, result) {
  return updateActivePlayer(
    { ...state, feedback: { type: result.ok ? "good" : "warn", text: result.message } },
    () => result.player
  );
}

function withMessage(state, result) {
  return updateActivePlayer({ ...state, feedback: { type: "good", text: result.message } }, () => result.player);
}

function updateActivePlayer(state, update) {
  const player = activePlayer(state.store);
  const updated = ensurePlayerState(update(player));
  return {
    ...state,
    store: {
      ...state.store,
      players: { ...state.store.players, [updated.id]: updated }
    }
  };
}
