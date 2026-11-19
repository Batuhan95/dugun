import fs from "node:fs";
import path from "node:path";
import { vendors } from "./seed";
import type { Store } from "./types";

const file = path.join(process.cwd(), "data", "store.json");

function emptyStore(): Store {
  return {
    projects: [],
    vendors,
    rfqs: [],
    quotes: [],
    bookings: [],
  };
}

export function readStore(): Store {
  if (!fs.existsSync(file)) {
    const store = emptyStore();
    writeStore(store);
    return store;
  }
  const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as Store;
  if (!parsed.vendors?.length) parsed.vendors = vendors;
  return parsed;
}

export function writeStore(store: Store) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(store, null, 2), "utf8");
}

export function updateStore(mutate: (store: Store) => void): Store {
  const store = readStore();
  mutate(store);
  writeStore(store);
  return store;
}
