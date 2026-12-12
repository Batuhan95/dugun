import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { vendors } from "./seed";
import type { Store } from "./types";

// data/ gitignore'da ve Vercel'de /var/task salt okunur. Okuma bu yüzden klasör açmaz.
// Yerelde kalıcı kayıt data/store.json'da kalır. Sunucuda yazılabilen tek yer geçici dizindir.
const localFile = path.join(process.cwd(), "data", "store.json");

function storeFile(): string {
  if (process.env.VERCEL === "1") return path.join(os.tmpdir(), "dugun-store.json");
  return localFile;
}

function emptyStore(): Store {
  return {
    projects: [],
    vendors,
    rfqs: [],
    quotes: [],
    bookings: [],
  };
}

function normalize(store: Store): Store {
  if (!store.vendors?.length) store.vendors = vendors;
  return store;
}

export function readStore(): Store {
  const file = storeFile();
  if (!fs.existsSync(file)) return emptyStore();
  const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as Store;
  return normalize(parsed);
}

export function writeStore(store: Store) {
  const file = storeFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(normalize(store), null, 2), "utf8");
}

export function updateStore(mutate: (store: Store) => void): Store {
  const store = readStore();
  mutate(store);
  writeStore(store);
  return store;
}
