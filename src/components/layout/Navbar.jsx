"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    AnimatePresence,
    motion,
    useMotionValueEvent,
    useScroll,
} from "motion/react";
import { Menu, ShoppingCart, X } from "lucide-react";
import Container from "@/components/common/Container";
import Logo from "@/components/common/Logo";
import MobileMenu from "@/components/layout/MobileMenu";
import UserMenu from "@/components/layout/UserMenu";
import { useCart } from "@/components/providers/CartProvider";
import { buttonVariants } from "@/components/ui/button";
import { navLinks } from "@/constants/navLinks";
import { dashboardPath } from "@/constants/roles";
import { EASE } from "@/constants/motion";
import { useAuth } from "@/hooks/useAuth";
import { clearAuthTokenCache } from "@/lib/authFetch";
import { cn } from "@/lib/utils";

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, isPending, logout } = useAuth();
    const { count: cartCount } = useCart();

    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const { scrollY } = useScroll();
    useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8));

    const isActive = (href) =>
        href === "/" ? pathname === "/" : pathname.startsWith(href);

    const handleLogout = async () => {
        setMobileOpen(false);
        clearAuthTokenCache();
        await logout();
        router.push("/");
        router.refresh();
    };

    return (
        <header
            className={cn(
                "sticky top-0 z-50 w-full border-b transition-[background-color,border-color,box-shadow] duration-200",
                scrolled
                    ? "border-border bg-background/85 shadow-soft backdrop-blur-md"
                    : "border-transparent bg-background"
            )}
        >
            <Container className="flex h-[72px] items-center justify-between gap-6">
                <Logo />

                <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
                    {navLinks.map((link) => {
                        const active = isActive(link.href);
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={cn(
                                    "relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                                    active
                                        ? "text-foreground"
                                        : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                {link.label}
                                {active && (
                                    <motion.span
                                        layoutId="nav-underline"
                                        transition={{ duration: 0.25, ease: EASE }}
                                        className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-primary"
                                    />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="hidden items-center gap-2 md:flex">
                    <Link
                        href="/cart"
                        aria-label={`Shopping cart (${cartCount} items)`}
                        className="group relative flex size-10 items-center justify-center rounded-lg border bg-card transition-all duration-300 ease-soft hover:-translate-y-0.5 hover:border-primary hover:shadow-soft"
                    >
                        {/* colour fill that wipes up from the bottom on hover */}
                        <span
                            aria-hidden="true"
                            className="absolute inset-0 overflow-hidden rounded-[7px]"
                        >
                            <span className="block size-full translate-y-full bg-primary transition-transform duration-300 ease-soft group-hover:translate-y-0" />
                        </span>
                        <ShoppingCart className="relative size-4 transition-transform duration-300 ease-soft group-hover:-rotate-12 group-hover:scale-110" />
                        {cartCount > 0 && (
                            <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground tabular-nums transition-all duration-300 group-hover:scale-110 group-hover:bg-foreground group-hover:text-background">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    {isPending ? (
                        <div className="h-9 w-40 animate-pulse rounded-lg bg-muted" />
                    ) : user ? (
                        <>
                            <UserMenu user={user} onLogout={handleLogout} />
                        </>
                    ) : (
                        <>
                            <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
                                Login
                            </Link>
                            <Link href="/register" className={buttonVariants()}>
                                Register
                            </Link>
                        </>
                    )}
                </div>

                <div className="flex items-center gap-2 md:hidden">
                    <Link
                        href="/cart"
                        aria-label={`Shopping cart (${cartCount} items)`}
                        className="group relative flex size-10 items-center justify-center rounded-lg border bg-card transition-all duration-300 ease-soft hover:-translate-y-0.5 hover:border-primary hover:shadow-soft"
                    >
                        {/* colour fill that wipes up from the bottom on hover */}
                        <span
                            aria-hidden="true"
                            className="absolute inset-0 overflow-hidden rounded-[7px]"
                        >
                            <span className="block size-full translate-y-full bg-primary transition-transform duration-300 ease-soft group-hover:translate-y-0" />
                        </span>
                        <ShoppingCart className="relative size-4 transition-transform duration-300 ease-soft group-hover:-rotate-12 group-hover:scale-110" />
                        {cartCount > 0 && (
                            <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground tabular-nums transition-all duration-300 group-hover:scale-110 group-hover:bg-foreground group-hover:text-background">
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileOpen((v) => !v)}
                        aria-label={mobileOpen ? "Close menu" : "Open menu"}
                        aria-expanded={mobileOpen}
                        aria-controls="mobile-menu"
                        className="flex size-10 items-center justify-center rounded-lg border bg-card"
                    >
                        {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                    </button>
                </div>
            </Container>

            <AnimatePresence>
                {mobileOpen && (
                    <MobileMenu
                        links={navLinks}
                        isActive={isActive}
                        user={user}
                        onNavigate={() => setMobileOpen(false)}
                        onLogout={handleLogout}
                    />
                )}
            </AnimatePresence>
        </header>
    );
}
