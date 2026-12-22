"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

const STORAGE_KEY = "pixelmart_compare_v1";
const MAX_COMPARE = 3;
const CompareContext = createContext(null);

export function CompareProvider({ children }) {
    const [items, setItems] = useState([]);
    const [hydrated, setHydrated] = useState(false);

    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) setItems(parsed.slice(0, MAX_COMPARE));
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
            // ignore
        }
    }, [items, hydrated]);

    const toggleCompare = useCallback((product) => {
        setItems((prev) => {
            if (prev.some((i) => i.id === product.id)) {
                toast.info(`Removed ${product.name} from compare.`);
                return prev.filter((i) => i.id !== product.id);
            }
            if (prev.length >= MAX_COMPARE) {
                toast.error(`You can compare up to ${MAX_COMPARE} products at once.`);
                return prev;
            }
            toast.success(`Added ${product.name} to compare.`);
            return [
                ...prev,
                {
                    id: product.id,
                    name: product.name,
                    thumbnail: product.thumbnail,
                },
            ];
        });
    }, []);

    const removeCompare = useCallback((id) => {
        setItems((prev) => prev.filter((i) => i.id !== id));
    }, []);

    const clearCompare = useCallback(() => setItems([]), []);

    const isComparing = useCallback(
        (id) => items.some((i) => i.id === id),
        [items]
    );

    const value = useMemo(
        () => ({
            items,
            count: items.length,
            max: MAX_COMPARE,
            toggleCompare,
            removeCompare,
            clearCompare,
            isComparing,
        }),
        [items, toggleCompare, removeCompare, clearCompare, isComparing]
    );

    return (
        <CompareContext.Provider value={value}>{children}</CompareContext.Provider>
    );
}

export function useCompare() {
    const ctx = useContext(CompareContext);
    if (!ctx) throw new Error("useCompare must be used inside CompareProvider");
    return ctx;
}
