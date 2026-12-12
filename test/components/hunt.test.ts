import { expect, test } from "vitest";

import { clue, FIRST_MAP, newMap, step } from "@/app/game/hunt";

test("the miner stops at the edge instead of wrapping to another row", () => {
  expect(step(6, 1, 0)).toBe(6);
  expect(step(7, -1, 0)).toBe(7);
  expect(step(0, 0, -1)).toBe(0);
  expect(step(34, 0, 1)).toBe(34);
});

test("clues use the shortest walk and say when to dig", () => {
  // From D3, F2 takes three moves. A1 takes five.
  expect(clue(17, [0, 12])).toEqual({ text: "2 right, then 1 up", next: "right" });
  expect(clue(19, [0, 12])).toEqual({ text: "1 up", next: "up" });
  expect(clue(12, [0, 12])).toEqual({ text: "Dig here!", next: null });
  expect(clue(12, [0])).toEqual({ text: "5 left, then 1 up", next: "left" });
});

test("the initial and replay maps can bury one find in each of 35 distinct squares", () => {
  for (const map of [FIRST_MAP, newMap()]) {
    expect(new Set(map).size).toBe(35);
    expect(Math.min(...map)).toBe(0);
    expect(Math.max(...map)).toBe(34);
  }
});
