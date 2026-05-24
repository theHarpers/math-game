import { useEffect, useReducer, useRef, useState } from "react";
import FeedbackModal from "./components/FeedbackModal.jsx";
import Header from "./components/Header.jsx";
import InventoryModal from "./components/InventoryModal.jsx";
import QuestionModal from "./components/QuestionModal.jsx";
import CreatePlayerScreen from "./screens/CreatePlayerScreen.jsx";
import HomeScreen from "./screens/HomeScreen.jsx";
import MapScreen from "./screens/MapScreen.jsx";
import PlaceScreen from "./screens/PlaceScreen.jsx";
import WelcomeScreen from "./screens/WelcomeScreen.jsx";
import { activePlayer, gameReducer } from "./game/reducer.js";
import { loadStore, saveStore } from "./game/storage.js";
import { makePracticeTask, makeWorkTask } from "./game/questions.js";

export default function App() {
  const [initialStore, setInitialStore] = useState(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let alive = true;
    loadStore()
      .then((store) => alive && setInitialStore(store))
      .catch(() => {
        if (alive) setLoadError("读取存档失败，请稍后刷新。");
      });
    return () => {
      alive = false;
    };
  }, []);

  if (loadError) {
    return <div className="app"><div className="card">{loadError}</div></div>;
  }
  if (!initialStore) {
    return <div className="app"><div className="card">正在读取小镇存档...</div></div>;
  }

  return <GameApp initialStore={initialStore} />;
}

function GameApp({ initialStore }) {
  const [state, dispatch] = useReducer(gameReducer, { screen: "welcome", store: initialStore, feedback: null, question: null });
  const [list, setList] = useState(null);
  const player = activePlayer(state.store);
  const players = Object.values(state.store.players);

  const saveTimer = useRef(null);
  useEffect(() => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveStore(state.store).catch(() => {
        dispatch({ type: "feedback", feedback: { type: "warn", text: "存档暂时保存失败，请确认后端服务和数据库正常。" } });
      });
    }, 600);
    return () => clearTimeout(saveTimer.current);
  }, [state.store]);

  function go(screen) {
    dispatch({ type: "go", screen });
  }

  function move(placeId) {
    if (placeId === "map") go("map");
    else dispatch({ type: "move", placeId });
  }

  function startWork(kind) {
    const task = makeWorkTask(player.ageGroup, kind);
    dispatch({
      type: "question",
      question: { title: "打工小任务", ...task, onSuccess: { type: "finishWork", task } }
    });
  }

  function startChallenge(scene) {
    const task = makePracticeTask(player.ageGroup, scene);
    dispatch({
      type: "question",
      question: { title: "挑战小任务", ...task, onSuccess: { type: "finishChallenge" } }
    });
  }

  function answerQuestion(question) {
    dispatch({ type: question.onSuccess.type, ...question.onSuccess });
    dispatch({ type: "question", question: null });
  }

  function showBag() {
    setList("bag");
  }

  function showToys() {
    setList("toys");
  }

  function showTravel() {
    setList("travel");
  }

  function showDex() {
    setList("dex");
  }

  return (
    <div className="app">
      <Header player={player} screen={state.screen} onSwitch={() => go("welcome")} />
      {state.screen === "welcome" && <WelcomeScreen players={players} onSelect={(playerId) => dispatch({ type: "selectPlayer", playerId })} onCreate={() => go("create")} onDelete={(playerId) => dispatch({ type: "deletePlayer", playerId })} />}
      {state.screen === "create" && <CreatePlayerScreen onBack={() => go("welcome")} onCreate={(name, ageGroup, petType) => dispatch({ type: "createPlayer", name, ageGroup, petType })} />}
      {state.screen === "home" && <HomeScreen player={player} onMove={move} onFeed={(foodId) => dispatch({ type: "feed", foodId })} onClean={() => dispatch({ type: "clean" })} onShowToys={showToys} onShowTravel={() => go("map")} />}
      {state.screen === "map" && <MapScreen player={player} onMove={move} onHome={() => go("home")} />}
      {state.screen === "place" && (
        <PlaceScreen
          player={player}
          onBuyFood={(itemId) => dispatch({ type: "buyFood", itemId })}
          onBuyToy={(itemId) => dispatch({ type: "buyToy", itemId })}
          onBuyPlayItem={(itemId) => dispatch({ type: "buyPlayItem", itemId })}
          onMove={move}
          onWork={startWork}
          onPlayToy={(toyId) => dispatch({ type: "playToy", toyId })}
          onChallenge={startChallenge}
          onUnlockPet={(pet, cost) => dispatch({ type: "unlockPet", pet, cost })}
          onSwitchPet={(pet) => dispatch({ type: "switchPet", pet })}
          onShowBag={showBag}
          onShowDex={showDex}
        />
      )}
      <QuestionModal question={state.question} onAnswer={answerQuestion} onClose={() => dispatch({ type: "question", question: null })} />
      <FeedbackModal feedback={state.feedback} onClose={() => dispatch({ type: "feedback", feedback: null })} />
      <InventoryModal list={list} player={player} onClose={() => setList(null)} onMove={move} onFeed={(foodId) => dispatch({ type: "feed", foodId })} onPlayToy={(toyId) => dispatch({ type: "playToy", toyId })} onWear={(accessory) => dispatch({ type: "updatePlayer", player: { ...player, activeAccessory: accessory } })} onSwitchPet={(pet) => dispatch({ type: "switchPet", pet })} />
    </div>
  );
}
