export function benchmark(solve: () => void, problem: string) {
  console.log();
  console.log(`Solving ${problem}`);
  console.log(`Start:   ${new Date().toISOString()}`);
  console.log("");
  const startMs = performance.now();
  solve();
  const elapsedMs = performance.now() - startMs;
  console.log("\n-----\n");
  console.log(`End:     ${new Date().toISOString()}`);
  console.log(`Elapsed: ${elapsedMs.toFixed(3)} ms`);
  console.log();
}
