import { useEffect, useRef, useState } from "react";
import PetActor from "./PetActor.jsx";
import RoomObject from "./RoomObject.jsx";

const zones = [
  { id: "toy", label: "玩具角", x: 0 },
  { id: "life", label: "生活区", x: 310 },
  { id: "entry", label: "门口", x: 710 },
  { id: "bath", label: "浴室角", x: 1010 }
];

export default function RoomScene({ player, mood, speech, petMessage, petting, petAction, onPet, onFeed, onClean, onShowToys, onShowTravel, onWork }) {
  const viewportRef = useRef(null);
  const dragRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const target = mood === "playful" ? "toy" : mood === "dirty" ? "bath" : "life";
    window.requestAnimationFrame(() => scrollToZone(target, "auto"));
  }, [mood]);

  function scrollToZone(zoneId, behavior = "smooth") {
    const zone = zones.find((item) => item.id === zoneId);
    if (!zone || !viewportRef.current) return;
    viewportRef.current.scrollTo({ left: zone.x, behavior });
  }

  function startDrag(event) {
    if (event.target.closest("button")) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScroll: viewportRef.current.scrollLeft
    };
    viewportRef.current.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function drag(event) {
    if (!dragRef.current) return;
    const distance = event.clientX - dragRef.current.startX;
    viewportRef.current.scrollLeft = dragRef.current.startScroll - distance;
  }

  function stopDrag() {
    dragRef.current = null;
    setDragging(false);
  }

  return (
    <div className="room-shell">
      <div className="scene-speech">{speech}</div>
      <div
        className={`room-viewport${dragging ? " dragging" : ""}`}
        ref={viewportRef}
        onPointerDown={startDrag}
        onPointerMove={drag}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onPointerLeave={stopDrag}
      >
        <div className={`room-scene scene-${mood}`}>
          <div className="room-window">
            <span className="curtain left" />
            <span className="curtain right" />
            <span className="sun-mark" />
          </div>
          <RoomObject id="doorway" label="出门" onClick={onShowTravel}>
            <span className="door-frame">
              <span className="door-panel" />
              <span className="door-mat" />
            </span>
          </RoomObject>
          <RoomObject id="toy-corner" label="玩具箱" onClick={onShowToys} attention={mood === "playful"}>
            <span className="wall-shelf">
              <span className="toy-ball" />
              <span className="toy-block one" />
              <span className="toy-block two" />
            </span>
            <span className="toy-chest">
              <span />
            </span>
          </RoomObject>
          <RoomObject id="wash-corner" label="清洁角" onClick={onClean} attention={mood === "dirty"}>
            <span className="tile-backsplash" />
            <span className="wash-tub-shape">
              <span className="faucet" />
              <span className="bath-bubble b1" />
              <span className="bath-bubble b2" />
            </span>
          </RoomObject>
          <RoomObject id="work-desk" label="任务桌" onClick={onWork}>
            <span className="desk-lamp" />
            <span className="study-desk">
              <span className="open-book" />
            </span>
          </RoomObject>
          <RoomObject id="food-nook" label="食盆" onClick={onFeed} attention={mood === "hungry"}>
            <span className="food-mat" />
            <span className="food-stand">
              <span className="food-bowl-shape" />
            </span>
          </RoomObject>
          <div className="room-rug" />
          <div className="pet-bed">
            <span />
          </div>
          <PetActor player={player} mood={mood} message={petMessage} petting={petting} action={petAction} onInteract={onPet} />
        </div>
      </div>
      <div className="room-zones" aria-label="房间区域">
        {zones.map((zone) => (
          <button key={zone.id} type="button" onClick={() => scrollToZone(zone.id)}>
            <span />
            {zone.label}
          </button>
        ))}
      </div>
    </div>
  );
}
