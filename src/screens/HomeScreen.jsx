import { useEffect, useRef, useState } from "react";
import RoomScene from "../components/RoomScene.jsx";
import StatBar from "../components/StatBar.jsx";
import { inventoryFoodCount } from "../game/rules.js";
import { petNames } from "../data/town.js";

export default function HomeScreen({ player, onMove, onFeed, onClean, onShowToys, onShowTravel }) {
  const name = petNames[player.petType];
  const mood = petMood(player);
  const [petting, setPetting] = useState(false);
  const [petAction, setPetAction] = useState(null);
  const petTimer = useRef(null);
  const feedTimer = useRef(null);

  useEffect(() => () => {
    window.clearTimeout(petTimer.current);
    window.clearTimeout(feedTimer.current);
  }, []);

  function touchPet() {
    window.clearTimeout(petTimer.current);
    setPetting(true);
    petTimer.current = window.setTimeout(() => setPetting(false), 1400);
  }

  function feedPetFromRoom() {
    window.clearTimeout(feedTimer.current);
    setPetAction({ type: "eat", id: Date.now() });
    feedTimer.current = window.setTimeout(() => {
      onFeed();
      setPetAction(null);
    }, 1500);
  }

  return (
    <section className="screen active">
      <div className="home-layout">
        <RoomScene
          player={player}
          mood={mood}
          speech={needSentence(player, name)}
          petMessage={petting ? "喜欢你摸摸" : petThought(player)}
          petting={petting}
          petAction={petAction}
          onPet={touchPet}
          onFeed={feedPetFromRoom}
          onClean={onClean}
          onShowToys={onShowToys}
          onShowTravel={onShowTravel}
          onWork={() => onMove("work")}
        />
        <div className="home-hud">
          <div>
            <h2 className="section-title">{player.name}的小屋</h2>
            <p className="muted">{homeHint(player)}</p>
          </div>
          <DailyGoal goal={player.dailyGoal} />
          <div className="meters">
            <StatBar label="饥饿" value={player.stats.hunger} />
            <StatBar label="快乐" value={player.stats.happy} />
            <StatBar label="清洁" value={player.stats.clean} />
          </div>
        </div>
      </div>
    </section>
  );
}

function petMood(player) {
  if (player.stats.hunger < 35) return "hungry";
  if (player.stats.clean < 35) return "dirty";
  if (player.stats.happy < 35) return "playful";
  return "idle";
}

function DailyGoal({ goal }) {
  return (
    <div className={`goal-card${goal.completed ? " done" : ""}`}>
      <strong>{goal.completed ? "今日目标已完成" : `今日目标：${goal.title}`}</strong>
      <span>{goal.completed ? "可以继续自由照顾宠物，明天会有新的小目标。" : goal.text}</span>
    </div>
  );
}

function needSentence(player, name) {
  if (player.stats.hunger < 35) return `${name}肚子咕咕叫，想吃点东西。`;
  if (player.stats.happy < 35) return `${name}有点无聊，想去公园玩。`;
  if (player.stats.clean < 35) return `${name}毛毛有点乱，想洗澡。`;
  return `${name}今天状态不错，可以去小镇逛逛。`;
}

function petThought(player) {
  if (player.stats.hunger < 35) return "想吃饭";
  if (player.stats.clean < 35) return "想洗澡";
  if (player.stats.happy < 35) return "想玩耍";
  return "摸摸我";
}

function homeHint(player) {
  if (player.stats.hunger < 35 && inventoryFoodCount(player) === 0) return "背包里没有食物。建议先去打工站赚钱，再去食品店购物。";
  if (player.stats.hunger < 55 && inventoryFoodCount(player) > 0) return "背包里有食物，可以先喂宠物。";
  return "选择一个行动。数学主要出现在打工和挑战任务里。";
}
