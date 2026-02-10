const Logo = ({ size = 32 }: { size?: number }) => {
    return (
        <div
            style={{ width: size, height: size }}
            className="relative flex items-center justify-center rounded-xl bg-white/5 border border-white/10"
        >
            <div className="absolute inset-0 rounded-xl bg-violet-500/20 blur-md" />

            <svg
                width={size - 8}
                height={size - 8}
                viewBox="0 0 100 100"
                fill="none"
                className="relative z-10"
            >
                <circle cx="50" cy="50" r="8" fill="#E9D5FF" />

                <circle cx="50" cy="18" r="5" fill="#C4B5FD" />
                <circle cx="82" cy="50" r="5" fill="#C4B5FD" />
                <circle cx="50" cy="82" r="5" fill="#C4B5FD" />
                <circle cx="18" cy="50" r="5" fill="#C4B5FD" />

                <line x1="50" y1="26" x2="50" y2="42" stroke="#A78BFA" strokeWidth="2" />
                <line x1="58" y1="50" x2="74" y2="50" stroke="#A78BFA" strokeWidth="2" />
                <line x1="50" y1="58" x2="50" y2="74" stroke="#A78BFA" strokeWidth="2" />
                <line x1="26" y1="50" x2="42" y2="50" stroke="#A78BFA" strokeWidth="2" />
            </svg>
        </div>
    );
}

export default Logo