"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function ChatComposer({
    onSend,
    disabled,
}: {
    onSend: (text: string) => void;
    disabled?: boolean;
}) {
    const [text, setText] = useState("");
    const btnRef = useRef<HTMLButtonElement | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    useEffect(() => {
        if (!btnRef.current) return;
        gsap.fromTo(btnRef.current, { scale: 0.96, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25 });
    }, []);

    useEffect(() => {
        if (!btnRef.current) return;
        gsap.fromTo(btnRef.current, { scale: 0.96, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.25 });
    }, []);

    const sendNow = () => {
        const v = text.trim();
        if (!v || disabled) return;
        setText("");
        onSend(v);

        requestAnimationFrame(() => textareaRef.current?.focus());
    };

    return (
        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-2 backdrop-blur">
            <textarea
                value={text}
                ref={textareaRef}
                onChange={(e) => setText(e.target.value)}
                placeholder="Describe your issue… (login, billing, account etc.)"
                onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();

                        sendNow()
                    }
                }}
                className="min-h-10 md:h-10 max-h-35 flex-1 resize-none rounded-xl bg-black/30 px-3 py-2 text-sm text-white outline-none placeholder:text-white/40"
            />
            <button
                ref={btnRef}
                disabled={disabled || !text.trim()}
                onClick={() => {
                    const v = text.trim();
                    if (!v) return;
                    setText("");
                    onSend(v);
                }}
                className="rounded-xl bg-black/20 border border-white/30 px-5 py-2 md:px-10 text-sm text-white disabled:cursor-not-allowed"
            >
                Send
            </button>
        </div>
    );
}
