"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useAsyncData(request, { onError } = {}) {
    const [result, setResult] = useState({ request: null, id: 0, data: undefined });
    const [pendingId, setPendingId] = useState(0);
    const latestId = useRef(0);

    const onErrorRef = useRef(onError);
    useEffect(() => {
        onErrorRef.current = onError;
    });

    useEffect(() => {
        if (!request) return;
        const id = ++latestId.current;
        request().then(
            (data) => {
                if (id === latestId.current) setResult({ request, id, data });
            },
            (error) => {
                if (id !== latestId.current) return;
                setResult((prev) => ({ request, id, data: prev.data }));
                onErrorRef.current?.(error);
            }
        );
    }, [request]);

    const reload = useCallback(
        async (...args) => {
            if (!request) return undefined;
            const id = ++latestId.current;
            setPendingId(id);
            try {
                const data = await request(...args);
                if (id === latestId.current) setResult({ request, id, data });
                return data;
            } catch (error) {
                if (id === latestId.current) {
                    setResult((prev) => ({ request, id, data: prev.data }));
                    onErrorRef.current?.(error);
                }
                return undefined;
            }
        },
        [request]
    );

    const setData = useCallback((data) => setResult((prev) => ({ ...prev, data })), []);

    const loading = Boolean(request) && (result.request !== request || pendingId > result.id);

    return { data: result.data, loading, reload, setData };
}
