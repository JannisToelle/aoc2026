import { readFileSync } from "node:fs";
import path from "node:path";
import { benchmark } from "../benchmark.ts";

function parseInput() {
  const input = readFileSync(
    path.join(import.meta.dirname, "input_01.txt"),
    "utf8",
  );

  const values = input.split("\n").map(Number);
  return values.reduce((acc, curr) => {
    const currentValue = acc.get(curr) ?? 0;
    acc.set(curr, currentValue + 1);

    return acc;
  }, new Map<number, number>());
}

function solve_part_1() {
  const input = parseInput();
  const sorted = Array.from(input.entries()).sort((a, b) => b[1] - a[1]);
  const result = sorted.slice(0, 3).reduce((acc, [curr, _]) => acc * curr, 1);
  console.log("Result:", result);
}

function solve_part_2() {
  const input = parseInput();
  const sorted = Array.from(input.entries()).sort((a, b) => a[1] - b[1]);
  const result = sorted.slice(0, 3).reduce((acc, [curr, _]) => acc * curr, 1);
  console.log("Result:", result);
}

benchmark(solve_part_1, "Problem 1 Part 1");
benchmark(solve_part_2, "Problem 1 Part 2");
