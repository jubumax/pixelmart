"use client";

import {
    DollarSign,
    LayoutDashboard,
    MessageSquare,
    Package,
    PlusCircle,
    TrendingUp,
    User,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import RoleGuard from "@/components/guards/RoleGuard";
import { ROLES } from "@/constants/roles";

const navItems = [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard, exact: true },
    { label: "Add Product", href: "/dashboard/seller/products/add", icon: PlusCircle },
    { label: "My Products", href: "/dashboard/seller/products", icon: Package, exact: true },
    { label: "Sales", href: "/dashboard/seller/sales", icon: TrendingUp },
    { label: "Earnings", href: "/dashboard/seller/earnings", icon: DollarSign },
    { label: "Reviews", href: "/dashboard/seller/reviews", icon: MessageSquare },
    { label: "Profile", href: "/dashboard/seller/profile", icon: User },
];

export default function SellerDashboardLayout({ children }) {
    return (
        <RoleGuard allowed={[ROLES.SELLER]}>
            <DashboardShell roleLabel="Seller Studio" navItems={navItems}>
                {children}
            </DashboardShell>
        </RoleGuard>
    );
}
