"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, LayoutDashboard, LogOut, User } from "lucide-react";
import UserAvatar from "@/components/common/UserAvatar";
import { dashboardPath, profilePath } from "@/constants/roles";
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
    "group/item flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted";
  const iconClass =
    "size-4 transition-all duration-200 group-hover/item:translate-x-0.5 group-hover/item:text-primary";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className={`flex items-center gap-1.5 rounded-full border bg-card py-1 pl-1 pr-2.5 transition-all duration-200 hover:bg-muted ${open ? "border-primary ring-4 ring-primary/15" : ""
          }`}
      >
        <UserAvatar user={user} className="size-7 text-xs" />
        <ChevronDown
          className={`size-4 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""
            }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: DURATION.hover, ease: EASE }}
            style={{ transformOrigin: "top right" }}
            className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border bg-card shadow-soft"
          >
            <div className="relative overflow-hidden border-b bg-gradient-to-br from-primary/20 via-primary/5 to-card px-4 pb-4 pt-4">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-70 [background-image:linear-gradient(to_right,rgba(27,26,23,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(27,26,23,0.06)_1px,transparent_1px)] [background-size:16px_16px] [mask-image:linear-gradient(to_bottom_left,black,transparent_75%)]"
              />

              <div className="relative flex items-center gap-3">
                <span className="rounded-full">
                  <UserAvatar user={user} />
                </span>

                <div className="min-w-0 pr-8">
                  <p className="truncate font-heading text-[15px] font-semibold leading-tight">
                    {user.name}
                  </p>

                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>

              <span className="mx-3 mt-3 inline-block rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-secondary">
                {user.role}
              </span>
            </div>

            <div className="space-y-0.5 p-2">
              <button
                type="button"
                role="menuitem"
                className={itemClass}
                onClick={() => go(dashboardPath(user.role))}
              >
                <LayoutDashboard className={iconClass} /> Dashboard
              </button>
              <button
                type="button"
                role="menuitem"
                className={itemClass}
                onClick={() => go(profilePath(user.role))}
              >
                <User className={iconClass} /> Profile
              </button>
              <button
                type="button"
                role="menuitem"
                className="group/item flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10"
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
              >
                <LogOut className="size-4 transition-transform duration-200 group-hover/item:translate-x-0.5" />{" "}
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}