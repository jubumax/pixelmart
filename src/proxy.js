import { NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function proxy(request) {
    const sessionCookie = getSessionCookie(request);

    if (!sessionCookie) {
        const { pathname, search } = request.nextUrl;
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("redirect", pathname + search);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/profile/:path*",
        "/become-seller/:path*",
        "/checkout/:path*",
        "/payment/:path*",
    ],
};
