"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { createLocalArrayStore, hydratedStore } from "@/lib/localStore";

const STORAGE_KEY = "pixelmart_cart_v1";
const CartContext = createContext(null);

const cartStore = createLocalArrayStore(STORAGE_KEY);

export function CartProvider({ children }) {
    const items = useSyncExternalStore(
        cartStore.subscribe,
        cartStore.getSnapshot,
        cartStore.getServerSnapshot
    );
    const hydrated = useSyncExternalStore(
        hydratedStore.subscribe,
        hydratedStore.getSnapshot,
        hydratedStore.getServerSnapshot
    );

    const addItem = useCallback((product) => {
        const prev = cartStore.getSnapshot();
        if (prev.some((item) => item.id === product.id)) {
            toast.info(`${product.name} is already in your cart.`);
            return;
        }
        cartStore.set([
            ...prev,
            {
                id: product.id,
                name: product.name,
                thumbnail: product.thumbnail,
                categoryName: product.categoryName,
                fileType: product.fileType,
                sellerId: product.sellerId,
                sellerName: product.sellerName,
                price: product.price,
                discountPrice: product.discountPrice ?? null,
                finalPrice: product.finalPrice ?? product.discountPrice ?? product.price,
            },
        ]);
        toast.success(`${product.name} added to cart.`);
    }, []);

    const removeItem = useCallback((productId) => {
        cartStore.set(cartStore.getSnapshot().filter((item) => item.id !== productId));
    }, []);

    const clearCart = useCallback(() => {
        cartStore.set([]);
    }, []);

    const hasItem = useCallback(
        (productId) => items.some((item) => item.id === productId),
        [items]
    );

    const value = useMemo(() => {
        const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0), 0);
        const total = items.reduce((sum, item) => sum + Number(item.finalPrice || 0), 0);
        return {
            items,
            count: items.length,
            subtotal,
            discount: Math.max(subtotal - total, 0),
            total,
            hydrated,
            addItem,
            removeItem,
            clearCart,
            hasItem,
        };
    }, [items, hydrated, addItem, removeItem, clearCart, hasItem]);

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error("useCart must be used inside CartProvider");
    return ctx;
}
