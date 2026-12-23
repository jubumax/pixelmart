"use client";

import { AlertTriangle } from "lucide-react";
import Modal from "@/components/dashboard/Modal";
import { Button } from "@/components/ui/button";

export default function ConfirmDialog({
    open,
    title = "Are you sure?",
    message,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    destructive = false,
    onConfirm,
    onCancel,
}) {
    return (
        <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
            <div className="flex gap-3">
                {destructive && (
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-destructive/10 text-destructive">
                        <AlertTriangle className="size-5" />
                    </span>
                )}
                <p className="text-sm leading-relaxed text-muted-foreground">{message}</p>
            </div>
            <div className="mt-6 flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onCancel}>
                    {cancelLabel}
                </Button>
                <Button
                    type="button"
                    variant={destructive ? "destructive" : "default"}
                    onClick={onConfirm}
                    autoFocus
                >
                    {confirmLabel}
                </Button>
            </div>
        </Modal>
    );
}