import { readFileSync } from "node:fs";
import path from "node:path";
import { benchmark } from "../benchmark.ts";

function parseInput(fileName: string) {
  const input = readFileSync(path.join(import.meta.dirname, fileName), "utf8")
    .replaceAll("[", "")
    .replaceAll("]", "")
    .split(/\s+/);

  return input;
}

function append(current: number, value: number): number {
  return current === 0 ? value : Number(`${current}${value}`);
}

function multiply(current: number, value: number): number {
  return current * value;
}

function divide(current: number, value: number): number {
  return Math.floor(current / value);
}

function replace(current: number, a: number, b: number): number {
  return Number(`${current}`.replaceAll(`${a}`, `${b}`));
}

function oct(current: number): number {
  return Number(current.toString(8));
}

function bksp(current: number): number {
  const str = `${current}`;
  return Number(str.substring(0, str.length - 1));
}

function permutations(buttons: string[]): string[][] {
  const permutations: string[][] = [];
  for (let a = 0; a < buttons.length; a++) {
    for (let b = 0; b < buttons.length; b++) {
      for (let c = 0; c < buttons.length; c++) {
        permutations.push([buttons[a], buttons[b], buttons[c]]);
      }
    }
  }
  return permutations;
}

const toOperation = (button: string) => {
  return (current: number) => {
    if (button === "oct") return oct(current);
    else if (button === "bksp") return bksp(current);
    else if (button.includes("->")) {
      const a = Number(button.slice(0, button.indexOf("-")));
      const b = Number(button.slice(button.indexOf(">") + 1));
      return replace(current, a, b);
    } else if (button.includes("/"))
      return divide(current, Number(button.replaceAll("/", "")));
    else if (button.includes("*"))
      return multiply(current, Number(button.replaceAll("*", "")));
    else return append(current, Number(button));
  };
};

const performOperations = (operations: ((current: number) => number)[]) =>
  operations.reduce((val, op) => op(val), 0);

function solve1() {
  const buttons = parseInput("input.txt");

  const perms = permutations(buttons);
  const operations = perms.map((perm) => perm.map(toOperation));
  const results = operations.map(performOperations);
  const distinct = new Set(results);
  const sum = distinct.values().reduce((acc, curr) => acc + curr, 0);

  console.log(`Sum: ${sum}`);
}

function solve2() {
  const buttons = parseInput("input.txt");

  const values = new Set<number>();
  const valuesWithMoreCalculations: number[] = [0];
  while (valuesWithMoreCalculations.length > 0) {
    const currentValue = valuesWithMoreCalculations.pop()!;
    for (const button of buttons) {
      const result = toOperation(button)(currentValue);
      if (!values.has(result) && result <= 9999) {
        values.add(result);
        valuesWithMoreCalculations.push(result);
      }
    }
  }

  const sum = values.values().reduce((acc, curr) => acc + curr, 0);

  console.log(`Sum: ${sum}`);
}

benchmark(solve1, "Part 1");
benchmark(solve2, "Part 2");
