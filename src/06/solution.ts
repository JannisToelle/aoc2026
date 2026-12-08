import { readFileSync } from "node:fs";
import path from "node:path";
import { benchmark } from "../benchmark.ts";

function parseInput(fileName: string) {
  const input = readFileSync(
    path.join(import.meta.dirname, fileName),
    "utf8",
  ).split("\n");

  return input;
}

function parseConnections(input: string[]) {
  const connections = new Map<number, number[]>();

  for (const row of input) {
    const separatorIndex = row.indexOf("-");
    const nodeID = Number(row.substring(0, separatorIndex));
    const connectedTo = row
      .substring(separatorIndex + 1)
      .split(",")
      .map(Number);

    for (const connection of connectedTo) {
      if (!connections.has(connection)) {
        connections.set(connection, [nodeID]);
      } else {
        connections.get(connection)!.push(nodeID);
      }
      if (!connections.has(nodeID)) {
        connections.set(nodeID, [connection]);
      } else {
        connections.get(nodeID)!.push(connection);
      }
    }
  }
  return connections;
}

function solve1() {
  const input = parseInput("input.txt");
  const connections = parseConnections(input);
  const gridSize = Math.sqrt(connections.size);

  // center node has same path length to all 4 corners
  const centerToCornerDistance = gridSize - 1;

  const corners = Array.from(
    connections
      .entries()
      .filter(([, connections]) => connections.length === 2)
      .map(([node]) => node),
  );

  const centerCandidates = new Set<number>();
  // BFS with depth centerToCornerDistance over connections from corners
  for (const corner of corners) {
    const visitedNodes = new Set<number>([corner]);
    let nodesToVisit = [corner];
    for (let distance = 1; distance <= centerToCornerDistance; distance++) {
      const connectedNodes = new Set<number>(
        nodesToVisit.flatMap((node) => connections.get(node)!),
      );
      nodesToVisit = connectedNodes
        .values()
        .filter((node) => !visitedNodes.has(node))
        .toArray();
      connectedNodes.forEach((node) => visitedNodes.add(node));
    }

    if (centerCandidates.size === 0) {
      nodesToVisit.forEach((node) => centerCandidates.add(node));
    } else {
      centerCandidates.forEach((candidate) => {
        if (!nodesToVisit.includes(candidate)) {
          centerCandidates.delete(candidate);
        }
      });
    }
    if (centerCandidates.size === 1) {
      console.log(`Center node: ${Array.from(centerCandidates.values())[0]}`);
      return;
    }
  }

  console.error("Could not find center");
}

type Point = { x: number; y: number };

type NodeWithCoordinates = Point & { nodeID: number };

function manhattanDistance(a: Point, b: Point): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

// function calculateDistances(
//   anchors: NodeWithCoordinates[],
//   nodeID: number,
//   connections: Map<number, number[]>,
// ): Map<number, number> {
//   const visitedNodes = new Set<number>([nodeID]);
//   let nodesToVisit = [nodeID];
//   let distance = 1;
//   const distances = new Map<number, number>();
//   while (nodesToVisit.length > 0) {
//     const connectedNodes = new Set<number>(
//       nodesToVisit.flatMap((node) => connections.get(node)!),
//     );
//     nodesToVisit = connectedNodes
//       .values()
//       .filter((node) => !visitedNodes.has(node))
//       .toArray();
//     nodesToVisit.forEach((node) => visitedNodes.add(node));
//     for (const anchor of anchors) {
//       if (visitedNodes.has(anchor.nodeID) && !distances.has(anchor.nodeID)) {
//         distances.set(anchor.nodeID, distance);
//         nodesToVisit = nodesToVisit.filter(
//           (toVisit) => toVisit !== anchor.nodeID,
//         );

//         if (distances.size === anchors.length) {
//           return distances;
//         }
//       }
//     }
//     distance++;
//   }
//   throw new Error("Could not determine node distances");
// }

function calculateDistances(
  targetNodeIDs: number[],
  nodeID: number,
  connections: Map<number, number[]>,
): Map<number, number> {
  const visitedNodes = new Set<number>([nodeID]);
  let nodesToVisit = [nodeID];
  let distance = 0;
  const distances = new Map<number, number>();
  while (nodesToVisit.length > 0) {
    for (const targetNodeID of targetNodeIDs) {
      if (visitedNodes.has(targetNodeID) && !distances.has(targetNodeID)) {
        distances.set(targetNodeID, distance);
      }
    }
    if (distances.size === targetNodeIDs.length) {
      return distances;
    }
    const connectedNodes = new Set<number>(
      nodesToVisit.flatMap((node) => connections.get(node)!),
    );
    nodesToVisit = connectedNodes
      .values()
      .filter((node) => !visitedNodes.has(node))
      .toArray();
    nodesToVisit.forEach((node) => visitedNodes.add(node));
    distance++;
  }
  throw new Error("Could not determine node distances");
}

function trilaterate(anchors: Point[], distances: number[]): Point[] {
  const [firstAnchor, ...otherAnchors] = anchors;
  const [firstDistance, ...otherDistances] = distances;

  const candidates: Point[] = [];
  for (
    let x = Math.max(0, firstAnchor.x - firstDistance);
    x <= firstAnchor.x + firstDistance;
    x++
  ) {
    const yOffset = firstDistance - Math.abs(x - firstAnchor.x);
    for (const y of new Set([
      firstAnchor.y - yOffset,
      firstAnchor.y + yOffset,
    ])) {
      if (y >= 0) candidates.push({ x, y });
    }
  }

  return candidates.filter((candidate) =>
    otherAnchors.every(
      (anchor, index) =>
        manhattanDistance(candidate, anchor) === otherDistances[index],
    ),
  );
}

// --------------------------------------------------------------------------

const isAxisAligned = (from: Point, to: Point) =>
  from.x === to.x || from.y === to.y;

const isRightAngle = (corner: Point, sideA: Point, sideB: Point) =>
  (sideA.x - corner.x) * (sideB.x - corner.x) +
    (sideA.y - corner.y) * (sideB.y - corner.y) ===
  0;

function locateNode(
  nodeID: number,
  anchors: NodeWithCoordinates[],
  connections: Map<number, number[]>,
): Point {
  const anchorIDs = anchors.map((anchor) => anchor.nodeID);
  const candidatePositions = (candidateNodeID: number) => {
    const distances = calculateDistances(
      anchorIDs,
      candidateNodeID,
      connections,
    );
    return trilaterate(
      anchors,
      anchorIDs.map((anchorID) => distances.get(anchorID)!),
    );
  };

  const [corner, ...otherCorners] = [...connections]
    .filter(([, neighbors]) => neighbors.length === 2)
    .map(([id]) => id);
  const cornerDistances = calculateDistances(otherCorners, corner, connections);
  const [sideCornerA, sideCornerB] = otherCorners.toSorted(
    (cornerA, cornerB) =>
      cornerDistances.get(cornerA)! - cornerDistances.get(cornerB)!,
  );
  const isSide = (from: Point, to: Point, sideCorner: number) =>
    isAxisAligned(from, to) &&
    manhattanDistance(from, to) === cornerDistances.get(sideCorner);

  const sideACandidates = candidatePositions(sideCornerA);
  const sideBCandidates = candidatePositions(sideCornerB);
  const cornerCandidates = candidatePositions(corner);

  // valid candidates for corner, sideCornerA, sideCornerB, for which the points build a right angle
  const validCornerCandidates: [Point, Point, Point][] = [];
  for (const cornerPosition of cornerCandidates) {
    const filteredSideACandidates = sideACandidates.filter((position) =>
      isSide(cornerPosition, position, sideCornerA),
    );
    for (const sideA of filteredSideACandidates) {
      const filteredSideBCandidates = sideBCandidates.filter((position) =>
        isSide(cornerPosition, position, sideCornerB),
      );
      for (const sideB of filteredSideBCandidates) {
        if (!isRightAngle(cornerPosition, sideA, sideB)) continue;
        validCornerCandidates.push([cornerPosition, sideA, sideB]);
      }
    }
  }

  if (validCornerCandidates.length > 1) {
    console.warn(
      `Warning! Found more than one possible positions for corners. Given anchor points might be collinear.`,
    );
  }

  for (const [cornerPosition, sideA, sideB] of validCornerCandidates) {
    const cornerIDs = [corner, sideCornerA, sideCornerB];
    const distances = calculateDistances(cornerIDs, nodeID, connections);
    const [position] = trilaterate(
      [cornerPosition, sideA, sideB],
      cornerIDs.map((cornerID) => distances.get(cornerID)!),
    );
    return position;
  }
  throw new Error("Could not locate node");
}

// --------------------------------------------------------------------------

function solve2() {
  const input = parseInput("input.txt");
  const connections = parseConnections(input);

  // const anchors: NodeWithCoordinates[] = [
  //   { nodeID: 1, x: 11, y: 20 },
  //   { nodeID: 2, x: 10, y: 22 },
  //   { nodeID: 3, x: 12, y: 20 },
  // ];
  // const targetNodeID = 7;

  const anchors: NodeWithCoordinates[] = [
    { nodeID: 1, x: 47, y: 30 },
    { nodeID: 2, x: 29, y: 59 },
    { nodeID: 3, x: 56, y: 35 },
  ];
  const targetNodeID = 2026;
  const location = locateNode(targetNodeID, anchors, connections);
  console.log(
    `Location of target node #${targetNodeID}: ${location.x},${location.y}`,
  );
}

benchmark(solve1, "Part 1");
benchmark(solve2, "Part 2");
