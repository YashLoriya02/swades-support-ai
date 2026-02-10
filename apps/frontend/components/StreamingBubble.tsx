"use client";

import { useEffect, useRef, useState } from "react";
import ChatBubble from "./ChatBubble";

export default function StreamingBubble({
    text,
    speedMs = 12,
    onTick,
    onDone,
}: {
    text: string;
    speedMs?: number;
    onTick?: () => void;
    onDone?: () => void;
}) {
    const [shown, setShown] = useState("");
    const iRef = useRef(0);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        setShown("");
        iRef.current = 0;

        if (timerRef.current) window.clearInterval(timerRef.current);

        timerRef.current = window.setInterval(() => {
            iRef.current += 1;
            setShown(text.slice(0, iRef.current));
            onTick?.();

            if (iRef.current >= text.length) {
                if (timerRef.current) window.clearInterval(timerRef.current);
                timerRef.current = null;
                onDone?.();
            }
        }, speedMs);

        return () => {
            if (timerRef.current) window.clearInterval(timerRef.current);
            timerRef.current = null;
        };
    }, [text, speedMs, onTick, onDone]);

    return <ChatBubble role="assistant" text={shown} />;
}
