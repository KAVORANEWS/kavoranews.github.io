"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { cn } from "@/lib/format";

type Toast = { id: number; message: string; tone: "success" | "error" | "info"; icon?: IconName };

type ToastContextValue = {
  push: (message: string, tone?: Toast["tone"]) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) return { push: () => undefined };
  return context;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((message: string, tone: Toast["tone"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current.slice(-2), { id, message, tone }]);
    setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3600);
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[80] flex flex-col items-center gap-2 px-4 sm:bottom-6">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-[0_18px_40px_-20px_rgba(17,22,31,0.55)] animate-fade-up",
              toast.tone === "success" && "border-emerald/25 bg-white text-ink",
              toast.tone === "error" && "border-accent/30 bg-white text-ink",
              toast.tone === "info" && "border-line-strong bg-white text-ink",
            )}
          >
            <span
              className={cn(
                "grid h-7 w-7 shrink-0 place-items-center rounded-full",
                toast.tone === "success" && "bg-emerald-soft text-emerald",
                toast.tone === "error" && "bg-accent-soft text-accent",
                toast.tone === "info" && "bg-paper-2 text-ink-soft",
              )}
            >
              <Icon name={toast.tone === "error" ? "close" : toast.tone === "info" ? "sparkles" : "check"} className="h-4 w-4" />
            </span>
            <p className="font-medium leading-snug">{toast.message}</p>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
