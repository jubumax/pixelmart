"use client";

import { useEffect, useRef } from "react";
import { DURATION, EASE } from "@/constants/motion";


export default function FadeIn({ children, className, delay = 0 }) {
    const ref = useRef(null);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;
        if (reduceMotion) return;

        if (element.getBoundingClientRect().top < window.innerHeight) return;

        element.style.opacity = "0";
        element.style.transition = `opacity ${DURATION.reveal}s cubic-bezier(${EASE.join(",")}) ${delay}s`;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    element.style.opacity = "1";
                    observer.disconnect();
                }
            },
            { rootMargin: "0px 0px 80px 0px" }
        );
        observer.observe(element);

        return () => {
            observer.disconnect();
            element.style.opacity = "";
            element.style.transition = "";
        };
    }, [delay]);

    return (
        <div ref={ref} className={className}>
            {children}
        </div>
    );
}