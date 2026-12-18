export default function AuthDivider({ children = "or continue with email" }) {
    return (
        <div className="flex items-center gap-3 text-xs uppercase tracking-widest text-muted-foreground">

            <span className="h-px flex-1 bg-border" />

            {children}

            <span className="h-px flex-1 bg-border" />

        </div>
    );
}