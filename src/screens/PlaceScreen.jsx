import { useRef, useState } from "react";
import Pet from "../components/Pet.jsx";
import ShopClerkSvg from "../components/ShopClerkSvg.jsx";
import { petNames, playItems, shopItems, toyItems } from "../data/town.js";

const foodAssetBase = "/assets/kenney/food-kit";

export default function PlaceScreen({ player, onBuyFood, onBuyToy, onBuyPlayItem, onMove, onWork, onPlayToy, onChallenge, onUnlockPet, onSwitchPet, onShowBag, onShowDex }) {
  if (player.location === "park") {
    return (
      <ParkScene
        player={player}
        onPlayToy={onPlayToy}
        onChallenge={onChallenge}
        onWork={onWork}
        onMove={onMove}
        onShowBag={onShowBag}
      />
    );
  }
  if (player.location === "food") {
    return <FoodStoreScene player={player} onBuyFood={onBuyFood} onMove={onMove} onShowBag={onShowBag} />;
  }
  if (player.location === "work") {
    return <WorkStationScene player={player} onWork={onWork} onMove={onMove} />;
  }
  if (player.location === "toy") {
    return <ToyStoreScene player={player} onBuyPlayItem={onBuyPlayItem} onBuyToy={onBuyToy} onMove={onMove} />;
  }
  if (player.location === "center") {
    return <PetCenterScene player={player} onUnlockPet={onUnlockPet} onSwitchPet={onSwitchPet} onMove={onMove} onShowDex={onShowDex} />;
  }

  return null;
}

function FoodStoreScene({ player, onBuyFood, onMove, onShowBag }) {
  return (
    <section className="screen active">
      <div className="store-page food-store-page">
        <div className="scene-header">
          <div>
            <h2 className="section-title">食品店</h2>
            <p className="muted">售货员已经把今天的新鲜食物摆好了。</p>
          </div>
          <div className="street-status">
            <span className="pill">🪙 <strong>{player.coins}</strong> 金币</span>
          </div>
        </div>
        <div className="store-stage food-store-stage">
          <span className="store-wall shelf top">
            <StoreShelfFood name="apple.png" />
            <StoreShelfFood name="bread.png" />
            <StoreShelfFood name="cupcake.png" />
            <StoreShelfFood name="salad.png" />
          </span>
          <span className="store-wall shelf middle">
            <StoreShelfFood name="cookie-chocolate.png" />
            <StoreShelfFood name="fish.png" />
            <StoreShelfFood name="grapes.png" />
            <StoreShelfFood name="sandwich.png" />
          </span>
          <span className="store-counter" />
          <button className="store-exit-door" type="button" onClick={() => onMove("map")} aria-label="回到街道">
            <span className="exit-window" />
            <span className="exit-label">街道</span>
          </button>
          <ShopClerkSvg variant="food" />
          <div className="store-dialog food-dialog" role="dialog" aria-label="食品店商品">
            <div className="store-dialog-head">
              <div>
                <h3>今天想买什么？</h3>
                <p>每份食物都会放进背包，回小屋后可以喂宠物。</p>
              </div>
              <button className="btn" type="button" onClick={onShowBag}>看背包</button>
            </div>
            <div className="food-options">
              {shopItems.map((item) => (
                <FoodOption key={item.id} item={item} owned={player.inventory?.[item.id] || 0} disabled={player.coins < item.price} onBuy={() => onBuyFood(item.id)} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StoreShelfFood({ name }) {
  return <img src={`${foodAssetBase}/${name}`} alt="" draggable="false" />;
}

function FoodOption({ item, owned, disabled, onBuy }) {
  return (
    <button className="food-option" type="button" disabled={disabled} onClick={onBuy}>
      <span className="food-art">
        <img className="main-food" src={`${foodAssetBase}/${item.asset}`} alt="" draggable="false" />
        {(item.extraAssets || []).map((asset) => <img key={asset} className="extra-food" src={`${foodAssetBase}/${asset}`} alt="" draggable="false" />)}
      </span>
      <span className="food-copy">
        <strong>{item.name}</strong>
        <span>恢复饥饿 {item.hunger} 点 · 已有 {owned}</span>
      </span>
      <span className="food-price">{item.price} 金币</span>
    </button>
  );
}

function WorkStationScene({ player, onWork, onMove }) {
  const tasks = [
    { id: "food", title: "食品店帮忙", meta: "整理货架，赚 6-10 金币。", icon: "food" },
    { id: "post", title: "邮局送信", meta: "计算路线和信件数量，赚 8-12 金币。", icon: "mail" },
    { id: "toy", title: "玩具店盘点", meta: "计算库存和利润，赚 9-14 金币。", icon: "boxes" }
  ];

  return (
    <section className="screen active">
      <div className="store-page work-page">
        <div className="scene-header">
          <div>
            <h2 className="section-title">打工站</h2>
            <p className="muted">选择一个小镇工作，完成数学任务后获得金币。</p>
          </div>
          <span className="pill">🪙 <strong>{player.coins}</strong> 金币</span>
        </div>
        <div className="store-stage work-stage">
          <SceneExitDoor onMove={onMove} />
          <ShopClerkSvg variant="work" />
          <span className="work-mail-wall">
            <span /><span /><span /><span />
          </span>
          <span className="work-desk-scene">
            <span className="work-ledger" />
            <span className="work-stamp" />
            <span className="work-mailbag" />
          </span>
          <div className="scene-panel work-panel" role="dialog" aria-label="打工站任务">
            <div className="store-dialog-head">
              <div>
                <h3>今天接哪个工作？</h3>
                <p>每份工作都会出一道适龄数学题，答对后结算金币。</p>
              </div>
            </div>
            <div className="scene-option-list">
              {tasks.map((task) => (
                <button className="scene-option work-option" type="button" key={task.id} onClick={() => onWork(task.id)}>
                  <span className={`scene-art work-art ${task.icon}`} />
                  <span className="scene-copy"><strong>{task.title}</strong><span>{task.meta}</span></span>
                  <span className="scene-go">开始</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ToyStoreScene({ player, onBuyPlayItem, onBuyToy, onMove }) {
  return (
    <section className="screen active">
      <div className="store-page toy-page">
        <div className="scene-header">
          <div>
            <h2 className="section-title">玩具店</h2>
            <p className="muted">玩耍道具会在公园使用，装饰可以放进小屋玩具箱。</p>
          </div>
          <span className="pill">🪙 <strong>{player.coins}</strong> 金币</span>
        </div>
        <div className="store-stage toy-stage">
          <SceneExitDoor onMove={onMove} />
          <ShopClerkSvg variant="toy" />
          <span className="toy-display">
            <span className="toy-demo ball" />
            <span className="toy-demo kite" />
            <span className="toy-demo frisbee" />
          </span>
          <div className="scene-panel toy-panel" role="dialog" aria-label="玩具店商品">
            <div className="store-dialog-head">
              <div>
                <h3>挑一个玩具吧</h3>
                <p>买到的道具会进入玩具箱，去公园玩耍时会消耗。</p>
              </div>
            </div>
            <h4 className="scene-panel-subtitle">玩耍道具</h4>
            <div className="scene-option-grid compact">
              {playItems.map((item) => (
                <button className="scene-option product-option" type="button" key={item.id} disabled={player.coins < item.price} onClick={() => onBuyPlayItem(item.id)}>
                  <span className={`scene-art toy-art ${item.id}`} />
                  <span className="scene-copy"><strong>{item.name}</strong><span>已有 {player.toys?.[item.id] || 0} 个</span></span>
                  <span className="scene-go">{item.price} 金币</span>
                </button>
              ))}
            </div>
            <h4 className="scene-panel-subtitle">装饰</h4>
            <div className="scene-option-grid compact">
              {toyItems.map((item) => {
                const owned = player.ownedAccessories.includes(item.accessory);
                return (
                  <button className="scene-option product-option" type="button" key={item.id} disabled={owned || player.coins < item.price} onClick={() => onBuyToy(item.id)}>
                    <span className={`scene-art toy-art ${item.accessory}`} />
                    <span className="scene-copy"><strong>{item.name}</strong><span>{owned ? "已经拥有" : item.desc}</span></span>
                    <span className="scene-go">{owned ? "已拥有" : `${item.price} 金币`}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PetCenterScene({ player, onUnlockPet, onSwitchPet, onMove, onShowDex }) {
  return (
    <section className="screen active">
      <div className="store-page center-page">
        <div className="scene-header">
          <div>
            <h2 className="section-title">宠物中心</h2>
            <p className="muted">认识新宠物，或切换已经加入小镇的伙伴。</p>
          </div>
          <span className="pill">亲密度 <strong>{player.bond}</strong></span>
        </div>
        <div className="store-stage center-stage">
          <SceneExitDoor onMove={onMove} />
          <ShopClerkSvg variant="center" />
          <span className="center-incubator">
            <span />
            <span />
            <span />
          </span>
          <div className="scene-panel center-panel" role="dialog" aria-label="宠物中心">
            <div className="store-dialog-head">
              <div>
                <h3>选择宠物伙伴</h3>
                <p>新宠物需要金币和亲密度，已解锁的宠物可以直接切换。</p>
              </div>
              <button className="btn" type="button" onClick={onShowDex}>图鉴</button>
            </div>
            <div className="scene-option-grid pets">
              {["dog", "rabbit"].map((pet) => {
                const unlocked = player.unlockedPets.includes(pet);
                const cost = pet === "dog" ? 30 : 45;
                return (
                  <button className="scene-option pet-option" type="button" key={pet} onClick={() => unlocked ? onSwitchPet(pet) : onUnlockPet(pet, cost)}>
                    <span className="pet-preview"><Pet type={pet} mood="idle" /></span>
                    <span className="scene-copy"><strong>{petNames[pet]}</strong><span>{unlocked ? "已经加入小镇" : `需要 ${cost} 金币和 8 点亲密度`}</span></span>
                    <span className="scene-go">{unlocked ? "选择" : "解锁"}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ParkScene({ player, onPlayToy, onChallenge, onWork, onMove, onShowBag }) {
  const toyCount = playItems.reduce((sum, item) => sum + (player.toys?.[item.id] || 0), 0);
  const [playing, setPlaying] = useState(false);
  const playTimer = useRef(null);

  function handlePlayToy() {
    window.clearTimeout(playTimer.current);
    setPlaying(true);
    onPlayToy();
    playTimer.current = window.setTimeout(() => setPlaying(false), 2200);
  }

  return (
    <section className="screen active">
      <div className="park-page">
        <div className="scene-header">
          <div>
            <h2 className="section-title">🌳 小镇公园</h2>
            <p className="muted">{toyCount > 0 ? `背包里有 ${toyCount} 个可用玩具。` : "没有可用玩具，先去玩具店买道具再来玩。"}</p>
          </div>
        </div>
        <div className="park-viewport">
          <div className="park-scene">
            <span className="park-cloud c1" />
            <span className="park-cloud c2" />
            <button className="park-gate-exit" type="button" onClick={() => onMove("map")} aria-label="回到街道">
              <span>街道</span>
            </button>
            <button className={`park-object meadow${toyCount > 0 ? " ready" : ""}`} type="button" disabled={toyCount <= 0} onClick={handlePlayToy} aria-label="草地玩耍">
              <span className="grass-patch" />
              <span className="play-ball" />
              <span className="scene-label">草地玩耍</span>
            </button>
            <button className="park-object route-sign" type="button" onClick={() => onChallenge("route")} aria-label="路线挑战">
              <span className="sign-post" />
              <span className="sign-board">路线</span>
              <span className="scene-label">路线挑战</span>
            </button>
            <button className="park-object fruit-tree" type="button" onClick={() => onWork("park")} aria-label="捡果子">
              <span className="tree-top">
                <span />
                <span />
                <span />
              </span>
              <span className="tree-trunk" />
              <span className="fruit-basket" />
              <span className="scene-label">捡果子</span>
            </button>
            <div className={`park-pet-actor ${playing ? "is-playing" : ""}`}>
              <Pet type={player.petType} accessory={player.activeAccessory}
                mood={playing ? "playful" : "idle"} action={playing ? "run" : "idle"} />
            </div>
            <span className="park-path" />
            <span className="park-pond" />
            <span className="park-bench" />
            <div className="park-task-board" role="dialog" aria-label="公园活动">
              <button className="park-task" type="button" disabled={toyCount <= 0} onClick={handlePlayToy}>消耗玩具玩耍</button>
              <button className="park-task" type="button" onClick={() => onChallenge("route")}>路线挑战</button>
              <button className="park-task" type="button" onClick={() => onWork("park")}>捡果子</button>
              {toyCount <= 0 && <button className="park-task gold" type="button" onClick={() => onMove("toy")}>去玩具店</button>}
              <button className="park-task" type="button" onClick={onShowBag}>看背包</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SceneExitDoor({ onMove }) {
  return (
    <button className="store-exit-door" type="button" onClick={() => onMove("map")} aria-label="回到街道">
      <span className="exit-window" />
      <span className="exit-label">街道</span>
    </button>
  );
}
