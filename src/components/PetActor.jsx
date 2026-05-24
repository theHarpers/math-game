import { useEffect, useRef, useState } from "react";
import Pet from "./Pet.jsx";

const idlePoints = [
  { x: 430, y: 258 },
  { x: 505, y: 246 },
  { x: 590, y: 264 },
  { x: 670, y: 246 },
  { x: 760, y: 266 }
];

const moodPoints = {
  hungry: { x: 620, y: 252 },
  playful: { x: 300, y: 252 },
  dirty: { x: 1090, y: 246 },
  idle: { x: 520, y: 252 }
};

const actionPoints = {
  eat: { x: 670, y: 250 }
};

function randomBetween(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function pickNextPoint(current) {
  const choices = idlePoints.filter((point) => Math.abs(point.x - current.x) > 50);
  return choices[randomBetween(0, choices.length - 1)] || idlePoints[0];
}

export default function PetActor({ player, mood, message, petting, action, onInteract }) {
  const actorMood = petting ? "happy" : mood;
  const [position, setPosition] = useState(() => moodPoints[mood] || moodPoints.idle);
  const [activity, setActivity] = useState("idle");
  const [facing, setFacing] = useState("right");
  const roamTimer = useRef(null);
  const settleTimer = useRef(null);

  useEffect(() => () => {
    window.clearTimeout(roamTimer.current);
    window.clearTimeout(settleTimer.current);
  }, []);

  useEffect(() => {
    if (action) return;
    const target = moodPoints[mood] || moodPoints.idle;
    walkTo(target, 700);
  }, [mood, action]);

  useEffect(() => {
    window.clearTimeout(roamTimer.current);
    if (action) return;
    roamTimer.current = window.setTimeout(function roam() {
      const next = pickNextPoint(position);
      walkTo(next, 900);
      roamTimer.current = window.setTimeout(roam, randomBetween(4800, 8200));
    }, randomBetween(2600, 4600));
    return () => window.clearTimeout(roamTimer.current);
  }, [position, action]);

  useEffect(() => {
    if (!action) return;
    window.clearTimeout(roamTimer.current);
    window.clearTimeout(settleTimer.current);
    const target = actionPoints[action.type] || moodPoints.idle;
    walkTo(target, 650);
    settleTimer.current = window.setTimeout(() => setActivity(action.type), 700);
  }, [action]);

  function walkTo(target, settleDelay) {
    setFacing(target.x < position.x ? "left" : "right");
    setActivity("walk");
    setPosition(target);
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => setActivity("idle"), settleDelay);
  }

  return (
    <button
      className={`pet-actor mood-${actorMood} action-${activity} facing-${facing}`}
      type="button"
      onClick={onInteract}
      aria-label="摸摸宠物"
      style={{ left: position.x, top: position.y, bottom: "auto" }}
    >
      <span className="pet-shadow" />
      <span className="pet-sprite">
        <Pet type={player.petType} accessory={player.activeAccessory} mood={activity === "eat" ? "happy" : actorMood} action={activity} facing={facing} />
      </span>
      <span className="pet-thought">{activity === "eat" ? "嚼嚼嚼" : message}</span>
    </button>
  );
}
