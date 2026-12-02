import { readFileSync } from "node:fs";
import path from "node:path";
import { benchmark } from "../benchmark.ts";

function parseInput(fileName: string) {
  const input = readFileSync(path.join(import.meta.dirname, fileName), "utf8")
    .split("\n")
    .map((arr) => arr.split(""));

  return input;
}

// enum TEST {
//   r,
//   o,
//   y,
//   g,
//   b,
//   v,
// }

const mapping = {
  r: 0,
  o: 1,
  y: 2,
  g: 3,
  b: 4,
  v: 5,
} as const;

const mapping_reverse = {
  0: "r",
  1: "o",
  2: "y",
  3: "g",
  4: "b",
  5: "v",
};

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

const RING_SIZE = 6;

function solve_part_1() {
  // console.log(TEST);
  for (const input of parseInput("input_02.txt")) {
    let currentPos = 0;
    let result = 0;
    let dest: number;
    let distance = 0;
    let ringDistance = 0;
    for (const waypoint of input) {
      dest = mapping[waypoint as keyof typeof mapping];
      ringDistance = mod(dest - currentPos, RING_SIZE);
      distance = ringDistance === 0 ? RING_SIZE : ringDistance;
      result += distance;
      currentPos = dest;
    }

    console.log("Result:", result);
  }
}

function solve_part_2() {
  for (const input of parseInput("input_02_part_2.txt")) {
    const occurences = input.reduce(
      (acc, curr) => {
        acc[curr as keyof typeof mapping] += 1;
        return acc;
      },
      {
        r: 0,
        o: 0,
        y: 0,
        g: 0,
        b: 0,
        v: 0,
      },
    );

    let currentPos = 0;
    let result = 0;
    let dest: number;
    let destColor: string;
    let ringDistance: number;
    let distance: number;
    let occ: number;
    let rearranged = "";

    const waypoints = Object.keys(occurences).filter(
      (key) => occurences[key as keyof typeof occurences] > 0,
    );
    for (let i = 0; i < waypoints.length; i++) {
      for (let j = 0; j < RING_SIZE; j++) {
        destColor =
          mapping_reverse[
            mod(currentPos - j, RING_SIZE) as keyof typeof mapping_reverse
          ];
        // dest = mod(mapping[waypoint as keyof typeof mapping] - j, RING_SIZE);
        dest = mapping[destColor as keyof typeof mapping];
        // destColor = mapping_reverse[dest as keyof typeof mapping_reverse];
        occ = occurences[destColor as keyof typeof occurences];
        ringDistance = mod(dest - currentPos, RING_SIZE);
        distance = ringDistance === 0 ? RING_SIZE : ringDistance;
        if (occ === 0) {
          continue;
        } else {
          result += distance + (occ - 1) * RING_SIZE;
          occurences[destColor as keyof typeof occurences] = 0;
          currentPos = dest;
          rearranged += destColor.repeat(occ);
          break;
        }
      }
    }

    console.log(`Result: ${result}\t; Rearranged waypoints: ${rearranged}`);
  }
}

benchmark(solve_part_1, "Problem 2 Part 1");
benchmark(solve_part_2, "Problem 2 Part 2");
