"use client";

import { useSyncExternalStore } from "react";

// Keeps the reset email in this tab only, instead of in the URL (history, logs, Referer).
const KEY = "freshcart_reset_email";

export function saveResetEmail(email: string) {
  try {
    sessionStorage.setItem(KEY, email);
  } catch {
    // Storage blocked: the user will be asked to start again.
  }
}

export function clearResetEmail() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}

function readResetEmail() {
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

const subscribe = () => () => {};

export function useResetEmail() {
  return useSyncExternalStore(subscribe, readResetEmail, () => "");
}
