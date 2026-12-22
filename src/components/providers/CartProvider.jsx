"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

const STORAGE_KEY = "pixelmart_cart_v1";
const CartContext = createContext(null);

export function CartProvider({ children }) {
    const [items, setItems] = useState([]);
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) setItems(parsed);
            }
        } catch {
            // ignore corrupted storage
        } finally {
            setHydrated(true);
        }
    }, []);

    useEffect(() => {
        if (!hydrated) return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch {
            // ignore quota issues
        }
    }, [items, hydrated]);

    const addItem = useCallback((product) => {
        setItems((prev) => {
            if (prev.some((item) => item.id === product.id)) {
                toast.info(`${product.name} is already in your cart.`);
                return prev;
            }
            toast.success(`${product.name} added to cart.`);
            return [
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
            ];
        });
    }, []);

    const removeItem = useCallback((productId) => {
        setItems((prev) => prev.filter((item) => item.id !== productId));
    }, []);

    const clearCart = useCallback(() => {
        setItems([]);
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
