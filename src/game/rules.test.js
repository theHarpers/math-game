import test from "node:test";
import assert from "node:assert/strict";
import { makePlayer } from "./initialState.js";
import { buyFood, buyPlayItem, completeDailyGoal, feedPet, playWithToy } from "./rules.js";

test("buyFood deducts coins and adds inventory", () => {
  const player = makePlayer("测试", "8-9", "cat");
  const result = buyFood(player, "cookie");
  assert.equal(result.ok, true);
  assert.equal(result.player.coins, player.coins - 4);
  assert.equal(result.player.inventory.cookie, player.inventory.cookie + 1);
});

test("feedPet consumes inventory and increases hunger", () => {
  const player = makePlayer("测试", "8-9", "cat");
  const result = feedPet(player, "cookie");
  assert.equal(result.ok, true);
  assert.equal(result.player.inventory.cookie, 0);
  assert.equal(result.player.stats.hunger, 52);
});

test("daily goal rewards only once", () => {
  const player = makePlayer("测试", "8-9", "cat");
  const first = completeDailyGoal(player, "feed").player;
  const second = completeDailyGoal(first, "feed").player;
  assert.equal(second.coins, first.coins);
  assert.equal(second.bond, first.bond);
});

test("buyPlayItem adds a consumable toy", () => {
  const player = makePlayer("测试", "8-9", "cat");
  const result = buyPlayItem(player, "ball");
  assert.equal(result.ok, true);
  assert.equal(result.player.coins, player.coins - 6);
  assert.equal(result.player.toys.ball, 1);
});

test("playWithToy consumes a toy and increases happiness", () => {
  const player = { ...makePlayer("测试", "8-9", "cat"), toys: { ball: 1, kite: 0, frisbee: 0 } };
  const result = playWithToy(player, "ball");
  assert.equal(result.ok, true);
  assert.equal(result.player.toys.ball, 0);
  assert.equal(result.player.stats.happy, 72);
});
