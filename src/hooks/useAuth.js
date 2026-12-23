"use client";

import { authClient } from "@/lib/auth-client";

const logout = () => authClient.signOut();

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