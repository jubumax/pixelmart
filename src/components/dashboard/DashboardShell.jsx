"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    ExternalLink,
    LogOut,
    Menu,
    X,
} from "lucide-react";
import Logo from "@/components/common/Logo";
import UserAvatar from "@/components/common/UserAvatar";
import { useAuth } from "@/hooks/useAuth";
import { clearAuthTokenCache } from "@/lib/authFetch";
import { cn } from "@/lib/utils";

export default function DashboardShell({ roleLabel, navItems, children }) {
    const pathname = usePathname();
    const router = useRouter();
    const { user, logout } = useAuth();
    const [open, setOpen] = useState(false);

    const activeItem =
        navItems.find((item) => item.href === pathname) ||
        navItems.find(
            (item) =>
                item.href !== navItems[0]?.href && pathname.startsWith(item.href)
        ) ||
        navItems[0];

    const handleLogout = async () => {
        clearAuthTokenCache();
        await logout();
        router.push("/");
        router.refresh();
    };

    const SidebarContent = () => (
        <div className="flex h-full flex-col">
            <div className="flex h-[72px] items-center justify-between border-b px-5">
                <Logo />
                <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close sidebar"
                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent lg:hidden"
                >
                    <X className="size-5" />
                </button>
            </div>

            <div className="px-5 pt-5">
                <span className="inline-flex rounded-full bg-secondary/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-secondary">
                    {roleLabel}
                </span>
            </div>

            <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Dashboard">
                {navItems.map(({ label, href, icon: Icon, exact }) => {
                    const active = exact
                        ? pathname === href
                        : pathname === href || pathname.startsWith(`${href}/`);
                    return (
                        <Link
                            key={href}
                            href={href}
                            onClick={() => setOpen(false)}
                            className={cn(
                                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                                active
                                    ? "bg-foreground text-background"
                                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                            )}
                        >
                            <Icon className="size-4 shrink-0" />
                            <span>{label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="border-t p-3">
                <div className="mb-2 flex items-center gap-3 rounded-xl bg-muted/60 p-3">
                    <UserAvatar user={user} size="sm" />
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                            {user?.name || "Account"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                            {user?.email}
                        </p>
                    </div>
                </div>

                <Link
                    href="/"
                    className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                    <ExternalLink className="size-4" />
                    Back to Marketplace
                </Link>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-0.5 flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10"
                >
                    <LogOut className="size-4" />
                    Log out
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex min-h-screen w-full bg-background">
            {/* Desktop sidebar */}
            <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r bg-card lg:block">
                <SidebarContent />
            </aside>

            {/* Mobile sidebar overlay */}
            {open && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-foreground/40 backdrop-blur-xs"
                        onClick={() => setOpen(false)}
                    />
                    <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r bg-card shadow-xl">
                        <SidebarContent />
                    </aside>
                </div>
            )}

            {/* Main area */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-4 border-b bg-background/85 px-4 backdrop-blur-md md:px-8">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            aria-label="Open menu"
                            className="flex size-10 shrink-0 items-center justify-center rounded-lg border bg-card lg:hidden"
                        >
                            <Menu className="size-5" />
                        </button>
                        <div className="min-w-0">
                            <h1 className="truncate font-heading text-lg font-semibold md:text-xl">
                                {activeItem?.label || roleLabel}
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <UserAvatar user={user} size="sm" />
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-medium leading-none">{user?.name}</p>
                            <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                {user?.role}
                            </p>
                        </div>
                    </div>
                </header>

                <main className="w-full flex-1 px-4 py-6 md:px-8 md:py-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
