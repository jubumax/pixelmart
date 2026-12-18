import AuthGuard from "@/components/guards/AuthGuard";

export default function RoleGuard({ role, children }) {
    return <AuthGuard roles={[role]}>{children}</AuthGuard>;
}