"use client";
import { useState, useCallback } from "react";

type Toast = {
  id: string;
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
};

let listeners: ((toasts: Toast[]) => void)[] = [];
let toasts: Toast[] = [];

function addToast(toast: Omit<Toast, "id">) {
  const id = Math.random().toString(36).slice(2);
  toasts = [...toasts, { ...toast, id }];
  listeners.forEach((l) => l([...toasts]));
  setTimeout(() => dismissToast(id), 4000);
  return id;
}

function dismissToast(id: string) {
  toasts = toasts.filter((t) => t.id !== id);
  listeners.forEach((l) => l([...toasts]));
}

export function useToast() {
  const [localToasts, setLocalToasts] = useState<Toast[]>(toasts);

  const subscribe = useCallback(() => {
    const listener = (t: Toast[]) => setLocalToasts(t);
    listeners.push(listener);
    return () => { listeners = listeners.filter((l) => l !== listener); };
  }, []);

  useState(() => subscribe());

  return {
    toasts: localToasts,
    toast: addToast,
    dismiss: dismissToast,
  };
}

export const toast = addToast;
