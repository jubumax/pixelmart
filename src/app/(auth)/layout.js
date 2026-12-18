import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import AuthPanel from "@/components/auth/AuthPanel";
import Logo from "@/components/common/Logo";
import GuestGuard from "@/components/guards/GuestGuard";

export default function AuthLayout({ children }) {
    return (
        <div className="grid min-h-screen flex-1 lg:grid-cols-[1.05fr_1fr]">
            <AuthPanel />

            <div className="flex flex-col">
                <header className="flex items-center justify-between px-6 py-5 sm:px-10">
                    <Logo className="lg:hidden" />
                    <Link
                        href="/"
                        className="ml-auto inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                        <ArrowLeft className="size-4" /> Back to home
                    </Link>
                </header>

                <main className="flex flex-1 items-center justify-center px-6 pb-12 sm:px-10">
                    <div className="w-full max-w-md">
                        <GuestGuard>
                            {children}
                        </GuestGuard>
                    </div>
                </main>
            </div>
        </div>
    );
}