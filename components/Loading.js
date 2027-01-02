"use client";
import { useEffect, useState } from "react";

// Shows "Loading, please wait..." only if loading takes longer than
// `delay` ms, so fast pages never flash a loading message.
export function useDelayedLoading(active, delay = 400) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!active) {
      setShow(false);
      return;
    }
    const timer = setTimeout(() => setShow(true), delay);
    return () => clearTimeout(timer);
  }, [active, delay]);
  return show;
}

export function DelayedLoading({ active, delay = 400, label = "Loading, please wait..." }) {
  const show = useDelayedLoading(active, delay);
  if (!show) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-3 border bg-neutral-50 px-4 py-3 font-semibold"
    >
      <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-neutral-300 border-t-black" />
      {label}
    </div>
  );
}
