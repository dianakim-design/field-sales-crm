"use client";

import { useSyncExternalStore } from "react";
import { dayKey } from "./dates";

// The rep's local calendar day. Read in the browser so time zones match the rep, not the server.
// Returns null during server rendering and hydration, so callers can show a skeleton.

function subscribe(onChange: () => void) {
  const id = setInterval(onChange, 60_000);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearInterval(id);
    document.removeEventListener("visibilitychange", onChange);
  };
}

const getSnapshot = () => dayKey(new Date());
const getServerSnapshot = () => null;

export function useTodayKey() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
