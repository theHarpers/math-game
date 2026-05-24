import { useEffect, useRef, useState } from "react";
import Pet from "../components/Pet.jsx";
import { places, playItems, shopItems } from "../data/town.js";

const sceneSize = { width: 1800, height: 1080 };

const townStops = {
  home: { x: 275, y: 350, scrollX: 0, scrollY: 120, asset: "home.png", tone: "home" },
  work: { x: 710, y: 285, scrollX: 360, scrollY: 70, asset: "work.png", tone: "work" },
  food: { x: 1160, y: 390, scrollX: 760, scrollY: 160, asset: "food.png", tone: "food" },
  toy: { x: 760, y: 760, scrollX: 420, scrollY: 500, asset: "toy.png", tone: "toy" },
  park: { x: 1335, y: 740, scrollX: 960, scrollY: 480, asset: "park-gate.png", tone: "park" },
  center: { x: 1520, y: 455, scrollX: 1160, scrollY: 210, asset: "center.png", tone: "center" }
};

const townOrder = { home: 0, work: 1, food: 2, toy: 3, park: 4, center: 5 };
const placeIds = ["home", "work", "food", "toy", "park", "center"];
const assetBase = "/assets/kenney/isometric-buildings";

export default function MapScreen({ player, onMove, onHome }) {
  const currentPlace = places[player.location] || places.home;
  const recommended = recommendedPlace(player);
  const viewportRef = useRef(null);
  const currentId = player.location in places ? player.location : "home";
  const [petPosition, setPetPosition] = useState(() => petAnchor(currentId));
  const [petFacing, setPetFacing] = useState("right");
  const [petActivity, setPetActivity] = useState("idle");
  const walkTimer = useRef(null);
  // petFacing drives direction flip via Pet.jsx inline style

  useEffect(() => () => window.clearTimeout(walkTimer.current), []);

  useEffect(() => {
    const target = recommended !== player.location ? recommended : player.location;
    const nextPosition = petAnchor(currentId);
    setPetFacing(townOrder[recommended] < townOrder[currentId] ? "left" : "right");
    setPetPosition(nextPosition);
    window.requestAnimationFrame(() => {
      viewportRef.current?.scrollTo({
        left: townStops[target]?.scrollX || 0,
        top: townStops[target]?.scrollY || 0,
        behavior: "auto"
      });
    });
  }, [currentId, player.location, recommended]);

  function movePetOnStreet(event) {
    if (event.target.closest("button")) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nextPosition = {
      x: Math.min(Math.max(event.clientX - rect.left, 95), sceneSize.width - 120),
      y: Math.min(Math.max(event.clientY - rect.top, 265), sceneSize.height - 115)
    };
    setPetFacing(nextPosition.x < petPosition.x ? "left" : "right");
    setPetPosition(nextPosition);
    setPetActivity("walk");
    window.clearTimeout(walkTimer.current);
    walkTimer.current = window.setTimeout(() => setPetActivity("idle"), 750);
  }

  return (
    <section className="screen active">
      <div className="town-page">
        <div className="scene-header">
          <div>
            <h2 className="section-title">小镇街道</h2>
            <p className="muted">现在在 {currentPlace.name} 附近。</p>
          </div>
          <div className="street-status">
            <span className="pill">📍 <strong>{currentPlace.name}</strong></span>
            {recommended !== player.location && <span className="pill">✨ 推荐 <strong>{places[recommended].name}</strong></span>}
          </div>
        </div>
        <div className="town-viewport" ref={viewportRef}>
          <div className="town-scene town-scene-2d" style={{ width: sceneSize.width, height: sceneSize.height }} onClick={movePetOnStreet}>
            <span className="town-sky-layer hills" />
            <span className="town-sky-layer clouds one" />
            <span className="town-sky-layer clouds two" />
            <span className="town-zone home-zone"><span>家门口</span></span>
            <span className="town-zone market-zone"><span>商业街</span></span>
            <span className="town-zone play-zone"><span>玩具小路</span></span>
            <span className="town-zone park-zone"><span>公园草地</span></span>
            <span className="iso-road main" />
            <span className="iso-road branch one" />
            <span className="iso-road branch two" />
            <span className="iso-plaza" />
            <span className="town-tree tree-a" />
            <span className="town-tree tree-b" />
            <span className="town-tree tree-c" />
            <span className="town-tree tree-d" />
            <span className="town-pond" />
            <span className="town-flowerbed flower-a" />
            <span className="town-flowerbed flower-b" />
            <span className="town-lamp lamp-a" />
            <span className="town-lamp lamp-b" />
            {recommended !== currentId && <RouteHint from={currentId} to={recommended} />}
            {placeIds.map((id) => (
              <MapPlace
                key={id}
                id={id}
                place={places[id]}
                current={player.location === id}
                attention={recommended === id}
                onClick={id === "home" ? onHome : () => onMove(id)}
              />
            ))}
            <div
              className="town-pet town-pet-2d"
              style={{ left: petPosition.x - 48, top: petPosition.y - 94, zIndex: Math.round(petPosition.y + 30) }}
            >
              <span className="town-pet-shadow" />
              <span
                className="town-pet-scale"
              >
                <Pet type={player.petType} accessory={player.activeAccessory} mood="idle" action={petActivity} facing={petFacing} />
              </span>
            </div>
          </div>
        </div>
        <div className="town-dock" aria-label="小镇地点">
          {Object.entries(places).map(([id, place]) => (
            <button key={id} type="button" onClick={() => id === "home" ? onHome() : onMove(id)}>
              <span>{place.icon}</span>
              {place.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function MapPlace({ id, place, current, attention, onClick }) {
  function handleClick(event) {
    event.stopPropagation();
    onClick();
  }

  const stop = townStops[id];

  return (
    <button
      className={`map-place ${id} ${stop.tone}${current ? " current" : ""}${attention ? " attention" : ""}`}
      type="button"
      onClick={handleClick}
      aria-label={place.name}
      style={{ left: stop.x, top: stop.y, zIndex: Math.round(stop.y) }}
    >
      <span className="map-place-base" />
      <img className="map-building" src={`${assetBase}/${stop.asset}`} alt="" draggable="false" />
      <span className="map-sign">{place.icon}</span>
      <span className="map-label">{place.name}</span>
      {current && <span className="town-marker">现在</span>}
      {attention && !current && <span className="town-marker recommend">推荐</span>}
    </button>
  );
}

function RouteHint({ from, to }) {
  const start = petAnchor(from);
  const end = petAnchor(to);
  const left = Math.min(start.x, end.x);
  const top = Math.min(start.y, end.y);
  const width = Math.abs(start.x - end.x) || 1;
  const height = Math.abs(start.y - end.y) || 1;
  return (
    <span className="route-hint" style={{ left, top, width, height, zIndex: Math.max(start.y, end.y) - 1 }}>
      <span /><span /><span /><span /><span />
    </span>
  );
}

function petAnchor(id) {
  const stop = townStops[id] || townStops.home;
  return { x: stop.x + 58, y: stop.y + 210 };
}

function recommendedPlace(player) {
  const foodCount = shopItems.reduce((sum, item) => sum + (player.inventory?.[item.id] || 0), 0);
  const toyCount = playItems.reduce((sum, item) => sum + (player.toys?.[item.id] || 0), 0);
  if (player.stats.hunger < 45 && foodCount === 0) return player.coins < 4 ? "work" : "food";
  if (player.stats.hunger < 45) return "home";
  if (player.stats.happy < 45 && toyCount === 0) return player.coins < 6 ? "work" : "toy";
  if (player.stats.happy < 45) return "park";
  if (player.stats.clean < 45) return "home";
  if (player.coins < 6) return "work";
  return "park";
}
