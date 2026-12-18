"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import PasswordField from "@/components/auth/PasswordField";
import PhotoField from "@/components/auth/PhotoField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { validateRegister } from "@/lib/validators";
import AuthDivider from "@/components/auth/AuthDivider";
import GoogleButton from "@/components/auth/GoogleButton";
import { withRedirect } from "@/lib/redirect";

const initialValues = { name: "", email: "", photo: "", password: "" };

export default function RegisterForm({ redirectTo = "/" }) {
    const router = useRouter();
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    const update = (field, value) => {
        setValues((prev) => ({ ...prev, [field]: value }));
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const found = validateRegister(values);
        setErrors(found);
        if (Object.keys(found).length > 0) {
            toast.error("Please fix the highlighted fields");
            return;
        }

        setSubmitting(true);
        const { error } = await authClient.signUp.email({
            name: values.name.trim(),
            email: values.email.trim(),
            password: values.password,
            image: values.photo || undefined,
        });
        setSubmitting(false);

        if (error) {
            toast.error(error.message || "Registration failed. Please try again.");
            return;
        }

        toast.success("Account created! Welcome to PixelMart.");
        router.push(redirectTo);
        router.refresh();
    };


    return (
        <div className="space-y-6">

            <GoogleButton redirectTo={redirectTo} label="Sign up with Google" />
            <AuthDivider />

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="space-y-2">
                    <Label htmlFor="name">Full name</Label>
                    <Input
                        id="name"
                        autoComplete="name"
                        placeholder="Your name"
                        value={values.name}
                        onChange={(e) => update("name", e.target.value)}
                        aria-invalid={!!errors.name}
                    />
                    {errors.name && (
                        <p className="text-sm text-destructive">{errors.name}</p>
                    )}
                </div>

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

                <PhotoField
                    name={values.name}
                    value={values.photo}
                    onChange={(url) => update("photo", url)}
                    error={errors.photo}
                />

                <PasswordField
                    showRules
                    value={values.password}
                    onChange={(v) => update("password", v)}
                    error={errors.password}
                />

                <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                    {submitting ? (
                        <>
                            <Loader2 className="size-4 animate-spin" /> Creating account...
                        </>
                    ) : (
                        "Create account"
                    )}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <Link
                        href={withRedirect("/login", redirectTo)}
                        className="font-medium text-primary-ink underline-offset-4 hover:underline"
                    >
                        Login
                    </Link>
                </p>
            </form>
        </div>
    );
}