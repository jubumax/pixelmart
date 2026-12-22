"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import ProfileEditor from "@/components/dashboard/ProfileEditor";
import { buttonVariants } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export default function SellerProfilePage() {
    const { user } = useAuth();

    return (
        <ProfileEditor
            extraHeader={
                user?.id && (
                    <div className="rounded-2xl border bg-card p-5 text-center">
                        <p className="text-sm font-medium">Public Creator Storefront</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                            See how buyers view your bio and approved listings.
                        </p>
                        <Link
                            href={`/creators/${user.id}`}
                            className={buttonVariants({
                                variant: "outline",
                                size: "sm",
                                className: "mt-4 w-full",
                            })}
                        >
                            <ExternalLink className="size-3.5" />
                            View Public Profile
                        </Link>
                    </div>
                )
            }
        />
    );
}
