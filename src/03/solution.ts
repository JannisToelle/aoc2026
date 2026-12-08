import { readFileSync } from "node:fs";
import path from "node:path";
import { benchmark } from "../benchmark.ts";

function parseInput(fileName: string) {
  const input = readFileSync(
    path.join(import.meta.dirname, fileName),
    "utf8",
  ).split(/^$/m);

  return input;
}

const TREE = "#";

function solve1() {
  for (const input of parseInput("input.txt")) {
    const grid = input
      .split("\n")
      .map((arr) => arr.split(""))
      .filter((arr) => arr.length > 0);
    const gridSize = grid.length;
    let squareCount = 0;

    for (let i = 0; i < gridSize - 1; i++) {
      for (let j = 0; j < gridSize - 1; j++) {
        if (grid[i][j] === TREE) {
          const maxSize = gridSize - Math.max(i, j);
          for (let x = 1; x < maxSize; x++) {
            const isSquare =
              grid[i + x][j] === TREE &&
              grid[i][j + x] === TREE &&
              grid[i + x][j + x] === TREE;
            if (isSquare) {
              squareCount++;
            }
          }
        }
      }
    }
    console.log(`Square count: ${squareCount}`);
  }
}

function solve2() {
  for (const input of parseInput("input.txt")) {
    const grid = input
      .split("\n")
      .map((arr) => arr.split(""))
      .filter((arr) => arr.length > 0);
    const gridSize = grid.length;
    let squareCount = 0;

    for (let row = 0; row < gridSize - 1; row++) {
      for (let column = 0; column < gridSize - 1; column++) {
        if (grid[row][column] === TREE) {
          let maxSize = gridSize - Math.max(row, column);
          // x === size - 1
          for (let x = 1; x < maxSize; x++) {
            const isSquare =
              grid[row][column + x] === TREE &&
              grid[row + x][column + x] === TREE &&
              grid[row + x][column] === TREE;
            if (isSquare) {
              squareCount++;
            }
          }
          // same as part 1 up until here

          // 'undo' rotation by rotating to the left
          // always assume current tree is top left corner

          // top left corner will move left by 1 per rotation
          // top right will move down by 1 per rotation
          // bottom right will move left by 1 per rotation
          // bottom left will move up by 1 per rotation

          // rotation capped by
          // max(distance of top left corner to left side, distance of top left corner to right side
          // (since that is where the top right corner will be))
          // same for distance from bottom
          // maximized when top left corner is in center of row

          // const maxRotationLeft = Math.min(column, gridSize - column - 1);
          // const maxRotationBottom = gridSize - row - 2;
          // const maxRotation = Math.min(maxRotationLeft, maxRotationBottom);
          // already checked for all unrotated squares
          // for (let rotation = 1; rotation <= maxRotation; rotation++) {
          // max size: unrotate square by rotation and measure max distance to left/bottom
          // = regular max size calcualation after unrotation
          // rotated square must be at least of size 3, otherwise it is just a regular square
          // const maxSizeLeft = gridSize - (column - maxRotationLeft);
          // const maxSizeBottom = gridSize - (row - maxRotationBottom);
          // maxSize = Math.min(maxSizeLeft, maxSizeBottom);
          // for (let x = 2; x < maxSize; x++) {
          //   const isRotatedSquare =
          //     grid[row + rotation][column - rotation + x] === TREE &&
          //     grid[row + x][column - rotation + x - rotation] === TREE &&
          //     grid[row - rotation + x][column - rotation] === TREE;
          //   if (isRotatedSquare) {
          //     squareCount++;
          //   }
          // }
          // }

          // const maxRotationLeft = column;
          // const maxRotationRight = gridSize - column - 1;
          // const maxRotation = Math.min(maxRotationLeft, maxRotationRight);
          // for (let rotation = 1; rotation <= maxRotation; rotation++) {
          //   const maxSizeHorizontal = gridSize - (column - rotation);
          //   const maxSizeVertical = gridSize - row;
          //   maxSize = Math.min(maxSizeHorizontal, maxSizeVertical);
          //   // square of size 2 cannot be rotated
          //   for (let size = 3; size <= maxSize; size++) {
          //     const sizeOffset = size - 1;
          //     const isRotatedSquare =
          //       // top right corner
          //       grid[row + rotation][column - rotation + sizeOffset] === TREE &&
          //       // bottom right corner
          //       grid[row + sizeOffset][
          //         column - rotation + sizeOffset - rotation
          //       ] === TREE &&
          //       // bottom left corner
          //       grid[row + sizeOffset - rotation][column - rotation] === TREE;
          //     if (isRotatedSquare) {
          //       squareCount++;
          //     }
          //   }
          // }

          // brute force
          const maxRotation = column;

          for (let rotation = 1; rotation <= maxRotation; rotation++) {
            maxSize = gridSize - (column - rotation);
            for (let size = rotation + 2; size <= maxSize; size++) {
              const sizeOffset = size - 1;
              const isRotatedSquare =
                // top right corner
                grid[row + rotation]?.[column - rotation + sizeOffset] ===
                  TREE &&
                // bottom right corner
                grid[row + sizeOffset]?.[
                  column - rotation + sizeOffset - rotation
                ] === TREE &&
                // bottom left corner
                grid[row + sizeOffset - rotation]?.[column - rotation] === TREE;
              if (isRotatedSquare) {
                squareCount++;
              }
            }
          }
        }
      }
    }
    console.log(`Square count: ${squareCount}`);
  }
}

benchmark(solve1, "Part 1");
benchmark(solve2, "Part 2");
