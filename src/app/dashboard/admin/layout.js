"use client";

import {
    CreditCard,
    LayoutDashboard,
    MessageSquare,
    Package,
    ShoppingBag,
    Store,
    Tag,
    Users,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import RoleGuard from "@/components/guards/RoleGuard";
import { ROLES } from "@/constants/roles";

const navItems = [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard, exact: true },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Seller Applications", href: "/dashboard/admin/sellers", icon: Store },
    { label: "Products", href: "/dashboard/admin/products", icon: Package },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: MessageSquare },
    { label: "Coupons", href: "/dashboard/admin/coupons", icon: Tag },
];

export default function AdminDashboardLayout({ children }) {
    return (
        <RoleGuard allowed={[ROLES.ADMIN]}>
            <DashboardShell roleLabel="Admin Control" navItems={navItems}>
                {children}
            </DashboardShell>
        </RoleGuard>
    );
}
