"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Loader from "@/components/common/Loader";
import AuthGuard from "@/components/guards/AuthGuard";
import { dashboardPath } from "@/constants/roles";
import { useAuth } from "@/hooks/useAuth";

function RoleRedirect() {
    const router = useRouter();
    const { user } = useAuth();

    useEffect(() => {
        if (user) router.replace(dashboardPath(user.role));
    }, [user, router]);

    return <Loader label="Opening your dashboard…" />;
}

export default function DashboardIndexPage() {
    return (
        <AuthGuard>
            <RoleRedirect />
        </AuthGuard>
    );
}
