import LoginForm from "@/components/auth/LoginForm";
import { getSafeRedirect } from "@/lib/redirect";

export const metadata = { title: "Login | PixelMart" };

export default async function LoginPage({ searchParams }) {
    const params = await searchParams;
    const redirectTo = getSafeRedirect(params.redirect);
    const oauthError = typeof params.error === "string" ? params.error : null;

    return (
        <div>
            <h1 className="heading-section">Welcome back</h1>

            <p className="mt-3 text-muted-foreground">
                Login to download your assets or manage your store.
            </p>

            <div className="mt-8">
                <LoginForm redirectTo={redirectTo} oauthError={oauthError} />
            </div>
        </div>
    );
}