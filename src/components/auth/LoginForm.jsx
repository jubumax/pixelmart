"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import AuthDivider from "@/components/auth/AuthDivider";
import GoogleButton from "@/components/auth/GoogleButton";
import PasswordField from "@/components/auth/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { withRedirect } from "@/lib/redirect";
import { validateLogin } from "@/lib/validators";

export default function LoginForm({ redirectTo = "/", oauthError = null }) {
    const router = useRouter();
    const [values, setValues] = useState({ email: "", password: "" });
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (oauthError) {
            toast.error("Google sign-in could not be completed. Please try again.");
        }
    }, [oauthError]);

    const update = (field, value) => {
        setValues((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const found = validateLogin(values);
        setErrors(found);
        if (Object.keys(found).length > 0) {
            toast.error("Please fix the highlighted fields");
            return;
        }

        setSubmitting(true);
        const { error } = await authClient.signIn.email({
            email: values.email.trim(),
            password: values.password,
        });
        setSubmitting(false);

        if (error) {
            toast.error(error.message || "Login failed. Please try again.");
            return;
        }

        toast.success("Welcome back!");
        router.push(redirectTo);
        router.refresh();
    };

    return (
        <div className="space-y-6">
            <GoogleButton redirectTo={redirectTo} />
            <AuthDivider />

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={values.email}
                        onChange={(e) => update("email", e.target.value)}
                        aria-invalid={!!errors.email}
                    />
                    {errors.email && (
                        <p className="text-sm text-destructive">{errors.email}</p>
                    )}
                </div>

                <PasswordField
                    value={values.password}
                    onChange={(v) => update("password", v)}
                    error={errors.password}
                    autoComplete="current-password"
                />

                <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                    {submitting ? (
                        <>
                            <Loader2 className="size-4 animate-spin" /> Logging in...
                        </>
                    ) : (
                        "Login"
                    )}
                </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground">
                New to PixelMart?{" "}
                <Link
                    href={withRedirect("/register", redirectTo)}
                    className="font-medium text-primary-ink underline-offset-4 hover:underline"
                >
                    Create an account
                </Link>
            </p>
        </div>
    );
}