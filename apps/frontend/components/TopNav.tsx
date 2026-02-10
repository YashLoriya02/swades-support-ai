"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/utils";
import Logo from "./Logo";

export default function TopNav() {
    const pathname = usePathname();

    const Item = ({ href, label }: { href: string; label: string }) => (
        <Link
            href={href}
            className={cx(
                "rounded-xl py-2 text-sm transition",
                pathname === href ? "hidden" : "bg-white/10 px-6 text-white"
            )}
        >
            {label}
        </Link>
    );

    return (
        <div className="sticky top-0 z-50 border-b border-white/10 bg-black/10 backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
                <Link href="/" className="flex items-center gap-4">
                    <Logo />
                    <div className="leading-tight">
                        <div className="text-base tracking-[0.02rem] font-semibold text-white">Swades Support AI</div>
                    </div>
                </Link>

                <div className="flex items-center gap-2">
                    <Item href="/" label="New Ticket" />
                    <Item href="/admin" label="View Tickets" />
                </div>
            </div>
        </div>
    );
}
