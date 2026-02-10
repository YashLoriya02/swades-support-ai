"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { apiGet, Ticket } from "@/lib/api";
import Link from "next/link";
import gsap from "gsap";
import { GrRefresh } from "react-icons/gr";
import { FiSearch } from "react-icons/fi";

const Pill = ({
    label,
    tone = "neutral",
}: {
    label: string;
    tone?: "neutral" | "green" | "yellow" | "red" | "blue" | "purple";
}) => {
    const tones: Record<string, string> = {
        neutral: "bg-white/8 text-white/70 border-white/10",
        green: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
        yellow: "bg-amber-500/10 text-amber-300 border-amber-500/20",
        red: "bg-red-500/10 text-red-300 border-red-500/20",
        blue: "bg-sky-500/10 text-sky-300 border-sky-500/20",
        purple: "bg-violet-500/10 text-violet-300 border-violet-500/20",
    };

    return (
        <span
            className={[
                "inline-flex items-center rounded-full border px-5 py-2 text-[11px] leading-none",
                "backdrop-blur",
                tones[tone],
            ].join(" ")}
        >
            {label}
        </span>
    );
}

const toneForStatus = (s: string) => (s === "closed" ? "neutral" : "green");
const toneForPriority = (p: string) => {
    if (p === "urgent") return "red";
    if (p === "high") return "yellow";
    if (p === "normal") return "blue";
    return "green";
};
const toneForCategory = (c: string) => {
    if (c === "security") return "red";
    if (c === "billing") return "purple";
    if (c === "technical") return "yellow";
    if (c === "account") return "blue";
    return "neutral";
};

export default function AdminPage() {
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [q, setQ] = useState("");
    const [loading, setLoading] = useState(false);
    const ref = useRef<HTMLDivElement | null>(null);

    const load = async () => {
        setLoading(true);
        try {
            const t = await apiGet<Ticket[]>("/tickets");
            setTickets(t);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    useEffect(() => {
        if (!ref.current) return;
        gsap.fromTo(
            ref.current,
            { y: 10, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" }
        );
    }, []);

    const filtered = useMemo(() => {
        const s = q.trim().toLowerCase();
        if (!s) return tickets;
        return tickets.filter((t) =>
            (t.title + " " + t.status + " " + t.priority + " " + t.category)
                .toLowerCase()
                .includes(s)
        );
    }, [tickets, q]);

    const openCount = useMemo(
        () => tickets.filter((t) => t.status === "open").length,
        [tickets]
    );
    const closedCount = useMemo(
        () => tickets.filter((t) => t.status === "closed").length,
        [tickets]
    );

    return (
        <main className="mx-auto max-w-6xl px-4 py-4" ref={ref}>
            <div className="flex justify-between items-start gap-4">
                <div>
                    <h1 className="mt-1 text-white/80 text-2xl tracking-tight">Tickets</h1>
                    <p className="mt-1 text-sm tracking-wide text-white/70">
                        Search and open any ticket to review messages and agent trace.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                        <Pill label={`Total: ${tickets.length}`} />
                        <Pill label={`Open: ${openCount}`} tone="green" />
                        <Pill label={`Closed: ${closedCount}`} tone="red" />
                    </div>
                </div>

                <div className="flex w-full max-w-xl flex-col gap-3 md:flex-row md:items-end">
                    <div className="w-full">
                        <div className="mt-2 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-1 backdrop-blur">
                            <FiSearch className="h-4 w-4 text-white/40" />
                            <input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Search by title / status / category / priority"
                                className="w-full bg-transparent px-1 py-2 text-sm text-white outline-none placeholder:text-white/40"
                            />
                            {q && (
                                <button
                                    onClick={() => setQ("")}
                                    className="rounded-lg bg-white/5 px-2 py-1 text-xs text-white/70 hover:bg-white/10 transition"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>

                    <button
                        onClick={load}
                        className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 text-sm text-white/80 hover:bg-white/10 hover:text-white transition"
                    >
                        <GrRefresh className={loading ? "animate-spin" : ""} />
                        {loading ? "Refreshing" : "Refresh"}
                    </button>
                </div>
            </div>

            <div className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur">
                <div className="grid grid-cols-[1fr_140px_140px_160px] gap-2 border-b border-white/10 px-4 py-3 text-xs text-white/60">
                    <div>Title</div>
                    <div className="ml-2">Status</div>
                    <div className="ml-2">Priority</div>
                    <div className="ml-2">Category</div>
                </div>

                {filtered.length === 0 ? (
                    <div className="p-10 text-sm text-white/70">
                        {tickets.length === 0 ? (
                            <div className="space-y-2">
                                <div className="text-white">No tickets yet.</div>
                                <div className="text-white/60">
                                    Create a new ticket from the top nav to see it here.
                                </div>
                            </div>
                        ) : (
                            "No matching tickets."
                        )}
                    </div>
                ) : (
                    filtered.map((t) => (
                        <Link
                            key={t.id}
                            href={`/support/${t.id}`}
                            className={[
                                "group grid grid-cols-[1fr_140px_140px_160px] gap-2 px-4 py-3",
                                "border-b border-white/10 transition",
                                "hover:bg-white/6",
                            ].join(" ")}
                        >
                            <div className="min-w-0">
                                <div className="md:truncate text-base tracking-wide text-white/80 group-hover:text-white/80">
                                    {t.title}
                                </div>
                                <div className="mt-1 text-xs text-white/50">
                                    Ticket #{t.id}
                                </div>
                            </div>

                            <div className="flex items-center">
                                <Pill label={t.status} tone={toneForStatus(t.status)} />
                            </div>

                            <div className="flex items-center">
                                <Pill label={t.priority} tone={toneForPriority(t.priority)} />
                            </div>

                            <div className="flex items-center">
                                <Pill label={t.category} tone={toneForCategory(t.category)} />
                            </div>
                        </Link>
                    ))
                )}
            </div>
        </main>
    );
}
