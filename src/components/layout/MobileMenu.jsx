"use client";

import Link from "next/link";
import { motion } from "motion/react";
import Container from "@/components/common/Container";
import UserAvatar from "@/components/common/UserAvatar";
import { buttonVariants } from "@/components/ui/button";
import { dashboardPath } from "@/constants/roles";
import { DURATION, EASE } from "@/constants/motion";
import { cn } from "@/lib/utils";

export default function MobileMenu({
  links,
  isActive,
  user,
  onNavigate,
  onLogout,
}) {
  return (
    <motion.div
      id="mobile-menu"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: DURATION.hover, ease: EASE }}
      className="absolute inset-x-0 top-full border-b bg-background shadow-soft md:hidden"
    >
      <Container className="flex flex-col gap-1 py-4">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={cn(
              "rounded-lg px-3 py-2.5 text-base font-medium transition-colors",
              isActive(link.href)
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {link.label}
          </Link>
        ))}

        <div className="mt-3 flex flex-col gap-2 border-t pt-4">
          {user ? (
            <>
              <div className="flex items-center gap-3 px-1 pb-2">
                <UserAvatar user={user} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>
              <Link
                href={dashboardPath(user.role)}
                onClick={onNavigate}
                className={cn(buttonVariants({ variant: "outline" }), "w-full")}
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={onLogout}
                className={cn(buttonVariants({ variant: "ghost" }), "w-full text-destructive")}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={onNavigate}
                className={cn(buttonVariants({ variant: "outline" }), "w-full")}
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={onNavigate}
                className={cn(buttonVariants(), "w-full")}
              >
                Register
              </Link>
            </>
          )}
        </div>
      </Container>
    </motion.div>
  );
}