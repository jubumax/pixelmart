"use client";

import { motion } from "motion/react";
import FileStamp from "@/components/common/FileStamp";
import { cn } from "@/lib/utils";

function Float({ className, delay = 0, amplitude = 6, duration = 7, children }) {
    return (
        <motion.div
            className={cn("absolute", className)}
            animate={{ y: [0, -amplitude, 0] }}
            transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
        >
            {children}
        </motion.div>
    );
}

const tile = "rounded-2xl border p-4 shadow-soft";

const codeLines = [
    { w: "w-1/3", color: "bg-primary", indent: "ml-0" },
    { w: "w-4/5", color: "bg-background/30", indent: "ml-3" },
    { w: "w-3/5", color: "bg-success", indent: "ml-3" },
    { w: "w-2/3", color: "bg-background/30", indent: "ml-6" },
    { w: "w-1/4", color: "bg-warning", indent: "ml-3" },
];

export default function HeroVisual() {
    return (
        <div
            aria-hidden="true"
            className="relative mx-auto h-[18rem] w-[20.4rem] sm:h-[25rem] sm:w-[28rem] lg:mx-0 lg:h-[22rem] lg:w-[24.5rem] xl:h-[27rem] xl:w-[30.5rem]"
        >
            <div className="absolute left-0 top-0 h-[30rem] w-[34rem] origin-top-left scale-[0.6] sm:scale-[0.82] lg:scale-[0.72] xl:scale-[0.9]">

                {/* UI Kit */}
                <Float className="left-2 top-10 z-10 w-56 -rotate-3">
                    <div className={cn(tile, "bg-card")}>
                        <div className="flex items-center justify-between">
                            <FileStamp type="FIG" />

                            <div className="flex gap-1">
                                <span className="size-2 rounded-full bg-primary" />
                                <span className="size-2 rounded-full bg-warning" />
                                <span className="size-2 rounded-full bg-success" />
                            </div>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2">
                            <div className="h-14 rounded-lg bg-muted" />
                            <div className="h-14 rounded-lg bg-primary" />
                        </div>

                        <div className="mt-3 h-2 w-3/4 rounded-full bg-foreground/15" />
                        <div className="mt-3 h-8 rounded-lg bg-foreground" />

                        <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                            UI Kits
                        </p>
                    </div>
                </Float>

                {/* Source code */}
                <Float
                    className="right-2 top-2 z-20 w-52 rotate-3"
                    delay={1.2}
                    amplitude={8}
                    duration={8}
                >
                    <div className={cn(tile, "border-foreground bg-foreground text-background")}>
                        <div className="flex items-center justify-between">
                            <FileStamp
                                type="ZIP"
                                className="border-background/40 bg-transparent text-background/80"
                            />
                            <span className="font-mono text-[10px] text-background/50">
                                page.js
                            </span>
                        </div>

                        <div className="mt-4 space-y-2">
                            {codeLines.map((line, i) => (
                                <div
                                    key={i}
                                    className={cn("h-1.5 rounded-full", line.w, line.color, line.indent)}
                                />
                            ))}
                        </div>

                        <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-background/50">
                            Source code
                        </p>
                    </div>
                </Float>

                {/* Fonts */}
                <Float className="left-40 top-[17rem] z-30 w-44 rotate-2" delay={2.4} duration={6}>
                    <div className={cn(tile, "bg-muted")}>
                        <div className="flex items-center justify-between">
                            <FileStamp type="TTF" />
                            <span className="font-mono text-[10px] text-muted-foreground">
                                Aa Bb Cc
                            </span>
                        </div>

                        <p className="mt-2 font-heading text-6xl font-semibold leading-none text-foreground">
                            Aa
                        </p>

                        <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                            Fonts
                        </p>
                    </div>
                </Float>

                {/* Illustration */}
                <Float className="right-2 top-[15.5rem] z-10 w-48 -rotate-2" delay={3.6} amplitude={7}>
                    <div className={cn(tile, "bg-card")}>
                        <div className="flex items-center justify-between">
                            <FileStamp type="SVG" />
                            <span className="size-2 rounded-full bg-secondary" />
                        </div>

                        <svg viewBox="0 0 120 80" className="mt-2 h-20 w-full">
                            <circle cx="38" cy="42" r="24" className="fill-primary" />
                            <rect x="58" y="14" width="46" height="46" rx="10" className="fill-secondary" />
                            <path d="M18 74 L52 34 L86 74 Z" className="fill-warning" />
                        </svg>

                        <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                            Illustrations
                        </p>
                    </div>
                </Float>

                {/* mini stamps */}
                <Float className="bottom-2 left-4 z-10" delay={0.6} amplitude={5} duration={6}>
                    <FileStamp type="PSD" className="rotate-6 text-xs" />
                </Float>

                <Float className="bottom-0 right-24 z-10" delay={1.8} amplitude={5} duration={7}>
                    <FileStamp type="PDF" className="-rotate-6 text-xs" />
                </Float>
            </div>
        </div>
    );
}