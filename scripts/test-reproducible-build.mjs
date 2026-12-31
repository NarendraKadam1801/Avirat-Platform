import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";

const snapshot = (directory = "dist") => {
  const files = {};
  for (const name of readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const path = directory + "/" + name.name;
    if (name.isDirectory()) Object.assign(files, snapshot(path));
    else {
      assert.ok(name.isFile(), "Unexpected entry: " + path);
      files[path] = createHash("sha256").update(readFileSync(path)).digest("hex");
    }
  }
  return files;
};
function build() {
  const result = spawnSync(process.execPath, ["scripts/build.mjs"], { stdio: "inherit" });
  assert.equal(result.status, 0, "Build failed");
  return snapshot();
}
const first = build();
const second = build();
assert.ok(Object.hasOwn(first, "dist/server/index.js"));
assert.ok(Object.hasOwn(first, "dist/.openai/hosting.json"));
assert.equal(Object.keys(first).filter(path => path.startsWith("dist/drizzle/")).length, 7);
assert.deepEqual(first, second, "Repeated builds must emit byte-identical files");
console.log(JSON.stringify({ files: second, reproducible: true }, null, 2));
