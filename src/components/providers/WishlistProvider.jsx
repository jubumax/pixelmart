"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { toast } from "sonner";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useAuth } from "@/hooks/useAuth";
import { authFetch } from "@/lib/authFetch";
import { ROLES } from "@/constants/roles";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
    const { user } = useAuth();
    const isBuyer = user?.role === ROLES.BUYER;

    const userId = user?.id;
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const requestWishlist = useCallback(() => authFetch("/wishlist"), [userId]);
    const { data, loading, reload: refresh, setData } = useAsyncData(
        isBuyer ? requestWishlist : null
    );
    const current = isBuyer && !loading ? data : undefined;
    const ids = useMemo(() => current?.productIds || [], [current]);
    const products = useMemo(() => current?.products || [], [current]);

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
                setData(data);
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
        [user, isBuyer, ids, setData]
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
