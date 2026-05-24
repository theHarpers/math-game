import { useRef } from "react";

// Vite-imported assets: each gets a content-hashed URL at build time so the
// browser can cache them with immutable / max-age=31536000 and never
// re-download the same bytes again.
import catSitUrl    from "../assets/game/cat-sit.png";
import catWalkUrl   from "../assets/game/cat-walk.png";
import catRunUrl    from "../assets/game/cat-run.png";
import catEatUrl    from "../assets/game/cat-eat-v3.png";
import catHappyUrl  from "../assets/game/cat-happy-v3.png";
import catHungryUrl from "../assets/game/cat-hungry.png";
import catSleepUrl  from "../assets/game/cat-sleep.png";

import dogSitUrl  from "../assets/game/dog-sit.png";
import dogWalkUrl from "../assets/game/dog-walk.png";
import dogRestUrl from "../assets/game/dog-rest.png";
import dogBegUrl  from "../assets/game/dog-beg.png";
import dogEatUrl  from "../assets/game/dog-eat.png";
import dogHappyUrl from "../assets/game/dog-happy.png";
import dogPlayUrl from "../assets/game/dog-play.png";
import dogRunUrl  from "../assets/game/dog-run.png";

import rabbitSitUrl  from "../assets/game/rabbit-sit.png";
import rabbitWalkUrl from "../assets/game/rabbit-walk.png";
import rabbitRestUrl from "../assets/game/rabbit-rest.png";
import rabbitEatUrl  from "../assets/game/rabbit-eat.png";
import rabbitRunUrl  from "../assets/game/rabbit-run.png";
import rabbitHappyUrl from "../assets/game/rabbit-happy.png";
import rabbitBegUrl  from "../assets/game/rabbit-beg.png";

// Per-type image maps: activity takes priority over mood.
const IMAGE_MAPS = {
  cat: {
    activity: { walk: catWalkUrl, run: catRunUrl, eat: catEatUrl },
    mood: { happy: catHappyUrl, playful: catHappyUrl, hungry: catHungryUrl, dirty: catSitUrl, idle: catSitUrl, sleep: catSleepUrl },
  },
  dog: {
    activity: { walk: dogWalkUrl, run: dogRunUrl, eat: dogEatUrl },
    mood: { happy: dogHappyUrl, playful: dogPlayUrl, hungry: dogBegUrl, dirty: dogSitUrl, idle: dogSitUrl, rest: dogRestUrl },
  },
  rabbit: {
    activity: { walk: rabbitWalkUrl, run: rabbitRunUrl, eat: rabbitEatUrl },
    mood: { happy: rabbitHappyUrl, playful: rabbitHappyUrl, hungry: rabbitBegUrl, dirty: rabbitSitUrl, idle: rabbitSitUrl, rest: rabbitRestUrl },
  },
};

function getSrc(type, activity, mood) {
  const maps = IMAGE_MAPS[type];
  if (!maps) return null;
  return maps.activity[activity] || maps.mood[mood] || maps.mood.idle;
}

export default function Pet({ type = "cat", accessory = "", mood = "idle", action = "idle", facing = "right", preview = false }) {
  const retryTimer = useRef(null);

  // All pet types now render as PNG images.
  const src = getSrc(type, action, mood);
  if (!src) return null;

  const cls = `pet ${type}-png mood-${mood} action-${action}${preview ? " preview" : ""}`;
  // All pet images face left by default. Flip img to face right.
  const imgFlip = facing === "left" ? {} : { transform: "scaleX(-1)" };

  function handleImgError(e) {
    const el = e.currentTarget;
    window.clearTimeout(retryTimer.current);
    retryTimer.current = window.setTimeout(() => {
      el.src = "";
      el.src = src;
    }, 800);
  }

  return (
    <div className={cls} aria-hidden="true">
      <img src={src} alt="" draggable="false" style={imgFlip} onError={handleImgError} />
    </div>
  );
}
