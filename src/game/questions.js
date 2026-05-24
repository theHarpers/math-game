function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function isYoung(age) {
  return age === "6-8" || age === "6-7" || age === "8-9";
}

export function makeWorkTask(age, type) {
  if (!isYoung(age)) {
    const price = rand(6, 12);
    const count = rand(3, 8);
    const cost = rand(10, 24);
    return { text: `玩具店卖出 ${count} 个玩具，每个 ${price} 金币，进货成本 ${cost} 金币。赚了多少金币？`, answer: price * count - cost, reward: 14, hint: "先算收入，再减去成本。" };
  }
  if (type === "food") return makeYoungTwoStepTask();
  if (type === "post") return makeYoungRemainderTask();
  if (type === "park") return makeYoungDivisionTask(true);
  return makeYoungMixedTask();
}

function makeYoungTwoStepTask() {
  const start = rand(24, 68);
  const add = rand(12, 35);
  const take = rand(8, 29);
  return {
    text: `食品店原来有 ${start} 袋饼干，上午补货 ${add} 袋，下午卖出 ${take} 袋。现在还剩多少袋？`,
    answer: start + add - take,
    reward: 9,
    hint: "先算补货后一共有多少，再减去卖出的数量。"
  };
}

function makeYoungRemainderTask() {
  const group = rand(4, 9);
  const quotient = rand(3, 8);
  const remainder = rand(1, group - 1);
  const total = group * quotient + remainder;
  return {
    text: `邮局有 ${total} 封信，每个邮包放 ${group} 封。装满邮包后还剩几封？`,
    answer: remainder,
    reward: 10,
    hint: `想一想 ${group} 的倍数，最接近 ${total} 但不能超过它的是多少。`
  };
}

function makeYoungDivisionTask(food = false) {
  const groups = rand(3, 8);
  const each = rand(4, 9);
  return {
    text: `公园捡到 ${groups * each} 个果子，平均放进 ${groups} 个篮子。每个篮子几个？`,
    answer: each,
    reward: 8,
    food,
    hint: "平均分用除法。"
  };
}

function makeYoungMixedTask() {
  const packs = rand(3, 7);
  const each = rand(4, 9);
  const extra = rand(5, 18);
  return {
    text: `有 ${packs} 包贴纸，每包 ${each} 张，又找到 ${extra} 张。一共有多少张？`,
    answer: packs * each + extra,
    reward: 9,
    hint: "先算几包贴纸共有多少，再加上找到的。"
  };
}

export function makePracticeTask(age, scene) {
  const pools = {
    route: [makeRouteTimeTask, makeRouteDistanceTask, makeCompareRouteTask],
    shop: [makeTotalPriceTask, makeChangeTask, makeBudgetTask],
    care: [makeCareWaterTask, makeCareTimeTask, makeAddTask],
    feed: [makeAddTask, makeNeedMoreTask, makeTotalPriceTask],
    unlock: [makeNeedMoreTask, makeChangeTask, makeBudgetTask]
  };
  const makers = pools[scene] || [makeAddTask, makeTotalPriceTask, makeRouteTimeTask];
  return makers[rand(0, makers.length - 1)](age);
}

function makeRouteTimeTask(age) {
  const steps = isYoung(age) ? rand(6, 16) : rand(8, 24);
  const minutes = isYoung(age) ? rand(2, 5) : rand(3, 8);
  return { text: `小镇路牌显示要走 ${steps} 格，每格大约 ${minutes} 分钟。一共要走多少分钟？`, answer: steps * minutes, hint: "格数乘每格时间。" };
}

function makeRouteDistanceTask(age) {
  const first = isYoung(age) ? rand(7, 18) : rand(12, 35);
  const second = isYoung(age) ? rand(5, 16) : rand(8, 28);
  return { text: `先向前走 ${first} 格，再向右走 ${second} 格，一共走了多少格？`, answer: first + second, hint: "把两段路程加起来。" };
}

function makeCompareRouteTask(age) {
  const a = isYoung(age) ? rand(12, 35) : rand(20, 68);
  const b = a + rand(5, isYoung(age) ? 24 : 45);
  return { text: `近路要走 ${a} 格，绕路要走 ${b} 格。近路少走多少格？`, answer: b - a, hint: "用绕路的格数减去近路的格数。" };
}

function makeTotalPriceTask(age) {
  const price = isYoung(age) ? rand(4, 16) : rand(8, 35);
  const count = isYoung(age) ? rand(3, 8) : rand(4, 12);
  return { text: `小店里每份点心 ${price} 金币，买 ${count} 份一共多少金币？`, answer: price * count, hint: "单价乘数量就是总价。" };
}

function makeChangeTask(age) {
  const total = isYoung(age) ? rand(18, 76) : rand(45, 168);
  const paid = total + (isYoung(age) ? rand(8, 40) : rand(20, 100));
  return { text: `结账需要 ${total} 金币，付了 ${paid} 金币，应该找回多少金币？`, answer: paid - total, hint: "用付出的钱减去花掉的钱。" };
}

function makeBudgetTask(age) {
  const coins = isYoung(age) ? rand(60, 140) : rand(120, 360);
  const first = isYoung(age) ? rand(12, 45) : rand(35, 120);
  const second = isYoung(age) ? rand(10, 38) : rand(28, 110);
  return { text: `你有 ${coins} 金币，买玩具花 ${first} 金币，买食物花 ${second} 金币，还剩多少金币？`, answer: coins - first - second, hint: "先算一共花了多少，再用总金币减掉。" };
}

function makeCareWaterTask(age) {
  const bowls = isYoung(age) ? rand(4, 9) : rand(7, 14);
  const water = isYoung(age) ? rand(3, 8) : rand(5, 12);
  return { text: `洗澡要用 ${bowls} 小盆水，每盆 ${water} 升。一共需要多少升水？`, answer: bowls * water, hint: "每盆水量乘盆数。" };
}

function makeCareTimeTask(age) {
  const start = isYoung(age) ? rand(8, 28) : rand(18, 55);
  const add = isYoung(age) ? rand(12, 35) : rand(25, 75);
  return { text: `梳毛已经用了 ${start} 分钟，还要 ${add} 分钟。一共需要多少分钟？`, answer: start + add, hint: "把已经用的时间和还要用的时间加起来。" };
}

function makeAddTask(age) {
  const a = isYoung(age) ? rand(36, 148) : rand(120, 480);
  const b = isYoung(age) ? rand(24, 126) : rand(80, 360);
  return { text: `背包里有 ${a} 个小星星，又获得 ${b} 个。现在一共有多少个？`, answer: a + b, hint: "把原来的数量和新获得的数量加起来。" };
}

function makeNeedMoreTask(age) {
  const has = isYoung(age) ? rand(20, 95) : rand(80, 260);
  const need = has + (isYoung(age) ? rand(15, 70) : rand(60, 190));
  return { text: `目标需要 ${need} 点能量，现在有 ${has} 点。还差多少点？`, answer: need - has, hint: "用目标数量减去现在已有的数量。" };
}
