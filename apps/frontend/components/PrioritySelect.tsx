"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import clsx from "clsx";

const PRIORITIES = ["low", "normal", "high", "urgent"] as const;

const priorityColors: Record<string, string> = {
  low: "text-emerald-400",
  normal: "text-sky-400",
  high: "text-amber-400",
  urgent: "text-red-400",
};

export default function PrioritySelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={clsx(
          "flex items-center gap-2 rounded-xl border border-white/10",
          "bg-white/5 px-4 py-2 text-sm",
          "hover:bg-white/10 transition backdrop-blur",
          priorityColors[value]
        )}
      >
        <span className="capitalize">{value}</span>
        <ChevronDown
          size={16}
          className={clsx(
            "transition-transform opacity-70",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div
          className={clsx(
            "absolute flex flex-col gap-1 left-0 md:right-0 z-50 mt-2 w-36 overflow-hidden rounded-xl",
            "border border-white/10 bg-[#1F2029] backdrop-blur-xl"
          )}
        >
          {PRIORITIES.map((p) => (
            <button
              key={p}
              onClick={() => {
                onChange(p);
                setOpen(false);
              }}
              className={clsx(
                "flex w-full items-center px-4 py-2 text-sm capitalize",
                "hover:bg-white/10 transition",
                p === value && "bg-white/10",
                priorityColors[p]
              )}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
