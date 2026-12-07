import { readFileSync } from "node:fs";
import path from "node:path";
import { benchmark } from "../benchmark.ts";
import { mod } from "../utils.ts";

function parseInput(fileName: string) {
  const input = readFileSync(
    path.join(import.meta.dirname, fileName),
    "utf8",
  ).split("\n");

  return input;
}

const INSTRUCTIONS = ["r", "o", "y", "g", "b", "v"];

function solve1() {
  let totalInstructions = 0;
  for (const input of parseInput("input.txt")) {
    const uniqueInstructions = new Set(input.replaceAll("?", "").split(""))
      .size;

    let instructions: string[] = [];
    let barcode: string | undefined;
    for (let i = uniqueInstructions; i <= input.length; i++) {
      barcode = undefined;
      instructions = new Array(i);
      for (let j = 0; j < input.length; j++) {
        const index = mod(j, Math.max(i, 1));
        let instruction = instructions[index];
        if (instruction === undefined || instruction === "?") {
          instruction = input.charAt(j);
          instructions[index] = input.charAt(j);
        }

        if (input.charAt(j) !== instruction && input.charAt(j) !== "?") {
          break;
        }
      }
      instructions.forEach((instruction, index) => {
        if (instruction === "?") {
          instructions[index] = "r";
        }
      });
      const repeatCount = Math.ceil(input.length / Math.max(i, 1));

      const printedBarcode = instructions.join("").repeat(repeatCount);
      const validBarcode = input
        .split("")
        .every(
          (char, index) =>
            char === "?" || char === printedBarcode.charAt(index),
        );
      if (validBarcode) {
        barcode = printedBarcode;
        break;
      }
    }
    if (!barcode) {
      console.error(
        `Could not find solution for input: ${input}; instructions: ${instructions.join("")}`,
      );
    }
    totalInstructions += instructions.length;
    // console.log(
    //   `instructionCount: ${instructions.length}; input: ${input}; instructions: ${instructions.join("")}; barcode: ${barcode}`,
    // );
  }

  console.log(`Total instructions: ${totalInstructions}`);
}

function solve2() {
  let totalInstructions = 0;
  const input = parseInput("input.txt").join("");
  const uniqueInstructions = new Set(input.replaceAll("?", "").split("")).size;

  let instructions: string[] = [];
  let barcode: string | undefined;
  for (let i = uniqueInstructions; i <= input.length; i++) {
    barcode = undefined;
    instructions = new Array(i);
    for (let j = 0; j < input.length; j++) {
      const index = mod(j, Math.max(i, 1));
      let instruction = instructions[index];
      if (instruction === undefined || instruction === "?") {
        instruction = input.charAt(j);
        instructions[index] = input.charAt(j);
      }

      if (input.charAt(j) !== instruction && input.charAt(j) !== "?") {
        break;
      }
    }
    instructions.forEach((instruction, index) => {
      if (instruction === "?") {
        instructions[index] = "r";
      }
    });
    const repeatCount = Math.ceil(input.length / Math.max(i, 1));

    const printedBarcode = instructions.join("").repeat(repeatCount);
    const validBarcode = input
      .split("")
      .every(
        (char, index) => char === "?" || char === printedBarcode.charAt(index),
      );
    if (validBarcode) {
      barcode = printedBarcode;
      break;
    }
  }
  if (!barcode) {
    console.error(
      `Could not find solution for input: ${input}; instructions: ${instructions.join("")}`,
    );
  }
  totalInstructions += instructions.length;
  // console.log(
  //   `instructionCount: ${instructions.length}; input: ${input}; instructions: ${instructions.join("")}; barcode: ${barcode}`,
  // );

  console.log(`Total instructions: ${totalInstructions}`);
}

benchmark(solve1, "Part 1");
benchmark(solve2, "Part 2");
