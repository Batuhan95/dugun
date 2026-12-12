import { mockStore } from "./mock";
import { vendors } from "./seed";
import type { Store } from "./types";

let memory: Store | null = null;

function clone(store: Store): Store {
  return JSON.parse(JSON.stringify(store)) as Store;
}

function current(): Store {
  memory ??= mockStore();
  if (!memory.vendors?.length) memory.vendors = vendors;
  return memory;
}

export async function readStore(): Promise<Store> {
  return clone(current());
}

export async function writeStore(store: Store): Promise<void> {
  memory = clone(store);
  if (!memory.vendors?.length) memory.vendors = vendors;
}

export async function updateStore(mutate: (store: Store) => void): Promise<Store> {
  const store = clone(current());
  mutate(store);
  if (!store.vendors?.length) store.vendors = vendors;
  memory = store;
  return clone(store);
}
