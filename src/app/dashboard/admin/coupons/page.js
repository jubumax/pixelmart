"use client";

import Loader from "@/components/common/Loader";
import { useCallback, useState } from "react";
import { Loader2, PlusCircle, Tag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useConfirm } from "@/hooks/useConfirm";
import { useAsyncData } from "@/hooks/useAsyncData";
import { authFetch } from "@/lib/authFetch";
import { formatDate, formatPrice } from "@/lib/format";
import { Select } from "@/components/ui/select";
import { Tip } from "@/components/ui/tooltip";

export default function AdminCouponsPage() {
    const { confirm, confirmDialog } = useConfirm();
    const [creating, setCreating] = useState(false);

    const [form, setForm] = useState({
        code: "",
        discountType: "percent",
        discountValue: "15",
        minAmount: "",
        maxDiscount: "",
        usageLimit: "",
        expiresAt: "",
    });

    const requestCoupons = useCallback(() => {
        return authFetch("/admin/coupons");
    }, []);

    const { data, loading, reload: loadCoupons } = useAsyncData(requestCoupons, {
        onError: (err) => toast.error(err.message || "Could not load coupons."),
    });
    const coupons = data?.coupons || [];

    const handleCreate = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            await authFetch("/admin/coupons", {
                method: "POST",
                body: {
                    code: form.code.trim().toUpperCase(),
                    discountType: form.discountType,
                    discountValue: Number(form.discountValue),
                    minAmount: form.minAmount ? Number(form.minAmount) : 0,
                    maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
                    usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
                    expiresAt: form.expiresAt || null,
                },
            });
            toast.success("Coupon created.");
            setForm({
                code: "",
                discountType: "percent",
                discountValue: "15",
                minAmount: "",
                maxDiscount: "",
                usageLimit: "",
                expiresAt: "",
            });
            await loadCoupons();
        } catch (err) {
            toast.error(err.message || "Could not create coupon.");
        } finally {
            setCreating(false);
        }
    };

    const handleToggle = async (coupon) => {
        try {
            await authFetch(`/admin/coupons/${coupon.code}`, {
                method: "PATCH",
                body: { active: !coupon.active },
            });
            toast.success(`Coupon ${coupon.code} ${coupon.active ? "paused" : "activated"}.`);
            await loadCoupons();
        } catch (err) {
            toast.error(err.message || "Could not update coupon.");
        }
    };

    const handleDelete = async (code) => {
        if (
            !(await confirm({
                title: "Delete coupon?",
                message: `Delete coupon ${code}? This can't be undone.`,
                confirmLabel: "Delete",
                destructive: true,
            }))
        ) {
            return;
        }

        try {
            await authFetch(`/admin/coupons/${code}`, { method: "DELETE" });
            toast.success("Coupon deleted.");
            await loadCoupons();
        } catch (err) {
            toast.error(err.message || "Could not delete coupon.");
        }
    };

    return (
        <div className="space-y-6">
            {confirmDialog}
            <div>
                <h2 className="font-heading text-xl font-semibold">
                    Coupons & Discounts
                </h2>
                <p className="text-sm text-muted-foreground">
                    Create server-validated promo codes embedded inside the existing database schema.
                </p>
            </div>

            <form
                onSubmit={handleCreate}
                className="grid gap-4 rounded-2xl border bg-card p-6 sm:grid-cols-2 lg:grid-cols-4"
            >
                <div>
                    <Label htmlFor="c-code">Code</Label>
                    <Input
                        id="c-code"
                        value={form.code}
                        onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                        placeholder="WELCOME15"
                        className="mt-1.5 uppercase"
                        required
                    />
                </div>
                <div>
                    <Label htmlFor="c-type">Type</Label>
                    <Select
                        id="c-type"
                        value={form.discountType}
                        onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                        className="mt-1.5 h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    >
                        <option value="percent">Percentage (%)</option>
                        <option value="fixed">Fixed ($)</option>
                    </Select>
                </div>
                <div>
                    <Label htmlFor="c-val">Value</Label>
                    <Input
                        id="c-val"
                        type="number"
                        step="0.01"
                        min="1"
                        value={form.discountValue}
                        onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                        className="mt-1.5"
                        required
                    />
                </div>
                <div>
                    <Label htmlFor="c-min">Min Order ($)</Label>
                    <Input
                        id="c-min"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.minAmount}
                        onChange={(e) => setForm({ ...form, minAmount: e.target.value })}
                        placeholder="0"
                        className="mt-1.5"
                    />
                </div>
                <div>
                    <Label htmlFor="c-limit">Usage Limit</Label>
                    <Input
                        id="c-limit"
                        type="number"
                        min="1"
                        value={form.usageLimit}
                        onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                        placeholder="Unlimited"
                        className="mt-1.5"
                    />
                </div>
                <div>
                    <Label htmlFor="c-exp">Expiry Date</Label>
                    <Input
                        id="c-exp"
                        type="date"
                        value={form.expiresAt}
                        onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                        className="mt-1.5"
                    />
                </div>
                <div>
                    <Label htmlFor="c-max">Max Discount ($)</Label>
                    <Input
                        id="c-max"
                        type="number"
                        step="0.01"
                        min="1"
                        value={form.maxDiscount}
                        onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
                        placeholder="Optional cap"
                        className="mt-1.5"
                    />
                </div>
                <div className="flex items-end">
                    <Button type="submit" className="w-full" disabled={creating}>
                        {creating ? (
                            <Loader2 className="size-4 animate-spin" />
                        ) : (
                            <PlusCircle className="size-4" />
                        )}
                        Create Coupon
                    </Button>
                </div>
            </form>

            {loading ? (
                <Loader />
            ) : coupons.length === 0 ? (
                <EmptyState
                    icon={Tag}
                    title="No coupons created yet"
                    description="Create a promotional code above to offer discounts at checkout."
                />
            ) : (
                <div className="overflow-x-auto rounded-2xl border bg-card">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead className="border-b bg-muted/40 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                            <tr>
                                <th className="px-5 py-3.5">Code</th>
                                <th className="px-5 py-3.5">Discount</th>
                                <th className="px-5 py-3.5">Min Order</th>
                                <th className="px-5 py-3.5">Usage</th>
                                <th className="px-5 py-3.5">Expires</th>
                                <th className="px-5 py-3.5">Status</th>
                                <th className="px-5 py-3.5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-dashed">
                            {coupons.map((c) => (
                                <tr key={c.code}>
                                    <td className="px-5 py-4 font-mono font-semibold">{c.code}</td>
                                    <td className="px-5 py-4">
                                        {c.discountType === "percent"
                                            ? `${c.discountValue}%`
                                            : formatPrice(c.discountValue)}
                                    </td>
                                    <td className="px-5 py-4 text-muted-foreground tabular-nums">
                                        {formatPrice(c.minAmount)}
                                    </td>
                                    <td className="px-5 py-4 tabular-nums">
                                        {c.usedCount} / {c.usageLimit ?? "∞"}
                                    </td>
                                    <td className="px-5 py-4 text-muted-foreground">
                                        {c.expiresAt ? formatDate(c.expiresAt) : "Never"}
                                    </td>
                                    <td className="px-5 py-4">
                                        <StatusBadge status={c.active ? "active" : "archived"} />
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className={
                                                    c.active
                                                        ? "border-destructive/30 text-destructive hover:bg-destructive/20 hover:text-destructive"
                                                        : "border-success/30 text-success hover:bg-success/20 hover:text-success"
                                                }
                                                onClick={() => handleToggle(c)}
                                            >
                                                {c.active ? "Pause" : "Activate"}
                                            </Button>

                                            <Tip label="Delete">
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-destructive"
                                                    onClick={() => handleDelete(c.code)}
                                                >
                                                    <Trash2 className="size-3.5" />
                                                </Button>
                                            </Tip>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
