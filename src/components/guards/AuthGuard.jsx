"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Loader from "@/components/common/Loader";
import { useAuth } from "@/hooks/useAuth";

export default function AuthGuard({ roles, children }) {
    const router = useRouter();
    const { user, isPending, isBlocked, logout } = useAuth();
    const notified = useRef(false);

    const forbidden =
        !!user && !isBlocked && !!roles && !roles.includes(user.role);
    const allowed = !!user && !isBlocked && !forbidden;

    useEffect(() => {
        if (isPending) return;

        if (!user) {
            const target = window.location.pathname + window.location.search;
            router.replace(`/login?redirect=${encodeURIComponent(target)}`);
            return;
        }

        if (isBlocked) {
            if (!notified.current) {
                notified.current = true;
                toast.error("Your account has been blocked. Please contact support.");
            }
            logout();
            return;
        }

        if (forbidden) router.replace("/unauthorized");
    }, [isPending, user, isBlocked, forbidden, router, logout]);

    if (!allowed) return <Loader label="Checking access" />;
    return children;
}