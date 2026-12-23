"use client";

import { createElement, useCallback, useState } from "react";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";

export function useConfirm() {
    const [state, setState] = useState(null);

    const confirm = useCallback(
        (opts) =>
            new Promise((resolve) => {
                setState((prev) => {
                    prev?.resolve(false);
                    return { opts, resolve };
                });
            }),
        []
    );

    const settle = (value) => {
        state?.resolve(value);
        setState(null);
    };

    const confirmDialog = createElement(ConfirmDialog, {
        ...(state?.opts || {}),
        open: Boolean(state),
        onConfirm: () => settle(true),
        onCancel: () => settle(false),
    });

    return { confirm, confirmDialog };
}