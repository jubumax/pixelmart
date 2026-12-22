"use client";

import { authClient } from "@/lib/auth-client";
import { apiFetch, ApiError } from "@/lib/api";

let cachedToken = null;
let cachedExp = 0;

function decodeJwtExp(token) {
    try {
        const part = token.split(".")[1];
        if (!part) return 0;
        const json = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/")));
        return (json.exp ?? 0) * 1000;
    } catch {
        return 0;
    }
}

export async function getAuthToken({ forceRefresh = false } = {}) {
    if (!forceRefresh && cachedToken && cachedExp - Date.now() > 30_000) {
        return cachedToken;
    }

    const result = await authClient.token();
    const token = result?.data?.token ?? null;

    if (!token) {
        cachedToken = null;
        cachedExp = 0;
        throw new ApiError(401, "Your session has expired. Please sign in again.", {
            code: "TOKEN_MISSING",
        });
    }

    cachedToken = token;
    cachedExp = decodeJwtExp(token);
    return token;
}

export function clearAuthTokenCache() {
    cachedToken = null;
    cachedExp = 0;
}

export async function authFetch(path, options = {}) {
    const token = await getAuthToken();

    try {
        return await apiFetch(path, { ...options, token });
    } catch (error) {
        // Retry once with a fresh token if the cached JWT expired
        if (error instanceof ApiError && error.status === 401) {
            const freshToken = await getAuthToken({ forceRefresh: true });
            return apiFetch(path, { ...options, token: freshToken });
        }
        throw error;
    }
}
