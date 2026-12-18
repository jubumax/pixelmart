"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Loader from "@/components/common/Loader";
import { useAuth } from "@/hooks/useAuth";
import { getSafeRedirect } from "@/lib/redirect";

export default function GuestGuard({ children }) {
    const router = useRouter();
    const { user, isBlocked } = useAuth();
    const loggedIn = !!user && !isBlocked;

    useEffect(() => {
        if (!loggedIn) return;
        const redirect = new URLSearchParams(window.location.search).get("redirect");
        router.replace(getSafeRedirect(redirect));
    }, [loggedIn, router]);

    if (loggedIn) return <Loader label="Redirecting" />;
    return children;
}