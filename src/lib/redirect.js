import { AFTER_LOGIN_DEFAULT } from "@/constants/routes";

export function getSafeRedirect(value, fallback = AFTER_LOGIN_DEFAULT) {
    if (typeof value !== "string") return fallback;

    if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
        return fallback;
    }
    
    return value;
}

export function withRedirect(path, redirectTo) {
    return redirectTo && redirectTo !== AFTER_LOGIN_DEFAULT
        ? `${path}?redirect=${encodeURIComponent(redirectTo)}`
        : path;
}