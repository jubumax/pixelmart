"use client";

import {
    Heart,
    LayoutDashboard,
    MessageSquare,
    ShoppingBag,
    User,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import RoleGuard from "@/components/guards/RoleGuard";
import { ROLES } from "@/constants/roles";

const navItems = [
    { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard, exact: true },
    { label: "My Purchases", href: "/dashboard/buyer/purchases", icon: ShoppingBag },
    { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: MessageSquare },
    { label: "Wishlist", href: "/dashboard/buyer/wishlist", icon: Heart },
    { label: "Profile", href: "/dashboard/buyer/profile", icon: User },
];

export default function BuyerDashboardLayout({ children }) {
    return (
        <RoleGuard allowed={[ROLES.BUYER]}>
            <DashboardShell roleLabel="Buyer Studio" navItems={navItems}>
                {children}
            </DashboardShell>
        </RoleGuard>
    );
}
