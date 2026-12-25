"use client";

import { clearCompareStore } from "@/components/providers/CompareProvider";
import { authClient } from "@/lib/auth-client";

const logout = async () => {
  clearCompareStore();
  return authClient.signOut();
};

export function useAuth() {
  const { data, isPending, refetch } = authClient.useSession();
  const user = data?.user ?? null;

  return {
    user,
    isPending,
    refetch,
    isBlocked: user?.status === "blocked",
    logout,
  };
}