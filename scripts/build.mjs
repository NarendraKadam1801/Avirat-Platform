import { copyFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Resolve from the script, not the caller's working directory.
const root = fileURLToPath(new URL("../", import.meta.url));
process.chdir(root);
rmSync("dist", { recursive: true, force: true });
for (const path of ["dist/server", "dist/.openai", "dist/drizzle"]) {
  mkdirSync(path, { recursive: true });
}
await import("./bundle.mjs");
copyFileSync(".openai/hosting.json", "dist/.openai/hosting.json");
for (const name of readdirSync("drizzle").filter(name => name.endsWith(".sql")).sort()) {
  copyFileSync("drizzle/" + name, "dist/drizzle/" + name);
}
console.log("Built Avirat's local runnable artifact");
