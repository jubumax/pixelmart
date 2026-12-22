import { cn } from "@/lib/utils";

const STYLES = {
    approved: "bg-success/15 text-success border-success/25",
    paid: "bg-success/15 text-success border-success/25",
    active: "bg-success/15 text-success border-success/25",
    pending: "bg-warning/15 text-warning border-warning/30",
    unpaid: "bg-muted text-muted-foreground border-border",
    rejected: "bg-destructive/10 text-destructive border-destructive/25",
    failed: "bg-destructive/10 text-destructive border-destructive/25",
    blocked: "bg-destructive/10 text-destructive border-destructive/25",
    cancelled: "bg-muted text-muted-foreground border-border",
    archived: "bg-muted text-muted-foreground border-border",
    admin: "bg-primary/15 text-primary-ink border-primary/25",
    seller: "bg-secondary/15 text-secondary border-secondary/25",
    buyer: "bg-muted text-foreground border-border",
};

export default function StatusBadge({ status, className }) {
    const key = String(status || "unknown").toLowerCase();
    return (
        <span
            className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                STYLES[key] || "bg-muted text-muted-foreground border-border",
                className
            )}
        >
            {key}
        </span>
    );
}
