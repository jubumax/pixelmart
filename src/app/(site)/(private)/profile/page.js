"use client";

import Container from "@/components/common/Container";
import ProfileEditor from "@/components/dashboard/ProfileEditor";

export default function ProfilePage() {
    return (
        <section className="py-12 md:py-16">
            <Container>
                <div className="mb-8">
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                        Account Settings
                    </p>
                    <h1 className="mt-2 heading-section">Your Profile</h1>
                </div>

                <ProfileEditor />
            </Container>
        </section>
    );
}
