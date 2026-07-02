"use client";

import { useProductsStore } from "@/stores";
import { useStoreSync } from "@/hooks";
// import type { SyncedWithArticlesProps } from "./synced-with-articles.defs";

export const SyncedClientStore = ({ state }: any) => {
  useStoreSync(useProductsStore, state);
  return null;
};
