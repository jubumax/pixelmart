import AuthGuard from "@/components/guards/AuthGuard";

// allowed: array of roles that may see children (e.g. [ROLES.BUYER])
export default function RoleGuard({ allowed, role, children }) {
    const roles = allowed ?? (role ? [role] : undefined);
    return <AuthGuard roles={roles}>{children}</AuthGuard>;
}
