"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { apiPost } from "@/lib/api";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { FiArrowRight, FiShield, FiZap, FiSearch } from "react-icons/fi";
import { GrRefresh } from "react-icons/gr";

const SUGGESTIONS = [
  "OTP isn't coming and I can't log in",
  "I need a refund, I paid yesterday",
  "My account is locked after too many attempts",
  "I’m seeing an error while trying to pay",
  "I want to delete my account",
];

export default function HomePage() {
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const heroRef = useRef<HTMLDivElement | null>(null);
  const leftRef = useRef<HTMLDivElement | null>(null);
  const rightRef = useRef<HTMLDivElement | null>(null);

  const placeholder = useMemo(() => {
    return "e.g., OTP not coming / refund request / account locked";
  }, []);

  useEffect(() => {
    if (!heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        heroRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.65, ease: "power3.out" }
      );

      if (leftRef.current) {
        gsap.fromTo(
          leftRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.6, delay: 0.05, ease: "power3.out" }
        );
      }
      if (rightRef.current) {
        gsap.fromTo(
          rightRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.6, delay: 0.12, ease: "power3.out" }
        );
      }
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const createTicket = async (t: string) => {
    const v = t.trim();
    if (!v) return;

    setLoading(true);
    try {
      const res = await apiPost<{ id: number }>("/tickets", { title: v });
      router.push(`/support/${res.id}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-5" ref={heroRef}>
      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-10 py-2 text-xs text-white/70 backdrop-blur">
          <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400/80 shadow-[0_0_18px_rgba(52,211,153,0.55)]" />
          Always-on support, routed by AI
        </div>

        <h1 className="mt-5 text-2xl md:text-4xl font-semibold leading-10 tracking-[0.01rem] text-white/80">
          Resolve support tickets faster
          <span className=""> with a multi-agent workflow.</span>
        </h1>

        <p className="mt-4 text-white/80 tracking-[0.01rem] text-sm md:text-base leading-relaxed">
          Create a ticket and start chatting. The system auto-triages, searches your knowledge base,
          and generates a clear, actionable response — with an agent trace for transparency.
        </p>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div
          ref={leftRef}
          className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs text-white/60">Create a ticket</div>
              <div className="mt-1 text-lg font-semibold text-white/80">What can we help with?</div>
            </div>
          </div>

          <div className="mt-3">
            <label className="text-xs ml-1.5 text-white/60">Ticket title</label>

            <div className="mt-1 flex items-center gap-2 rounded-2xl bg-black/20 px-3 py-2">
              <FiSearch className="h-4 w-4 text-white/40" />
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={placeholder}
                className="w-full bg-transparent px-1 py-2 text-sm text-white outline-none placeholder:text-white/40 placeholder:tracking-wide"
                onKeyDown={(e) => {
                  if (e.key === "Enter") createTicket(title);
                }}
              />
              {title && (
                <button
                  onClick={() => setTitle("")}
                  className="rounded-xl bg-white/5 px-3 py-2 text-xs text-white/70 hover:bg-white/10 transition"
                >
                  Clear
                </button>
              )}
            </div>

            <button
              disabled={loading || !title.trim()}
              onClick={() => createTicket(title)}
              className={[
                "mt-3 w-full rounded-2xl px-4 py-3 text-sm font-medium transition",
                "border border-white/10",
                loading || !title.trim()
                  ? "bg-white/5 text-white/40 cursor-not-allowed"
                  : "bg-white/80 text-black hover:opacity-95",
              ].join(" ")}
            >
              <span className="inline-flex items-center justify-center gap-2">
                {loading ? "Creating…" : "Start conversation"}
                {!loading && <FiArrowRight className="h-4 w-4" />}
              </span>
            </button>

            <div className="mt-4">
              <div className="text-xs text-white/50">Quick examples</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {SUGGESTIONS.slice(0, 3).map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      setTitle(s);
                      requestAnimationFrame(() => {
                        const el = document.querySelector("input");
                        (el as HTMLInputElement | null)?.focus?.();
                      });
                    }}
                    className="rounded-full cursor-pointer border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70 hover:bg-white/10 hover:text-white transition"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 text-[11px] text-white/45">
              Press <span className="text-white/60">Enter</span> to start quickly.
            </div>
          </div>
        </div>

        <div
          ref={rightRef}
          className="rounded-3xl border border-white/10 bg-white/5 p-6 md:p-7 backdrop-blur"
        >
          <div className="text-xs text-white/60">How it works</div>
          <div className="mt-1 text-lg font-semibold text-white/80">A structured workflow, end to end.</div>

          <div className="mt-5 space-y-3">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="flex items-center gap-2 text-sm text-white/80">
                <FiZap className="text-white/70" /> Smart triage
              </div>
              <div className="mt-1 text-sm text-white/70">
                Automatically detects category and priority, then routes to the right tools.
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="flex items-center gap-2 text-sm text-white/80">
                <FiSearch className="text-white/70" /> Knowledge base retrieval
              </div>
              <div className="mt-1 text-sm text-white/70">
                Pulls the most relevant KB snippets and cites sources in the response.
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="flex items-center gap-2 text-sm text-white/80">
                <FiShield className="text-white/70" /> Safety + transparency
              </div>
              <div className="mt-1 text-sm text-white/70">
                Built-in safety checks, plus an agent trace so you can audit decisions.
              </div>
            </div>
          </div>

          <div className="mt-6 tracking-[0.01rem] rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-white/60">
            Tip: Click on <span className="text-white/80">Tickets</span> to review ticket status, priority, and category.
          </div>
        </div>
      </div>
    </main>
  );
}
