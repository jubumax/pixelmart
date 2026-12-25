"use client";

import Loader from "@/components/common/Loader";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
    CheckCircle2,
    Clock,
    Loader2,
    Store,
    XCircle,
} from "lucide-react";
import { toast } from "sonner";
import Container from "@/components/common/Container";
import AuthGuard from "@/components/guards/AuthGuard";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROLES } from "@/constants/roles";
import { useAuth } from "@/hooks/useAuth";
import { apiFetch } from "@/lib/api";
import { authFetch } from "@/lib/authFetch";
import { formatDate } from "@/lib/format";
import { Select } from "@/components/ui/select";

function ApplicationStatusCard({ application, userName, onReapply }) {
    const status = application.status;
    const config = {
        pending: {
            icon: Clock,
            color: "text-warning bg-warning/15",
            label: "Under Review",
            title: "Your seller application is pending",
            description:
                "Our team is reviewing your store details. Once approved, your account will automatically upgrade to Seller.",
        },
        approved: {
            icon: CheckCircle2,
            color: "text-success bg-success/15",
            label: "Approved",
            title: `Welcome aboard, ${userName || "Creator"}!`,
            description:
                "Your seller application has been approved. Head over to your Seller Dashboard to start publishing digital products.",
        },
        rejected: {
            icon: XCircle,
            color: "text-destructive bg-destructive/10",
            label: "Rejected",
            title: "Application was not approved",
            description:
                `Rejection reason : ${application.rejectionReason}` ||
                "Your application did not meet our current creator guidelines.",
        },
    }[status];

    const Icon = config.icon;

    return (
        <div className="mx-auto max-w-2xl rounded-2xl border bg-card p-8 md:p-10">
            <div className={`inline-flex size-14 items-center justify-center rounded-2xl ${config.color}`}>
                <Icon className="size-7" />
            </div>

            <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                Status: {config.label}
            </p>
            <h2 className="mt-2 font-heading text-2xl font-semibold md:text-3xl">
                {config.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {config.description}
            </p>

            <dl className="mt-6 grid gap-4 rounded-xl border bg-muted/40 p-5 text-sm sm:grid-cols-2">
                <div>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        Store Name
                    </dt>
                    <dd className="mt-1 font-medium">{application.storeName}</dd>
                </div>
                <div>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        Primary Category
                    </dt>
                    <dd className="mt-1 font-medium">{application.primaryCategoryName || application.primaryCategory}</dd>
                </div>
                <div>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                        Submitted
                    </dt>
                    <dd className="mt-1 font-medium">
                        {formatDate(application.submittedAt)}
                    </dd>
                </div>
                {application.portfolioUrl && (
                    <div>
                        <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                            Portfolio
                        </dt>
                        <dd className="mt-1 truncate font-medium">
                            <a
                                href={application.portfolioUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline underline-offset-4"
                            >
                                {application.portfolioUrl}
                            </a>
                        </dd>
                    </div>
                )}
            </dl>

            <div className="mt-7 flex flex-wrap gap-3">
                {status === "approved" && (
                    <Link href="/dashboard/seller" className={buttonVariants({ size: "lg" })}>
                        Open Seller Dashboard
                    </Link>
                )}
                <Link
                    href="/explore"
                    className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                    Explore Products
                </Link>

                {status === "rejected" && (
                    <Button size="lg" onClick={onReapply}>
                        Reapply
                    </Button>
                )}
            </div>
        </div>
    );
}

function BecomeSellerInner() {
    const [reapplying, setReapplying] = useState(false);
    const { user, refetch } = useAuth();
    const [categories, setCategories] = useState([]);
    const [application, setApplication] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [form, setForm] = useState({
        storeName: "",
        storeDescription: "",
        primaryCategory: "",
        portfolioUrl: "",
        phone: "",
        agreeToTerms: false,
    });
    const [errors, setErrors] = useState({});

    const userId = user?.id;
    useEffect(() => {
        if (!userId) return;
        let ignore = false;

        Promise.all([apiFetch("/categories"), authFetch("/seller-applications/me")])
            .then(([catRes, appRes]) => {
                if (ignore) return;
                setCategories(catRes.categories || []);
                setApplication(appRes.application || null);
            })
            .catch((error) => {
                if (!ignore) toast.error(error.message || "Could not load application details.");
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });
        return () => {
            ignore = true;
        };
    }, [userId]);

    const refreshedRef = useRef(false);
    useEffect(() => {
        if (refreshedRef.current) return;
        if (application?.status === "approved" && user && user.role !== ROLES.SELLER) {
            refreshedRef.current = true;
            refetch();
        }
    }, [application?.status, user, refetch]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setSubmitting(true);
        try {
            const payload = {
                storeName: form.storeName.trim(),
                storeDescription: form.storeDescription.trim(),
                primaryCategory: form.primaryCategory,
                phone: form.phone.trim(),
                agreeToTerms: form.agreeToTerms,
            };
            if (form.portfolioUrl.trim()) {
                payload.portfolioUrl = form.portfolioUrl.trim();
            }

            const data = await authFetch("/seller-applications", {
                method: "POST",
                body: payload,
            });
            setApplication(data.application);
            setReapplying(false);
            toast.success("Seller application submitted! We will review it shortly.");
        } catch (error) {
            if (error.details?.errors) {
                setErrors(error.details.errors);
            }
            toast.error(error.message || "Could not submit application.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <Loader />;
    }

    if (user?.role === ROLES.SELLER) {
        return (
            <div className="mx-auto max-w-2xl rounded-2xl border bg-card p-8 text-center md:p-10">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-success/15 text-success">
                    <Store className="size-7" />
                </div>
                <h2 className="mt-5 font-heading text-2xl font-semibold">
                    You’re already a Seller!
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    Manage your digital products, track sales, and review earnings from your dashboard.
                </p>
                <div className="mt-6">
                    <Link href="/dashboard/seller" className={buttonVariants({ size: "lg" })}>
                        Go to Seller Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    if (user?.role === ROLES.ADMIN) {
        return (
            <div className="mx-auto max-w-2xl rounded-2xl border bg-card p-8 text-center md:p-10">
                <h2 className="font-heading text-2xl font-semibold">
                    Admin Account
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    Review incoming creator applications from the Admin Dashboard.
                </p>
                <div className="mt-6">
                    <Link href="/dashboard/admin/sellers" className={buttonVariants({ size: "lg" })}>
                        Manage Seller Applications
                    </Link>
                </div>
            </div>
        );
    }

    if (application && !reapplying) {
        return (
            <ApplicationStatusCard
                application={application}
                userName={user?.name?.split(" ")[0]}
                onReapply={() => {
                    setForm((f) => ({
                        ...f,
                        storeName: application.storeName || "",
                        primaryCategory: application.primaryCategory || "",
                        portfolioUrl: application.portfolioUrl || "",
                        phone: application.phone || "",
                    }));
                    setReapplying(true);
                }}
            />
        );
    }

    return (
        <div className="mx-auto max-w-2xl rounded-2xl border bg-card p-6 md:p-8">
            <div className="flex items-center gap-3 border-b border-dashed pb-5">
                <div className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary-ink">
                    <Store className="size-6" />
                </div>
                <div>
                    <h2 className="font-heading text-xl font-semibold">
                        Creator Application
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Keep 90% of every verified sale. Platform fee is just 10%.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div>
                    <Label htmlFor="storeName">Store Name</Label>
                    <Input
                        id="storeName"
                        value={form.storeName}
                        onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                        placeholder="e.g. Studio Northstar"
                        className="mt-1.5"
                        required
                    />
                    {errors.storeName && (
                        <p className="mt-1 text-xs text-destructive">{errors.storeName}</p>
                    )}
                </div>

                <div>
                    <Label htmlFor="primaryCategory">Primary Category</Label>
                    <Select
                        id="primaryCategory"
                        value={form.primaryCategory}
                        onChange={(e) =>
                            setForm({ ...form, primaryCategory: e.target.value })
                        }
                        required
                        className="mt-1.5 h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
                    >
                        <option value="">Select a category...</option>
                        {categories.map((cat) => (
                            <option key={cat.slug} value={cat.slug}>
                                {cat.name}
                            </option>
                        ))}
                    </Select>
                    {errors.primaryCategory && (
                        <p className="mt-1 text-xs text-destructive">
                            {errors.primaryCategory}
                        </p>
                    )}
                </div>

                <div>
                    <Label htmlFor="storeDescription">
                        Store Description ({form.storeDescription.trim().length}/500)
                    </Label>
                    <textarea
                        id="storeDescription"
                        rows={4}
                        value={form.storeDescription}
                        onChange={(e) =>
                            setForm({ ...form, storeDescription: e.target.value })
                        }
                        placeholder="Tell us about the digital products you create (minimum 30 characters)..."
                        className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
                        required
                        minLength={30}
                        maxLength={500}
                    />
                    {errors.storeDescription && (
                        <p className="mt-1 text-xs text-destructive">
                            {errors.storeDescription}
                        </p>
                    )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <Label htmlFor="phone">Contact Phone</Label>
                        <Input
                            id="phone"
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            placeholder="+880 1XXX XXXXXX"
                            className="mt-1.5"
                            required
                        />
                        {errors.phone && (
                            <p className="mt-1 text-xs text-destructive">{errors.phone}</p>
                        )}
                    </div>

                    <div>
                        <Label htmlFor="portfolioUrl">Portfolio URL (optional)</Label>
                        <Input
                            id="portfolioUrl"
                            type="url"
                            value={form.portfolioUrl}
                            onChange={(e) =>
                                setForm({ ...form, portfolioUrl: e.target.value })
                            }
                            placeholder="https://dribbble.com/you"
                            className="mt-1.5"
                        />
                        {errors.portfolioUrl && (
                            <p className="mt-1 text-xs text-destructive">
                                {errors.portfolioUrl}
                            </p>
                        )}
                    </div>
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-xl border bg-muted/40 p-4 text-sm">
                    <input
                        type="checkbox"
                        checked={form.agreeToTerms}
                        onChange={(e) =>
                            setForm({ ...form, agreeToTerms: e.target.checked })
                        }
                        className="mt-0.5 size-4 accent-primary"
                        required
                    />
                    <span>
                        I confirm that all digital products I submit are my original work or properly licensed, and I agree to PixelMart’s{" "}
                        <Link href="/terms" className="underline underline-offset-4" target="_blank">
                            Terms & Conditions
                        </Link>
                        .
                    </span>
                </label>
                {errors.agreeToTerms && (
                    <p className="text-xs text-destructive">{errors.agreeToTerms}</p>
                )}

                <Button type="submit" size="lg" className="h-12 w-full" disabled={submitting}>
                    {submitting && <Loader2 className="size-4 animate-spin" />}
                    Submit Seller Application
                </Button>
            </form>
        </div>
    );
}

export default function BecomeSellerPage() {
    return (
        <AuthGuard>
            <section className="py-12 md:py-16">
                <Container>
                    <div className="mx-auto max-w-2xl text-center">
                        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                            Sell on PixelMart
                        </p>
                        <h1 className="mt-2 heading-section">
                            Turn your digital craft into recurring income
                        </h1>
                        <p className="mt-3 text-sm text-muted-foreground">
                            Apply once, get verified by our admin team, and publish UI kits, templates, code, and graphics to buyers worldwide.
                        </p>
                    </div>

                    <div className="mt-10">
                        <BecomeSellerInner />
                    </div>
                </Container>
            </section>
        </AuthGuard>
    );
}
