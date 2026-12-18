"use client";

import Container from "@/components/common/Container";
import UserAvatar from "@/components/common/UserAvatar";
import { useAuth } from "@/hooks/useAuth";

export default function ProfilePage() {
    const { user } = useAuth();

    return (
        <Container className="section-y">
            <div className="flex items-center gap-4">

                <UserAvatar user={user} className="size-16 text-xl" />

                <div>
                    <h1 className="heading-section">{user?.name}</h1>
                    <p className="text-muted-foreground">{user?.email}</p>

                    <span className="mt-2 inline-block rounded-full bg-muted px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-secondary">
                        {user?.role}
                    </span>
                </div>

            </div>
        </Container>
    );
}