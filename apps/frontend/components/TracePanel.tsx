"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cx } from "@/lib/utils";
import gsap from "gsap";

type Trace = { id?: number; agent: string; step: string; detail: string; created_at?: string };

export default function TracePanel({ traces }: { traces: Trace[] }) {
    const [open, setOpen] = useState(true);
    const boxRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!boxRef.current) return;
        gsap.fromTo(
            boxRef.current,
            { y: 8, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" }
        );
    }, []);

    const recent = useMemo(() => traces.slice(-8), [traces]);

    return (
        <div ref={boxRef} className="tracking-wide rounded-2xl flex-1 border border-white/10 bg-white/5 p-3 backdrop-blur">
            <div className="flex items-center justify-between">
                <div>
                    <div className="text-base text-white/80">Agent Trace</div>
                    <div className="text-xs text-white/60">What the system is doing, step-by-step</div>
                </div>
                <button
                    onClick={() => setOpen((v) => !v)}
                    className="rounded-xl bg-white/5 px-3 py-2 text-xs text-white/70 hover:text-white hover:bg-white/10 transition"
                >
                    {open ? "Hide" : "Show"}
                </button>
            </div>

            <div className={cx("mt-3 space-y-2", !open && "hidden")}>
                {recent.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-black/20 p-3 text-xs text-white/60">
                        No trace yet. Send a message to trigger the agents.
                    </div>
                ) : (
                    recent.map((t, idx) => (
                        <div key={t.id ?? idx} className="rounded-xl border border-white/10 bg-black/20 p-3">
                            <div className="flex items-center justify-between">
                                <div className="text-xs font-medium text-white">{t.agent}</div>
                                <div className="text-[11px] text-white/50">{t.step}</div>
                            </div>
                            <div className="mt-1 text-xs text-white/70">{t.detail}</div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
