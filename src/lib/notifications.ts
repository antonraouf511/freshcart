"use client";

import { toast } from "react-toastify";
import { ApiError, getApiErrorMessage, SESSION_EXPIRED } from "./api/client";

type Variant = "success" | "error" | "warning" | "info";

// Include queued messages in deduplication when the visible stack is full.
const pending = new Set<string>();

function show(type: Variant, message: string) {
  const toastId = `${type}:${message}`;
  if (pending.has(toastId)) return;
  pending.add(toastId);
  toast(message, {
    type,
    role: type === "error" ? "alert" : "status",
    onClose: () => { pending.delete(toastId); },
  });
}

export const notify = {
  success: (message: string) => show("success", message),
  error: (message: string) => show("error", message),
  warning: (message: string) => show("warning", message),
  info: (message: string) => show("info", message),
  failure(error: unknown, fallback: string) {
    // The session guard owns this message, including background 401s.
    if (error instanceof ApiError && error.message === SESSION_EXPIRED) return;
    if (error instanceof ApiError && error.message === "Authentication required.") {
      show("warning", "Please sign in to continue.");
      return;
    }
    show("error", getApiErrorMessage(error, fallback));
  },
};

export async function notifyAction(
  action: () => Promise<void>,
  success: string,
  failure: string,
) {
  try {
    await action();
    notify.success(success);
  } catch (error) {
    notify.failure(error, failure);
  }
}
