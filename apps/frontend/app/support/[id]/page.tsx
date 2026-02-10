"use client";

import ChatBubble from "@/components/ChatBubble";
import ChatComposer from "@/components/ChatComposer";
import PrioritySelect from "@/components/PrioritySelect";
import StreamingBubble from "@/components/StreamingBubble";
import TracePanel from "@/components/TracePanel";
import { apiGet, apiPatch, sseStream, TicketDetail } from "@/lib/api";
import gsap from "gsap";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { GrRefresh } from "react-icons/gr";

export default function SupportChatPage() {
    const { id } = useParams<{ id: string }>();
    const [data, setData] = useState<TicketDetail | null>(null);
    const [sending, setSending] = useState(false);
    const [tempAnswer, setTempAnswer] = useState<string | null>(null);
    const wrapRef = useRef<HTMLDivElement | null>(null);

    const scrollAreaRef = useRef<HTMLDivElement | null>(null);
    const localIdRef = useRef(1);
    const nextLocalId = () => Date.now() * 1000 + (localIdRef.current++ % 1000);

    const scrollToBottom = (smooth = true) => {
        const el = scrollAreaRef.current;
        if (!el) return;
        el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
    };

    const scrollNextFrame = (smooth = true) => {
        requestAnimationFrame(() => requestAnimationFrame(() => scrollToBottom(smooth)));
    };

    useEffect(() => {
        (async () => {
            const d = await apiGet<TicketDetail>(`/tickets/${id}`);
            setData(d);
        })();
    }, [id]);

    useEffect(() => {
        if (!wrapRef.current) return;
        gsap.fromTo(
            wrapRef.current,
            { opacity: 0, y: 10 },
            { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }
        );
    }, [data?.ticket?.id]);

    const messages = useMemo(() => data?.messages ?? [], [data]);
    const traces = useMemo(() => data?.traces ?? [], [data]);

    async function refresh() {
        const d = await apiGet<TicketDetail>(`/tickets/${id}`);
        setData(d);
    }

    async function updateTicket(patch: { status?: string; priority?: string; category?: string }) {
        await apiPatch(`/tickets/${id}`, patch);
        await refresh();
    }

    useEffect(() => {
        if (!data) return;
        scrollNextFrame(false);
    }, [data?.messages?.length]);

    return (
        <main className="mx-auto w-full scrollbar max-w-full p-4 md:px-10 md:py-8" ref={wrapRef}>
            {!data ? (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-white/70">
                    Loading…
                </div>
            ) : (
                <div className="flex flex-col md:flex-row justify-center gap-5 md:gap-8 w-full">
                    <div className="rounded-3xl h-fit border border-white/10 md:w-[60%] bg-white/5 backdrop-blur">
                        <div className="hidden md:flex md:items-center justify-between border-b border-white/10 p-4">
                            <div>
                                <div className="ml-1 text-xs text-white/60">Ticket #{data.ticket.id}</div>
                                <div className="ml-1 text-base font-semibold">{data.ticket.title}</div>
                                <div className="mt-2 flex gap-2 text-[11px] text-white/60">
                                    <span className="rounded-full bg-white/10 px-2 py-1">
                                        status: {data.ticket.status}
                                    </span>
                                    <span className="rounded-full bg-white/10 px-2 py-1">
                                        priority: {data.ticket.priority}
                                    </span>
                                    <span className="rounded-full bg-white/10 px-2 py-1">
                                        category: {data.ticket.category}
                                    </span>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <PrioritySelect
                                    value={data.ticket.priority}
                                    onChange={(v) => updateTicket({ priority: v })}
                                />

                                <button
                                    onClick={refresh}
                                    className="flex h-10 gap-2.5 items-center rounded-xl bg-white/5 px-5 border border-white/10 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 transition"
                                >
                                    <GrRefresh className="h-4 w-4" />
                                    Refresh
                                </button>

                                <button
                                    onClick={() => updateTicket({ status: data.ticket.status === "open" ? "closed" : "open" })}
                                    className="rounded-xl bg-white/10 px-4 py-2 text-sm text-white/70 hover:opacity-90 transition"
                                >
                                    {data.ticket.status === "open" ? "Close Ticket" : "Reopen Ticket"}
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-col md:hidden md:items-center justify-between border-b border-white/10 gap-2 p-4">
                            <div className="flex flex-col gap-3 justify-between">
                                <div className="flex justify-between ">
                                    <div>
                                        <div className="ml-1 text-xs text-white/60">Ticket #{data.ticket.id}</div>
                                        <div className="ml-1 text-base font-semibold">{data.ticket.title}</div>
                                    </div>

                                    <button
                                        onClick={refresh}
                                        className="justify-center flex h-10 items-center rounded-xl bg-white/5 px-3 border border-white/10 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 transition"
                                    >
                                        <GrRefresh className="h-4 w-4" />
                                    </button>
                                </div>

                                <div className="flex gap-3 justify-between">
                                    <PrioritySelect
                                        value={data.ticket.priority}
                                        onChange={(v) => updateTicket({ priority: v })}
                                    />

                                    <button
                                        onClick={() => updateTicket({ status: data.ticket.status === "open" ? "closed" : "open" })}
                                        className="flex h-10 justify-center items-center rounded-xl bg-white/5 px-5 border border-white/10 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 transition"
                                    >
                                        {data.ticket.status === "open" ? "Close Ticket" : "Reopen Ticket"}
                                    </button>
                                </div>
                            </div>

                            <div className="mt-2 flex gap-2 text-[11px] text-white/60">
                                <span className="rounded-lg bg-white/10 w-full mx-auto flex justify-center items-center py-1">
                                    status: {data.ticket.status}
                                </span>
                                <span className="rounded-lg bg-white/10 w-full mx-auto flex justify-center items-center py-1">
                                    priority: {data.ticket.priority}
                                </span>
                                <span className="rounded-lg bg-white/10 w-full mx-auto flex justify-center items-center py-1">
                                    category: {data.ticket.category}
                                </span>
                            </div>
                        </div>

                        <div
                            ref={scrollAreaRef}
                            className="h-[50vh] scroll-smooth overflow-auto scrollbar p-4 space-y-3"
                        >
                            {messages.map((m) => (
                                <ChatBubble key={m.id} role={m.role as any} text={m.content} />
                            ))}

                            {
                                tempAnswer &&
                                !messages.some((m) => m.role === "assistant" && m.content === tempAnswer) && (
                                    <StreamingBubble
                                        text={tempAnswer}
                                        speedMs={10}
                                        onDone={() => {
                                            scrollNextFrame?.(true);
                                        }}
                                    />
                                )
                            }

                            {sending && (
                                <div className="text-xs text-white/50">
                                    Agents are working… (streaming trace on the right)
                                </div>
                            )}
                        </div>

                        <div className="p-4 border-t border-white/10">
                            <ChatComposer
                                disabled={sending}
                                onSend={(text) => {
                                    setSending(true);
                                    setTempAnswer(null);

                                    setData((prev) =>
                                        prev
                                            ? {
                                                ...prev,
                                                messages: [
                                                    ...prev.messages,
                                                    {
                                                        id: nextLocalId(),
                                                        role: "user",
                                                        content: text,
                                                        created_at: new Date().toISOString(),
                                                    },
                                                ],
                                            }
                                            : prev
                                    );

                                    scrollNextFrame(true);

                                    const stop = sseStream(Number(id), text, async (ev) => {
                                        if (ev.type === "trace") {
                                            setData((prev) =>
                                                prev
                                                    ? {
                                                        ...prev,
                                                        traces: [
                                                            ...prev.traces,
                                                            {
                                                                id: nextLocalId(),
                                                                agent: ev.data.agent,
                                                                step: ev.data.step,
                                                                detail: ev.data.detail,
                                                                created_at: new Date().toISOString(),
                                                            },
                                                        ],
                                                    }
                                                    : prev
                                            );
                                        }

                                        if (ev.type === "final") {
                                            setTempAnswer(ev.data.answer);
                                            await refresh();
                                            setSending(false);
                                            scrollNextFrame(true);
                                            stop();
                                        }

                                        if (ev.type === "error") {
                                            setSending(false);
                                            stop();
                                        }
                                    });
                                }}
                            />
                        </div>
                    </div>

                    <div className="flex flex-col-reverse md:flex-row md:w-1/2 gap-5 space-y-4">
                        <TracePanel traces={traces} />

                        <div className="rounded-2xl flex-1 border border-white/10 bg-white/5 p-4 backdrop-blur">
                            <div className="text-base">Try these prompts</div>
                            <div className="mt-2 space-y-2 text-sm text-white/70">
                                <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                                    "I need a refund, I paid yesterday."
                                </div>
                                <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                                    "OTP isn't coming and I can't log in."
                                </div>
                                <div className="rounded-xl border border-white/10 bg-black/20 p-3">
                                    "I want to delete my account."
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
