import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const canonicalPath = resolve(here, "phase0-fixtures.json");
const expoPath = resolve(here, "../mobile/expo/assets/phase0-fixtures.json");
const flutterPath = resolve(here, "../mobile/flutter/assets/phase0-fixtures.json");

const canonical = readFileSync(canonicalPath, "utf8");
JSON.parse(canonical);

for (const [name, path] of [["Expo", expoPath], ["Flutter", flutterPath]]) {
  const candidate = readFileSync(path, "utf8");
  JSON.parse(candidate);
  if (candidate !== canonical) {
    throw new Error(`${name} mobile fixtures drifted from the canonical Phase 0 fixture contract`);
  }
}

process.stdout.write("PASS shared fixture parity: canonical, Expo and Flutter JSON are byte-identical\n");
