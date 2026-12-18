"use client";

import { useEffect } from "react";
import ErrorState from "@/components/common/ErrorState";

export default function Error({ error, retry }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return <ErrorState onRetry={retry} />;
}