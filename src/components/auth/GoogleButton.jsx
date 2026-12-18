"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export default function GoogleButton({
    redirectTo = "/",
    label = "Continue with Google",
}) {
    const [loading, setLoading] = useState(false);

    const handleClick = async () => {
        setLoading(true);
        const { error } = await authClient.signIn.social({
            provider: "google",
            callbackURL: redirectTo,
            errorCallbackURL: "/login",
        });

        if (error) {
            setLoading(false);
            toast.error(error.message || "Google sign-in failed. Please try again.");
        }
    };

    return (
        <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full"
            onClick={handleClick}
            disabled={loading}
        >
            {loading ? (
                <Loader2 className="size-4 animate-spin" />
            ) : (
                <FcGoogle className="size-5" />
            )}
            {label}
        </Button>
    );
}