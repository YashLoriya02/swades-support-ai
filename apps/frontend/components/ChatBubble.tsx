import { cx } from "@/lib/utils";
import ReactMarkdown from "react-markdown"

export default function ChatBubble({ role, text }: { role: "user" | "assistant"; text: string }) {
    const isUser = role === "user";
    return (
        <div className={cx("flex", isUser ? "justify-end" : "justify-start")}>
            <div
                className={cx(
                    "max-w-[85%] rounded-2xl text-white/80 px-4 py-3 text-sm leading-5 md:leading-6 tracking-wide border",
                    isUser
                        ? "bg-white/10 border-white/20"
                        : "bg-white/5 border-white/10"
                )}
            >
                <ReactMarkdown>
                    {text}
                </ReactMarkdown>
            </div>
        </div>
    );
}
