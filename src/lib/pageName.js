// Maps a URL path to a friendly page name for loading screens

const EXACT = {
    "/": "Home",
    "/dashboard/admin": "Admin overview",
    "/dashboard/admin/users": "Users",
    "/dashboard/admin/products": "Products",
    "/dashboard/admin/sellers": "Seller applications",
    "/dashboard/admin/orders": "Orders",
    "/dashboard/admin/payments": "Payments",
    "/dashboard/admin/reviews": "Reviews",
    "/dashboard/admin/coupons": "Coupons",
    "/dashboard/seller": "Seller overview",
    "/dashboard/seller/products": "My products",
    "/dashboard/seller/products/add": "Add product",
    "/dashboard/seller/sales": "Sales",
    "/dashboard/seller/earnings": "Earnings",
    "/dashboard/seller/reviews": "Customer reviews",
    "/dashboard/seller/profile": "Profile",
    "/dashboard/buyer": "Overview",
    "/dashboard/buyer/purchases": "My purchases",
    "/dashboard/buyer/reviews": "My reviews",
    "/dashboard/buyer/wishlist": "Wishlist",
    "/dashboard/buyer/profile": "Profile",
};

const FIRST_SEGMENT = {
    explore: "Explore",
    products: "Product details",
    creators: "Creator profile",
    "ai-assistant": "AI Finder",
    cart: "Cart",
    compare: "Compare",
    checkout: "Checkout",
    payment: "Payment",
    "become-seller": "Become a Seller",
    profile: "Profile",
    about: "About",
    contact: "Contact",
    privacy: "Privacy Policy",
    terms: "Terms & Conditions",
    login: "Login",
    register: "Register",
    dashboard: "Dashboard",
};

export function getPageName(pathname = "/") {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    if (EXACT[path]) return EXACT[path];
    const [first] = path.split("/").filter(Boolean);
    return FIRST_SEGMENT[first] ?? "Page";
}