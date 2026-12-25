"use client";

import Loader from "@/components/common/Loader";
import { useCallback, useState } from "react";
import { CheckCircle2, ExternalLink, Store, XCircle } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import Modal from "@/components/dashboard/Modal";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { useAsyncData } from "@/hooks/useAsyncData";
import { authFetch } from "@/lib/authFetch";
import { formatDate } from "@/lib/format";
import { Select } from "@/components/ui/select";
import { useConfirm } from "@/hooks/useConfirm";

export default function AdminSellerApplicationsPage() {
    const { confirm, confirmDialog } = useConfirm();
    const [statusFilter, setStatusFilter] = useState("pending");

    const [rejecting, setRejecting] = useState(null);
    const [reason, setReason] = useState("");
    const [busyId, setBusyId] = useState(null);

    const requestApps = useCallback((page = 1) => {
        const qs = new URLSearchParams({ page: String(page), limit: "12" });
        if (statusFilter) qs.set("status", statusFilter);
        return authFetch(`/admin/seller-applications?${qs.toString()}`);
    }, [statusFilter]);

    const { data, loading, reload: loadApps } = useAsyncData(requestApps, {
        onError: (err) => toast.error(err.message || "Could not load applications."),
    });
    const applications = data?.applications || [];
    const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0, limit: 12 };

    const handleApprove = async (app) => {
        const ok = await confirm({
            title: "Approve application?",
            message: `Approve "${app.storeName}"? The applicant's account will be upgraded to Seller immediately.`,
            confirmLabel: "Approve & Upgrade",
        });

        if (!ok) return;
        setBusyId(app.id);

        try {
            await authFetch(`/admin/seller-applications/${app.id}/approve`, {
                method: "PATCH",
            });
            toast.success(`${app.storeName} approved! User upgraded to Seller.`);
            await loadApps(pagination.page);

        } catch (err) {
            toast.error(err.message || "Could not approve application.");

        } finally {
            setBusyId(null);
        }
    };

    const handleReject = async (e) => {
        e.preventDefault();
        if (!rejecting) return;
        setBusyId(rejecting.id);
        try {
            await authFetch(`/admin/seller-applications/${rejecting.id}/reject`, {
                method: "PATCH",
                body: { reason: reason.trim() },
            });
            toast.success("Application rejected.");
            setRejecting(null);
            setReason("");
            await loadApps(pagination.page);
        } catch (err) {
            toast.error(err.message || "Could not reject application.");
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div className="space-y-5">
            {confirmDialog}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="font-heading text-xl font-semibold">
                        Seller Applications
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Approving an application automatically upgrades the Buyer account to Seller.
                    </p>
                </div>

                <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
                >
                    <option value="">All statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                </Select>
            </div>

            {loading ? (
                <Loader />
            ) : applications.length === 0 ? (
                <EmptyState
                    icon={Store}
                    title="No applications here"
                    description="New creator applications will appear here for review."
                />
            ) : (
                <>
                    <div className="grid gap-4 lg:grid-cols-2">
                        {applications.map((app) => (
                            <article key={app.id} className="rounded-2xl border bg-card p-6">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-secondary">
                                            {app.primaryCategoryName || app.primaryCategory}
                                        </p>
                                        <h3 className="mt-1 font-heading text-xl font-semibold">
                                            {app.storeName}
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            {app.applicant?.name} • {app.applicant?.email}
                                        </p>
                                    </div>
                                    <StatusBadge status={app.status} />
                                </div>

                                <p className="mt-3 text-sm leading-relaxed text-foreground/85">
                                    {app.storeDescription}
                                </p>

                                <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-dashed pt-4 text-xs text-muted-foreground">
                                    <div>
                                        <dt className="inline font-medium text-foreground">Phone: </dt>
                                        <dd className="inline">{app.phone}</dd>
                                    </div>
                                    <div>
                                        <dt className="inline font-medium text-foreground">Submitted: </dt>
                                        <dd className="inline">{formatDate(app.submittedAt)}</dd>
                                    </div>
                                    {app.portfolioUrl && (
                                        <a
                                            href={app.portfolioUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 font-medium text-primary-ink hover:underline"
                                        >
                                            Portfolio <ExternalLink className="size-3" />
                                        </a>
                                    )}
                                </dl>

                                {app.rejectionReason && (
                                    <p className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
                                        Rejection reason: {app.rejectionReason}
                                    </p>
                                )}

                                {app.status === "pending" && (
                                    <div className="mt-5 flex gap-2">
                                        <Button
                                            size="sm"
                                            disabled={busyId === app.id}
                                            onClick={() => handleApprove(app)}
                                        >
                                            <CheckCircle2 className="size-4" />
                                            Approve & Upgrade
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="text-destructive"
                                            disabled={busyId === app.id}
                                            onClick={() => {
                                                setRejecting(app);
                                                setReason("");
                                            }}
                                        >
                                            <XCircle className="size-4" />
                                            Reject
                                        </Button>
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>

                    <Pagination
                        page={pagination.page}
                        totalPages={pagination.totalPages}
                        total={pagination.total}
                        limit={pagination.limit}
                        onPageChange={loadApps}
                    />
                </>
            )}

            <Modal
                open={Boolean(rejecting)}
                onClose={() => setRejecting(null)}
                title={`Reject ${rejecting?.storeName || "Application"}`}
            >
                <form onSubmit={handleReject} className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                        Provide a brief reason so the applicant knows what to improve.
                    </p>
                    <textarea
                        rows={4}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="e.g. Portfolio link is inaccessible or store description lacks detail."
                        className="w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                        required
                        minLength={5}
                    />
                    <div className="flex justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setRejecting(null)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" variant="destructive" disabled={Boolean(busyId)}>
                            Confirm Reject
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
