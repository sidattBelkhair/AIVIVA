"use client";

import { useSyncExternalStore } from "react";
import { getActive, getSessions, subscribe } from "@/lib/storage";

// React access to localStorage. Both hooks return undefined on the server and
// during hydration, which means "not loaded yet".

export function useSessions() {
  return useSyncExternalStore(subscribe, getSessions, () => undefined);
}

export function useActive() {
  return useSyncExternalStore(subscribe, getActive, () => undefined);
}
