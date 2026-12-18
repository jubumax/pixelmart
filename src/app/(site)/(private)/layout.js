import AuthGuard from "@/components/guards/AuthGuard";

export default function PrivateLayout({ children }) {
    return <AuthGuard>{children}</AuthGuard>;
}