"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { createLocalArrayStore } from "@/lib/localStore";

const STORAGE_KEY = "pixelmart_compare_v1";
const MAX_COMPARE = 3;
const CompareContext = createContext(null);

const compareStore = createLocalArrayStore(STORAGE_KEY, (items) => items.slice(0, MAX_COMPARE));

export const clearCompareStore = () => compareStore.set([]);

export function CompareProvider({ children }) {
    const items = useSyncExternalStore(
        compareStore.subscribe,
        compareStore.getSnapshot,
        compareStore.getServerSnapshot
    );

    const toggleCompare = useCallback((product) => {
        const prev = compareStore.getSnapshot();
        if (prev.some((i) => i.id === product.id)) {
            compareStore.set(prev.filter((i) => i.id !== product.id));
            toast.info(`Removed ${product.name} from compare.`);
            return;
        }
        if (prev.length >= MAX_COMPARE) {
            toast.error(`You can compare up to ${MAX_COMPARE} products at once.`);
            return;
        }
        compareStore.set([
            ...prev,
            {
                id: product.id,
                name: product.name,
                thumbnail: product.thumbnail,
            },
        ]);
        toast.success(`Added ${product.name} to compare.`);
    }, []);

    const removeCompare = useCallback((id) => {
        compareStore.set(compareStore.getSnapshot().filter((i) => i.id !== id));
    }, []);

    const clearCompare = useCallback(() => compareStore.set([]), []);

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
