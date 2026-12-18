"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, LayoutDashboard, LogOut, User } from "lucide-react";
import UserAvatar from "@/components/common/UserAvatar";
import { dashboardPath } from "@/constants/roles";
import { DURATION, EASE } from "@/constants/motion";

export default function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const go = (path) => {
    setOpen(false);
    router.push(path);
  };

  const itemClass =
    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-full border bg-card py-1 pl-1 pr-2.5 transition-colors hover:bg-muted"
      >
        <UserAvatar user={user} className="size-7 text-xs" />
        <ChevronDown
          className={`size-4 text-muted-foreground transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: DURATION.hover, ease: EASE }}
            className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border bg-card p-2 shadow-soft"
          >
            <div className="flex items-center gap-3 border-b px-3 pb-3 pt-2">
              <UserAvatar user={user} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>
            <span className="mx-3 mt-3 inline-block rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-secondary">
              {user.role}
            </span>

            <div className="mt-2 space-y-0.5">
              <button
                type="button"
                role="menuitem"
                className={itemClass}
                onClick={() => go(dashboardPath(user.role))}
              >
                <LayoutDashboard className="size-4" /> Dashboard
              </button>
              <button
                type="button"
                role="menuitem"
                className={itemClass}
                onClick={() => go("/profile")}
              >
                <User className="size-4" /> Profile
              </button>
              <button
                type="button"
                role="menuitem"
                className={`${itemClass} text-destructive`}
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
              >
                <LogOut className="size-4" /> Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}