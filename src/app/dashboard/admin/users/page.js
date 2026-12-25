"use client";

import { useCallback, useState } from "react";
import { Ban, CheckCircle2, Eye, Search, Users } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import UserAvatar from "@/components/common/UserAvatar";
import Modal from "@/components/dashboard/Modal";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useConfirm } from "@/hooks/useConfirm";
import { useAsyncData } from "@/hooks/useAsyncData";
import { authFetch } from "@/lib/authFetch";
import { formatDate } from "@/lib/format";
import { Select } from "@/components/ui/select";
import { Tip } from "@/components/ui/tooltip";
import Loader from "@/components/common/Loader";

export default function AdminUsersPage() {
    const { confirm, confirmDialog } = useConfirm();
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [selected, setSelected] = useState(null);

    const requestUsers = useCallback((page = 1) => {
        const qs = new URLSearchParams({ page: String(page), limit: "12" });
        if (search.trim()) qs.set("search", search.trim());
        if (roleFilter) qs.set("role", roleFilter);
        if (statusFilter) qs.set("status", statusFilter);
        return authFetch(`/admin/users?${qs.toString()}`);
    }, [search, roleFilter, statusFilter]);

    const { data, loading, reload: loadUsers, setData } = useAsyncData(requestUsers, {
        onError: (err) => toast.error(err.message || "Could not load users."),
    });
    const users = data?.users || [];
    const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0, limit: 12 };

    const patchUser = (userId, changes) => {
        if (!data) return;
        setData({
            ...data,
            users: users.map((u) => (u.id === userId ? { ...u, ...changes } : u)),
        });
    };

    const handleRoleChange = async (userId, nextRole) => {
        try {
            const res = await authFetch(`/admin/users/${userId}/role`, {
                method: "PATCH",
                body: { role: nextRole },
            });
            patchUser(userId, { role: nextRole });
            toast.success(res.message || "Role updated.");
        } catch (err) {
            toast.error(err.message || "Could not change role.");
        }
    };

    const handleToggleBlock = async (user) => {
        const isBlocked = user.status === "blocked";

        if (
            !isBlocked &&
            !(await confirm({
                title: "Block user?",
                message: `Block ${user.email}? They will lose access immediately.`,
                confirmLabel: "Block user",
                destructive: true,
            }))
        ) {
            return;
        }

        try {
            const res = await authFetch(
                `/admin/users/${user.id}/${isBlocked ? "unblock" : "block"}`,
                { method: "PATCH", body: isBlocked ? {} : { reason: "Blocked by admin" } }
            );
            patchUser(user.id, { status: isBlocked ? "active" : "blocked" });
            toast.success(res.message || "User status updated.");
        } catch (err) {
            toast.error(err.message || "Could not update user status.");
        }
    };

    return (
        <div className="space-y-5">
            {confirmDialog}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="font-heading text-xl font-semibold">User Management</h2>
                    <p className="text-sm text-muted-foreground">
                        Manage platform roles and account access. The last active admin cannot be demoted or blocked.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search name or email..."
                            className="h-9 w-56 pl-9"
                        />
                    </div>
                    <Select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
                    >
                        <option value="">All roles</option>
                        <option value="buyer">Buyer</option>
                        <option value="seller">Seller</option>
                        <option value="admin">Admin</option>
                    </Select>
                    <Select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="h-9 rounded-lg border border-input bg-card px-3 text-sm"
                    >
                        <option value="">All statuses</option>
                        <option value="active">Active</option>
                        <option value="blocked">Blocked</option>
                    </Select>
                </div>
            </div>

            {loading ? (
                <Loader />
            ) : users.length === 0 ? (
                <EmptyState
                    icon={Users}
                    title="No users found"
                    description="Try clearing your search or filters."
                />
            ) : (
                <>
                    <div className="overflow-x-auto rounded-2xl border bg-card">
                        <table className="w-full min-w-[820px] text-left text-sm">
                            <thead className="border-b bg-muted/40 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                <tr>
                                    <th className="px-5 py-3.5">User</th>
                                    <th className="px-5 py-3.5">Email</th>
                                    <th className="px-5 py-3.5">Role</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    <th className="px-5 py-3.5">Registered</th>
                                    <th className="px-5 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dashed">
                                {users.map((u) => (
                                    <tr key={u.id} className="hover:bg-muted/20">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <UserAvatar user={u} size="sm" />
                                                <span className="font-medium">{u.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">{u.email}</td>
                                        <td className="px-5 py-4">
                                            <Select
                                                value={u.role}
                                                onChange={(e) => handleRoleChange(u.id, e.target.value)}
                                                className="h-8 rounded-lg border border-input bg-background px-2 text-xs font-medium capitalize"
                                            >
                                                <option value="buyer">Buyer</option>
                                                <option value="seller">Seller</option>
                                                <option value="admin">Admin</option>
                                            </Select>
                                        </td>
                                        <td className="px-5 py-4">
                                            <StatusBadge status={u.status} />
                                        </td>
                                        <td className="px-5 py-4 text-muted-foreground">
                                            {formatDate(u.createdAt)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-1.5">
                                                <Tip label="View details">
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => setSelected(u)}
                                                    >
                                                        <Eye className="size-3.5" />
                                                    </Button>
                                                </Tip>
                                                <Button
                                                    size="sm"
                                                    variant={u.status === "blocked" ? "outline" : "ghost"}
                                                    className={
                                                        u.status === "blocked"
                                                            ? "text-success"
                                                            : "text-destructive hover:text-destructive"
                                                    }
                                                    onClick={() => handleToggleBlock(u)}
                                                >
                                                    {u.status === "blocked" ? (
                                                        <>
                                                            <CheckCircle2 className="size-3.5" />
                                                            Unblock
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Ban className="size-3.5" />
                                                            Block
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <Pagination
                        page={pagination.page}
                        totalPages={pagination.totalPages}
                        total={pagination.total}
                        limit={pagination.limit}
                        onPageChange={loadUsers}
                    />
                </>
            )}

            <Modal
                open={Boolean(selected)}
                onClose={() => setSelected(null)}
                title="User Details"
            >
                {selected && (
                    <div className="space-y-4 text-sm">
                        <div className="flex items-center gap-4">
                            <UserAvatar user={selected} size="lg" />
                            <div>
                                <p className="font-heading text-lg font-semibold">{selected.name}</p>
                                <p className="text-muted-foreground">{selected.email}</p>
                                <div className="mt-2 flex gap-2">
                                    <StatusBadge status={selected.role} />
                                    <StatusBadge status={selected.status} />
                                </div>
                            </div>
                        </div>

                        <dl className="grid grid-cols-2 gap-3 rounded-xl bg-muted/40 p-4">
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Phone
                                </dt>
                                <dd className="mt-1">{selected.phone || "—"}</dd>
                            </div>
                            <div>
                                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                    Joined
                                </dt>
                                <dd className="mt-1">{formatDate(selected.createdAt)}</dd>
                            </div>
                            {selected.bio && (
                                <div className="col-span-2">
                                    <dt className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                        Bio
                                    </dt>
                                    <dd className="mt-1 text-foreground/85">{selected.bio}</dd>
                                </div>
                            )}
                        </dl>
                    </div>
                )}
            </Modal>
        </div>
    );
}
