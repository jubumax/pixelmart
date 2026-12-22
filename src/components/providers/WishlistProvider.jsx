"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { authFetch } from "@/lib/authFetch";
import { ROLES } from "@/constants/roles";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
    const { user } = useAuth();
    const isBuyer = user?.role === ROLES.BUYER;

    const [ids, setIds] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);

    const refresh = useCallback(async () => {
        if (!isBuyer) {
            setIds([]);
            setProducts([]);
            return;
        }
        setLoading(true);
        try {
            const data = await authFetch("/wishlist");
            setIds(data.productIds || []);
            setProducts(data.products || []);
        } catch {
            // fail silently in background hydration
        } finally {
            setLoading(false);
        }
    }, [isBuyer]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const toggleWishlist = useCallback(
        async (productId, productName) => {
            if (!user) {
                toast.error("Please log in as a buyer to save items to your wishlist.");
                return false;
            }
            if (!isBuyer) {
                toast.info("Wishlist is available for buyer accounts.");
                return false;
            }

            const exists = ids.includes(productId);
            try {
                const data = await authFetch(`/wishlist/${productId}`, {
                    method: exists ? "DELETE" : "POST",
                });
                setIds(data.productIds || []);
                setProducts(data.products || []);
                toast.success(
                    exists
                        ? `${productName || "Item"} removed from wishlist.`
                        : `${productName || "Item"} saved to wishlist.`
                );
                return !exists;
            } catch (error) {
                toast.error(error.message || "Could not update wishlist.");
                return exists;
            }
        },
        [user, isBuyer, ids]
    );

    const isWishlisted = useCallback(
        (productId) => ids.includes(productId),
        [ids]
    );

    const value = useMemo(
        () => ({
            ids,
            products,
            count: ids.length,
            loading,
            isWishlisted,
            toggleWishlist,
            refresh,
        }),
        [ids, products, loading, isWishlisted, toggleWishlist, refresh]
    );

    return (
        <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
    );
}

export function useWishlist() {
    const ctx = useContext(WishlistContext);
    if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
    return ctx;
}
