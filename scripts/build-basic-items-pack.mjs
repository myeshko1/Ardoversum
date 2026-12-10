import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = resolve(projectRoot, "packs", "basic-items.json");
const packPath = resolve(projectRoot, "packs", "basic-items.db");
const items = JSON.parse(await readFile(sourcePath, "utf8"));

if (!Array.isArray(items) || items.length === 0) {
  throw new Error("Plik packs/basic-items.json musi zawierać listę przedmiotów.");
}

const ids = new Set();
for (const item of items) {
  if (!item || typeof item._id !== "string" || !item.name || item.type !== "equipment") {
    throw new Error("Każdy wpis musi mieć unikalne _id, nazwę oraz type: equipment.");
  }
  if (ids.has(item._id)) throw new Error(`Powtórzone _id przedmiotu: "${item._id}".`);
  ids.add(item._id);
}

await writeFile(packPath, `${items.map(item => JSON.stringify(item)).join("\n")}\n`, "utf8");
console.log(`Zapisano ${items.length} przedmiotów do packs/basic-items.db.`);
